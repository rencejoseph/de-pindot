/** @type {import('tailwindcss').Config} */
module.exports = {
  // On phones, a tapped element keeps its :hover style until something else is
  // tapped. Only apply hover: utilities on devices that can actually hover.
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ["./public/index.html", "./public/404.html", "./public/app.js", "./public/dictation.js", "./public/recall.js"],
  safelist: ["font-mono", "font-sans", "font-serif"],
  theme: {
    extend: {},
  },
  plugins: [],
};
