/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        stoneBg: '#F7F5F0',
        stoneCard: '#FFFFFF',
        stoneBorder: '#E5DFD5',
        stoneMuted: '#57534E',
        ink: '#1C1917',
      },
    },
  },
  plugins: [],
};
