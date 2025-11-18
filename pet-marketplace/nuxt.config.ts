// nuxt.config.ts
export default defineNuxtConfig({
  ssr: false,

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'pinia-plugin-persistedstate/nuxt'
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Pet Marketplace - ตลาดออนไลน์สัตว์เลี้ยง',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'ตลาดออนไลน์สำหรับซื้อขายสัตว์เลี้ยงและอุปกรณ์' }
      ],
      link: [{ rel: 'icon', href: '/favicon.ico' }]
    }
  },

  // ⭐ ถูกต้อง — base URL ควรไม่มี /api ต่อท้าย
  runtimeConfig: {
    public: {
      apiBase: import.meta.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001'
    }
  },

  // ⭐ Proxy ที่ถูกต้อง
  nitro: {
    devProxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  },

  devServer: {
    port: 3000,
    host: 'localhost'
  }
});
