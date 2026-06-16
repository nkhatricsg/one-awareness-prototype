/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-top': '#0b0d1e',
        'bg-bottom': '#05060f',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      letterSpacing: {
        ritual: '0.35em',
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        omBreathe: {
          '0%,100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
        dotBreathe: {
          '0%,100%': { opacity: '0.4', transform: 'scale(0.9)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        fadeInSlow: { to: { opacity: '1' } },
        ringPulse: {
          '0%,100%': { transform: 'scale(1)', opacity: '0.6' },
          '50%': { transform: 'scale(1.22)', opacity: '0' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 1.6s ease forwards',
        'om-breathe': 'omBreathe 6s ease-in-out infinite',
        'dot-breathe': 'dotBreathe 4s ease-in-out infinite',
        'fade-in-slow': 'fadeInSlow 1.4s ease forwards',
        'ring-pulse': 'ringPulse 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
