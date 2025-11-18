import { defineStore } from 'pinia'

// 🔗 Backend API
const API_BASE_URL = 'http://localhost:3001/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    loading: false,
    error: null
  }),

  actions: {
    // โหลด token + user จาก localStorage
    async initAuth() {
      if (process.client) {
        const token = localStorage.getItem('auth_token')
        const user = localStorage.getItem('auth_user')

        if (token && user) {
          this.token = token
          this.user = JSON.parse(user)
        }
      }
    },

    // ลงทะเบียน
    async register(userData) {
      this.loading = true
      this.error = null

      try {
        const data = await $fetch('/auth/register', {
          baseURL: API_BASE_URL,
          method: 'POST',
          body: userData
        })

        this.token = data.token
        this.user = data.user

        if (process.client) {
          localStorage.setItem('auth_token', data.token)
          localStorage.setItem('auth_user', JSON.stringify(data.user))
        }

        return data
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    // login
    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        const data = await $fetch('/auth/login', {
          baseURL: API_BASE_URL,
          method: 'POST',
          body: credentials
        })

        this.token = data.token
        this.user = data.user

        if (process.client) {
          localStorage.setItem('auth_token', data.token)
          localStorage.setItem('auth_user', JSON.stringify(data.user))
        }

        return data
      } catch (error) {
        console.error('Login error:', error)
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    // logout
    async logout() {
      this.token = null
      this.user = null

      if (process.client) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
      }
    },

    // ดึงข้อมูลผู้ใช้
    async fetchUser() {
      if (!this.token) return

      try {
        const data = await $fetch('/auth/me', {
          baseURL: API_BASE_URL,
          headers: { Authorization: `Bearer ${this.token}` }
        })

        this.user = data.user
      } catch (error) {
        console.error('Fetch user error:', error)
      }
    }
  },

  getters: {
    isLoggedIn: (state) => !!state.token && !!state.user
  }
})
