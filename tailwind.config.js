/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'circuit-bg': '#1a1a1a',
        'grid-line': '#333333',
        'component-bg': '#2d2d2d',
        'pin-high': '#00ff00',
        'pin-low': '#ff0000',
        'wire-high': '#00ff00',
        'wire-low': '#ff0000',
        'wire-off': '#666666',
      }
    },
  },
  plugins: [],
}
