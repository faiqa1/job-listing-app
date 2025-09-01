/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        greenBrand: "#009B4D",
        tangerine: "#FFCC00",
        ivory: "#FAF5E9"
      }
    },
  },
  plugins: [],
};
