/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: {
          50:  '#F2F1FF',
          100: '#E4E3F8',
          200: '#C8C7EC',
          300: '#A5A3DD',
          400: '#8380CC',
          500: '#6C69BA',
          600: '#5956A6',
          700: '#46438A',
          800: '#34326B',
          900: '#23214D',
        },
        brand: {
          50:  '#FFF9F2',
          100: '#FFF0E0',
          200: '#FFDDB8',
          300: '#FFC487',
          400: '#F5A855',
          500: '#E88F33',
          600: '#CC781F',
          700: '#A86014',
          800: '#8A4E10',
          900: '#6B3C0C',
        },
      },
      keyframes: {
        'fade-in-up': {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%':   { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-down': {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
        },
      },
      animation: {
        'fade-in-up':  'fade-in-up 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'fade-in':     'fade-in 0.4s ease-out both',
        'scale-in':    'scale-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'slide-down':  'slide-down 0.3s ease-out both',
        'pulse-soft':  'pulse-soft 2s ease-in-out infinite',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      boxShadow: {
        'xs':     '0 1px 2px rgba(0,0,0,0.03)',
        'sm':     '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)',
        'card':   '0 2px 8px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hv': '0 8px 24px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04)',
        'panel':  '0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)',
      },
    },
  },
  plugins: [],
}
