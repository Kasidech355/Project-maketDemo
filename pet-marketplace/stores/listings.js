import { defineStore } from 'pinia'

// ✅ ให้ตรงกับ backend ที่รันอยู่ (http://localhost:3001/api)
const API_BASE_URL = 'http://localhost:3001/api'

export const useListingsStore = defineStore('listings', {
  state: () => ({
    listings: [],
    userListings: [],
    loading: false,
    error: null,
    currentUser: null,
    categories: [
      { id: 1, name: 'อุปกรณ์สัตว์เลี้ยง', icon: '🦴' },
      { id: 2, name: 'อาหารสัตว์', icon: '🍖' },
      { id: 3, name: 'บ้านสัตว์', icon: '🏠' },
      { id: 4, name: 'ของเล่น', icon: '🎾' },
      { id: 5, name: 'เครื่องแต่งกาย', icon: '👔' },
      { id: 6, name: 'ยารักษาโรค', icon: '💊' },
      { id: 7, name: 'อุปกรณ์ดูแล', icon: '🧴' },
      { id: 8, name: 'อื่นๆ', icon: '📦' }
    ]
  }),

  actions: {
    // 🔹 ดึงข้อมูลประกาศทั้งหมด
    async fetchListings(filters = {}) {
      this.loading = true
      this.error = null
      try {
        const queryParams = new URLSearchParams()
        if (filters.category) queryParams.append('category', filters.category)
        if (filters.search) queryParams.append('search', filters.search)
        if (filters.minPrice) queryParams.append('minPrice', filters.minPrice)
        if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice)
        if (filters.location) queryParams.append('location', filters.location)
        if (filters.sort) queryParams.append('sort', filters.sort)

        const response = await fetch(`${API_BASE_URL}/listings?${queryParams}`)
        if (!response.ok) throw new Error('Failed to fetch listings')

        const data = await response.json()
        this.listings = data.listings || []
      } catch (error) {
        this.error = error.message
        console.error('❌ Error fetching listings:', error)
      } finally {
        this.loading = false
      }
    },

    // 🔹 ดึงรายละเอียดประกาศเดี่ยว
    async fetchListingById(id) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`${API_BASE_URL}/listings/${id}`)
        if (!response.ok) throw new Error('Failed to fetch listing detail')
        const data = await response.json()
        return data.listing
      } catch (error) {
        this.error = error.message
        console.error('❌ Error fetching listing detail:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 🔹 สร้างประกาศใหม่
    async createListing(listingData) {
      this.loading = true
      this.error = null
      try {
        const token = this.getAuthToken()
        const response = await fetch(`${API_BASE_URL}/listings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(listingData)
        })

        if (!response.ok) {
          const text = await response.text().catch(() => '')
          throw new Error(`Failed to create listing (${response.status}) ${text}`)
        }

        const data = await response.json()
        this.listings.unshift(data.listing)
        return data.listing
      } catch (error) {
        this.error = error.message
        console.error('❌ Error creating listing:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 🔹 อัปเดตประกาศ
    async updateListing(id, updates) {
      this.loading = true
      this.error = null
      try {
        const token = this.getAuthToken()
        const response = await fetch(`${API_BASE_URL}/listings/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updates)
        })
        if (!response.ok) throw new Error('Failed to update listing')

        const updatedListing = await response.json()
        const index = this.listings.findIndex(l => l.id === id)
        if (index !== -1) this.listings[index] = updatedListing
        return updatedListing
      } catch (error) {
        this.error = error.message
        console.error('❌ Error updating listing:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 🔹 ลบประกาศ
    async deleteListing(id) {
      this.loading = true
      this.error = null
      try {
        const token = this.getAuthToken()
        const response = await fetch(`${API_BASE_URL}/listings/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (!response.ok) throw new Error('Failed to delete listing')
        this.listings = this.listings.filter(l => l.id !== id)
      } catch (error) {
        this.error = error.message
        console.error('❌ Error deleting listing:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 🔹 ดึงประกาศของผู้ใช้
    async fetchUserListings() {
      this.loading = true
      this.error = null
      try {
        const token = this.getAuthToken()
        const response = await fetch(`${API_BASE_URL}/listings/user`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (!response.ok) throw new Error('Failed to fetch user listings')
        const data = await response.json()
        this.userListings = data.listings || []
      } catch (error) {
        this.error = error.message
        console.error('❌ Error fetching user listings:', error)
      } finally {
        this.loading = false
      }
    },

    // 📸 อัปโหลดรูปภาพ (✅ ตรงกับ backend /api/upload/listings/upload)
    async uploadImages(files) {
      const formData = new FormData()
      files.forEach(file => formData.append('images', file))

      try {
        const token = this.getAuthToken()
        const response = await fetch(`${API_BASE_URL}/upload/listings/upload`, {
          method: 'POST',
          headers: token ? { 'Authorization': `Bearer ${token}` } : undefined,
          body: formData
        })

        if (!response.ok) {
          const text = await response.text().catch(() => '')
          throw new Error(`อัปโหลดรูปไม่สำเร็จ (${response.status}) ${text}`)
        }

        const data = await response.json()
        console.log('🟢 Upload success:', data.urls)
        return data.urls
      } catch (error) {
        console.error('❌ Upload error:', error)
        throw new Error('เกิดข้อผิดพลาดในการอัปโหลดรูป')
      }
    },

    // 🪪 Token / User Management
    getAuthToken() {
      if (process.client) return localStorage.getItem('auth_token')
      return null
    },
    setCurrentUser(user) {
      this.currentUser = user
    },
    clearStore() {
      this.listings = []
      this.userListings = []
      this.currentUser = null
      this.error = null
    }
  },

  getters: {
    getListings: (state) => state.listings,
    getUserListingsByStatus: (state) => (status) =>
      state.userListings.filter(listing => listing.status === status),
    getUserStats: (state) => {
      const total = state.userListings.length
      const active = state.userListings.filter(l => l.status === 'active').length
      const sold = state.userListings.filter(l => l.status === 'sold').length
      return { total, active, sold }
    },
    isLoggedIn: (state) => !!state.currentUser,
    getCategoryById: (state) => (id) =>
      state.categories.find(cat => cat.id === id)
  }
})
