import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    isOpen: false
  }),

  getters: {
    totalItems: (state) =>
      state.items.reduce((total, item) => total + Number(item.quantity || 0), 0),

    totalPrice: (state) =>
      state.items.reduce((total, item) => {
        const price = Number(item.price) || 0
        const qty = Number(item.quantity) || 0
        return total + (price * qty)
      }, 0),

    formattedTotalPrice() {
      return this.totalPrice.toLocaleString('th-TH', {
        style: 'currency',
        currency: 'THB'
      })
    },

    isEmpty: (state) => state.items.length === 0
  },

  actions: {
    addItem(product) {
      if (!product || !product.id) return

      // บังคับให้ราคาเป็นตัวเลข 100%
      const fixedPrice = Number(
        typeof product.price === "string"
          ? product.price.replace(/[^\d.-]/g, "")
          : product.price
      ) || 0

      const existingItem = this.items.find(item => item.id === product.id)

      if (existingItem) {
        existingItem.quantity += 1
      } else {
        this.items.push({
          id: product.id,
          name: product.name || product.title || 'สินค้า',
          price: fixedPrice,
          image: product.image || '',
          quantity: 1
        })
      }

      this.showAddedNotification(product.name || product.title || 'สินค้า')
    },

    removeItem(productId) {
      this.items = this.items.filter(item => item.id !== productId)
    },

    updateQuantity(productId, quantity) {
      const qty = Number(quantity)
      const item = this.items.find(item => item.id === productId)

      if (!item) return
      if (qty <= 0) return this.removeItem(productId)

      item.quantity = qty
    },

    clearCart() {
      this.items = []
    },

    toggleCart() {
      this.isOpen = !this.isOpen
    },

    showAddedNotification(productName) {
      if (process.client) {
        console.log(`🛒 เพิ่ม "${productName}" ลงตะกร้าแล้ว!`)
      }
    }
  },

  // ⭐ บังคับให้ใช้ localStorage ชัดเจนที่สุด
  persist: {
    storage: localStorage
  }
})
