module.exports = {
  content: [
    "./components/**/*.{vue,js,ts}",
    "./layouts/**/*.{vue,js,ts}",
    "./pages/**/*.{vue,js,ts}",
    "./app.vue",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: "#FFE082",
          DEFAULT: "#FFB300",
          dark: "#FF8F00"
        },
        'brand-light': '#FFF4CF'
      },
      boxShadow: {
        soft: '0 10px 25px rgba(0,0,0,0.08)',
        bubble: '0 8px 20px rgba(255,176,0,0.12)'
      },
      borderRadius: {
        '3xl': '1.25rem'
      }
    }
  }
};