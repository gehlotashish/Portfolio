/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#070B1E',
          900: '#0B1026',
          800: '#131A3A',
          700: '#1C244D',
        },
        lavender: {
          50: '#F7F6FF',
          100: '#EFEDFE',
          200: '#E2DDFF',
        },
      },
      boxShadow: {
        card: '0 10px 35px -10px rgba(27, 23, 72, 0.10)',
        'card-hover': '0 20px 45px -12px rgba(91, 63, 246, 0.18)',
        glow: '0 0 30px rgba(99, 102, 241, 0.35)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
