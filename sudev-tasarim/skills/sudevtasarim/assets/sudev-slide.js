/* SÜDEV slayt çalışma zamanı.
   Her slayt dosyası bunu GSAP'ten SONRA yükler ve timeline'ı SUDEV.ready içinde kurar:

     SUDEV.ready(() => {
       const tl = gsap.timeline({ paused: true });
       ...tween'ler (hepsi açık zaman konumlu)...
       SUDEV.register(tl);           // id, T ve rest #root'tan okunur
     });

   #root üzerinde: data-composition-id, data-start="0", data-duration="T", data-width, data-height,
                   data-rest="R"  (her şeyin kurulmuş olduğu "dinlenme" anı; reset R'den sonra başlar)

   Davranış:
   - HyperFrames sözleşmesi: timeline duraklatılmış ve SONLU kayıt edilir (window.__timelines[id]).
     Sonsuz tekrar yalnız oynatma anında (repeat(-1)) eklenir; render/QA bunu görmez.
   - Deste içinde (iframe): kabuktan gelen postMessage'ları dinler:
       {sudev:'play'}  -> döngü başlar (reduced-motion: rest karesinde durur)
       {sudev:'stop'}  -> olduğu yerde durur
       {sudev:'reset'} -> t=0
       {sudev:'seek', t} -> t'ye gider ve durur (statik export)
     Hazır olunca kabuğa {sudev:'ready', id, T, rest} gönderir.
   - Tek başına açılırsa: döngüde oynar. ?still -> rest karesi. ?t=3.2 -> o kare.
     navigator.webdriver (HyperFrames render, Playwright QA) varsa kendiliğinden OYNAMAZ.
*/
(function () {
  const root = document.getElementById("root");
  const params = new URLSearchParams(location.search);
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inFrame = window.parent !== window;
  const automated = navigator.webdriver === true;

  const FONTS = [
    '800 96px "JetBrains Mono"', '700 32px "JetBrains Mono"', '500 20px "JetBrains Mono"', '400 20px "JetBrains Mono"',
    '400 32px "IBM Plex Sans"', '500 24px "IBM Plex Sans"', '600 24px "IBM Plex Sans"',
  ];

  function ready(build) {
    // HyperFrames: document.fonts.ready tek başına yetmez; yüzleri açıkça iste.
    const loads = FONTS.map((f) => document.fonts.load(f, "AaÇçĞğİıÖöŞşÜü09").catch(() => null));
    Promise.all(loads).then(() => document.fonts.ready).then(build);
  }

  function register(tl, opt) {
    opt = opt || {};
    const id = opt.id || root.dataset.compositionId;
    const T = Number(opt.T ?? root.dataset.duration);
    const rest = Number(opt.rest ?? root.dataset.rest ?? T * 0.85);
    if (!id || !T) throw new Error("SUDEV.register: data-composition-id ve data-duration gerekli");

    tl.set({}, {}, T); // süreyi T'ye sabitle (t=T == t=0 kuralı tl.duration() üzerinden test edilir)
    if (Math.abs(tl.duration() - T) > 1e-3) console.warn(`[sudev] timeline ${tl.duration()}s, data-duration ${T}s`);

    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
    window.__sudev = { id, T, rest, tl };
    tl.seek(0);

    const play = () => {
      if (reduce) { tl.pause(); tl.seek(rest); return; }
      tl.repeat(-1); tl.play(0);
    };
    const stillAt = (t) => { tl.repeat(0); tl.pause(); tl.seek(t); };

    if (inFrame) {
      window.addEventListener("message", (e) => {
        const m = e.data || {};
        if (m.sudev === "play") play();
        else if (m.sudev === "stop") tl.pause();
        else if (m.sudev === "reset") stillAt(0);
        else if (m.sudev === "seek") stillAt(Number(m.t ?? rest));
      });
      window.parent.postMessage({ sudev: "ready", id, T, rest }, "*");
    } else if (params.has("still")) {
      stillAt(rest);
    } else if (params.has("t")) {
      stillAt(Number(params.get("t")));
    } else if (!automated) {
      play();
    }
  }

  window.SUDEV = { ready, register, reduce };
})();
