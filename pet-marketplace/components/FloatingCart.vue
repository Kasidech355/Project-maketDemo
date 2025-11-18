<template>
  <NuxtLink
    to="/cart"
    class="fixed top-4 right-4 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full p-4 shadow-lg flex items-center justify-center z-50"
  >
    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
    </svg>
    <span v-if="cart.totalItems > 0" class="ml-2 bg-red-500 text-white rounded-full px-2 text-sm">{{ cart.totalItems }}</span>
  </NuxtLink>
</template>

<script setup>
import { useCartStore } from '~/stores/cart'
const cart = useCartStore()
</script>
