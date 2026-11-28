/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0B0B0B', 2: '#111111', 3: '#1A1A1A', 4: '#232323' },
        gold: { DEFAULT: '#D4A017', deep: '#B8860B', soft: '#E9C766', pale: '#F3E6C0' },
        pearl: { DEFAULT: '#F5F3ED', 2: '#ECE8DD' },
        mute: '#777777',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        lux: '0 30px 60px -25px rgba(11,11,11,.35)',
        card: '0 1px 2px rgba(11,11,11,.06), 0 12px 32px -12px rgba(11,11,11,.18)',
        gold: '0 10px 30px -10px rgba(212,160,23,.55)',
      },
      maxWidth: { site: '1280px' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        fadeUp: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        drawer: { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        drawerLeft: { from: { transform: 'translateX(-100%)' }, to: { transform: 'none' } },
        kenburns: { from: { transform: 'scale(1.02)' }, to: { transform: 'scale(1.12) translate(-1%, -1%)' } },
        pop: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } },
        progress: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(.85)' } },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        fadeUp: 'fadeUp .55s cubic-bezier(.2,.7,.2,1) both',
        fadeIn: 'fadeIn .35s ease both',
        drawer: 'drawer .38s cubic-bezier(.2,.7,.2,1) both',
        drawerLeft: 'drawerLeft .38s cubic-bezier(.2,.7,.2,1) both',
        kenburns: 'kenburns 24s ease-out both',
        pop: 'pop .22s ease-out both',
        progress: 'progress 1.2s cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
  plugins: [],
};
