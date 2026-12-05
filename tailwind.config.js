/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: 'rgb(var(--foundly-bg) / <alpha-value>)',
        surface: 'rgb(var(--foundly-surface) / <alpha-value>)',
        sand: 'rgb(var(--foundly-surface-alt) / <alpha-value>)',
        espresso: 'rgb(var(--foundly-text) / <alpha-value>)',
        cocoa: 'rgb(var(--foundly-text-muted) / <alpha-value>)',
        divider: 'rgb(var(--foundly-border) / <alpha-value>)',
        rose: {
          soft: 'rgb(var(--foundly-accent) / <alpha-value>)',
          cta: 'rgb(var(--foundly-cta) / <alpha-value>)',
          'cta-hover': 'rgb(var(--foundly-cta-hover) / <alpha-value>)',
          blush: 'rgb(var(--foundly-accent-soft) / <alpha-value>)',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(74, 58, 53, 0.08)',
        card: '0 4px 20px -8px rgba(74, 58, 53, 0.06)',
      },
    },
  },
  plugins: [],
};
