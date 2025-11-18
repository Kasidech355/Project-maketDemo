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
        {
          name: 'description',
          content: 'ตลาดออนไลน์สำหรับซื้อขายสัตว์เลี้ยงและอุปกรณ์'
        }
      ],
      link: [{ rel: 'icon', href: '/favicon.ico' }]
    }
  },

  // ⭐ ใช้ backend URL โดยตรง แทน proxy
  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3001'
    }
  },

  // ❌ ปิด proxy เพราะ ssr:false ทำให้ devProxy ไม่ทำงาน
  nitro: {
    devProxy: {}
  },

  devServer: {
    port: 3000,
    host: 'localhost'
  }
})
