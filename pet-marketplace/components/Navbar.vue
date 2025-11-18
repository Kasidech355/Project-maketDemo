<template>
  <nav class="bg-white border-b border-yellow-300 shadow-md p-4 flex justify-between items-center">
    <NuxtLink to="/" class="text-2xl font-bold">Pet Marketplace</NuxtLink>

    <div class="flex items-center gap-6">
      <NuxtLink to="/second-hand" class="hover:underline">สินค้ามือสอง</NuxtLink>
      <NuxtLink to="/about" class="hover:underline">เกี่ยวกับเรา</NuxtLink>
      <span v-if="auth.user && auth.user.role === 'admin'">
        <NuxtLink to="/admin" class="hover:underline text-red-600 font-medium">Admin</NuxtLink>
      </span>

      <!-- ตะกร้า -->
      <button @click="cart.toggleCart" class="relative flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none"
          viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.5 7h13l-1.5-7M7 13h10M9 21a1 1 0 102 0 1 1 0 00-2 0zm8 0a1 1 0 102 0 1 1 0 00-2 0z" />
        </svg>

        <span v-if="cart.totalItems > 0"
          class="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
          {{ cart.totalItems }}
        </span>
      </button>
    </div>
  </nav>

  <!-- ตะกร้า slide-down -->
  <div v-if="cart.isOpen" class="fixed top-16 right-4 w-80 z-50">
    <Cart />
  </div>
</template>

<script setup>
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'
import Cart from './Cart.vue'

const cart = useCartStore()
const auth = useAuthStore()
</script>
