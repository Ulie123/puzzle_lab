/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',            // ⬅️ enable class-based dark mode
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 10px 30px -10px rgba(0,0,0,0.15)"
      }
    }
  },
  plugins: []
}
