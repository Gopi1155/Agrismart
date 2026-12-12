/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#EAF7EE',
          500: '#1B7F3A',
          700: '#14532D',
          800: '#0F3C21',
          bg: '#F7FAF7',
          accent: '#F59E0B'
        }
      }
    },
  },
  plugins: [],
}
