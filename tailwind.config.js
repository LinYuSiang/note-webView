/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dash: {
          bg: '#0f1419',
          surface: '#1a2332',
          'surface-2': '#243044',
          text: '#e8edf4',
          muted: '#94a3b8',
          accent: '#38bdf8',
          danger: '#f87171',
        },
      },
      borderColor: {
        dash: 'rgba(255, 255, 255, 0.08)',
      },
      boxShadow: {
        card: '0 12px 40px rgba(0, 0, 0, 0.35)',
        'journal-today':
          'inset 0 0 0 1px rgba(14, 165, 233, 0.25), 0 0 0 1px rgba(14, 165, 233, 0.65)',
      },
      borderRadius: {
        dash: '12px',
        'dash-sm': '8px',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.22s ease-out',
      },
    },
  },
  plugins: [],
};
