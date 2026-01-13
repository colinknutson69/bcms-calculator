/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bcms: {
          red: '#c41230',
          darkRed: '#9a0f27',
          blue: '#1e3a5f',
          darkBlue: '#152a45',
          gray: '#f5f5f5',
        }
      }
    },
  },
  plugins: [],
}
