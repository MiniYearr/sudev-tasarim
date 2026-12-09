// SÜDEV — Tailwind v3 preset. tailwind.config.js: presets: [require('./tailwind-sudev.preset.cjs')]
module.exports = {
  theme: {
    extend: {
      colors: {
        paper: '#f7f7f5', 'grid-bg': '#f1f1ef', card: '#fff',
        ink: { DEFAULT: '#16181a', 2: '#494d52', 3: '#6a6f76' },
        rule: '#e4e6e8',
        sun: { DEFAULT: '#e97e2d', deep: '#8f3d0c' },
        flame: '#bf5316',
        sea: '#046096', night: '#0b2d47',
        blush: { DEFAULT: '#fdf0e6', 2: '#f9dcc6' },
        soot: '#17171d',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { lift: '8px 8px 0 #16181a', 'lift-sm': '3px 3px 0 #16181a' },
      borderRadius: { card: '10px', box: '8px', chip: '6px', tag: '4px' },
    },
  },
};
