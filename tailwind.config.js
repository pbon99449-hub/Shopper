/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#f5efe6",
        ink: "#181411",
        bronze: "#ad6f46",
        sand: "#d8c7b5",
        pearl: "#fffaf4",
        forest: "#2e4a45",
        blush: "#f3d9cf",
      },
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        display: ["Cormorant Garamond", "serif"],
      },
      boxShadow: {
        soft: "0 20px 50px rgba(24, 20, 17, 0.08)",
        card: "0 18px 40px rgba(24, 20, 17, 0.1)",
        premium: "0 24px 60px rgba(173, 111, 70, 0.18)",
      },
      backgroundImage: {
        glow:
          "radial-gradient(circle at top, rgba(173,111,70,0.16), transparent 40%), radial-gradient(circle at 80% 20%, rgba(46,74,69,0.12), transparent 30%)",
      },
    },
  },
  plugins: [],
};
