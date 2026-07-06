/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F7F5E9',
          100: '#EEEDEB',
          200: '#DDDCD9',
          300: '#CBCAC7',
        },
        secondary: {
          100: '#81807F',
          200: '#6F6E6C',
          300: '#5D5C5A',
        },
        status: {
          active: '#10B981',
          pending: '#F59E0B',
          approved: '#3B82F6',
          rejected: '#EF4444',
          expired: '#6B7280',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
