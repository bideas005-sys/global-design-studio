/** Build: npm run build:css  (writes assets/tailwind.css) */
module.exports = {
  content: ['./**/*.html', './assets/**/*.js', '!./node_modules/**'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
    },
  },
};
