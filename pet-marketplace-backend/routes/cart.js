import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: []
  }),

  getters: {
    isEmpty: (state) => state.items.length === 0,

    totalPrice: (state) =>
      state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  },

  actions: {
    addItem(product) {
      const exist = this.items.find(i => i.id === product.id)
      if (exist) {
        exist.quantity += product.quantity
      } else {
        this.items.push(product)
      }
    },

    removeItem(id) {
      this.items = this.items.filter(i => i.id !== id)
    },

    updateQuantity(id, qty) {
      const item = this.items.find(i => i.id === id)
      if (item) item.quantity = qty
    },

    clearCart() {
      this.items = []
    }
  }
})
