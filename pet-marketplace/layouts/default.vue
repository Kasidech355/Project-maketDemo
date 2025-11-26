<template>
  <div class="min-h-screen pattern-small">

    <!-- Navigation -->
    <nav class="bg-white border-b border-yellow-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">

          <!-- Logo -->
          <NuxtLink to="/" class="text-xl font-bold text-brand flex items-center gap-1">
            🐾 <span class="text-brand">🐶🐱 <span class="text-brand-dark">PetMarket</span></span>
          </NuxtLink>

          <!-- Main Navigation -->
          <div class="hidden md:flex space-x-8">
            <NuxtLink to="/pets" class="nav-link">🐶🐱 สัตว์เลี้ยง</NuxtLink>
            <NuxtLink to="/supplies" class="nav-link">อุปกรณ์</NuxtLink>
            <NuxtLink to="/services" class="nav-link">บริการ</NuxtLink>
            <NuxtLink to="/second-hand" class="nav-link">ตลาดมือสอง</NuxtLink>
          </div>

          <!-- Right -->
          <div class="flex items-center">

            <!-- Logged in -->
            <template v-if="authStore.isLoggedIn">

              <!-- Sell Item -->
              <NuxtLink 
                to="/sell-item"
                class="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold px-4 py-2 rounded-xl text-sm shadow-md transition mr-4"
              >
                ลงขายสินค้า
              </NuxtLink>

              <!-- Profile -->
              <div class="relative ml-4">
                <button
                  @click="showMenu = !showMenu"
                  class="flex items-center gap-2 py-1 px-2 rounded-md hover:bg-gray-100 transition"
                >
                  <div class="w-8 h-8 bg-yellow-200 rounded-full flex items-center justify-center">
                    <span class="font-medium text-brand-dark text-sm">
                      {{ authStore.user?.name?.charAt(0)?.toUpperCase() }}
                    </span>
                  </div>

                  <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <!-- Dropdown -->
                <div
                  v-if="showMenu"
                  class="absolute mt-2 w-56 bg-brand-light rounded-md shadow-xl border z-50 right-0"
                >
                  <div class="px-4 py-2 font-medium text-gray-900 border-b">
                    {{ authStore.user?.name }}
                  </div>

                  <!-- Admin Menu -->
                  <template v-if="authStore.user?.role === 'admin'">

                    <NuxtLink 
                      to="/admin/dashboard"
                      @click="showMenu=false"
                      class="dropdown-item"
                    >
                      📊 แผงควบคุมแอดมิน
                    </NuxtLink>

                    <NuxtLink 
                      to="/admin/services"
                      @click="showMenu=false"
                      class="dropdown-item"
                    >
                      🛠️ จัดการบริการ
                    </NuxtLink>

                    <NuxtLink 
                      to="/admin/bookings"
                      @click="showMenu=false"
                      class="dropdown-item"
                    >
                      📝 จัดการการจอง
                    </NuxtLink>

                    <NuxtLink 
                      to="/admin/orders"
                      @click="showMenu=false"
                      class="dropdown-item"
                    >
                      📑 คำสั่งซื้อทั้งหมด
                    </NuxtLink>

                  </template>

                  <!-- User Menu -->
                  <NuxtLink
                    to="/account"
                    @click="showMenu=false"
                    class="dropdown-item"
                  >
                    👤 โปรไฟล์ของฉัน
                  </NuxtLink>

                  <NuxtLink 
                    to="/my-listings"
                    @click="showMenu=false"
                    class="dropdown-item"
                  >
                    ประกาศของฉัน
                  </NuxtLink>

                  <NuxtLink 
                    v-if="authStore.user?.role !== 'admin'"
                    to="/orders"
                    @click="showMenu=false"
                    class="dropdown-item"
                  >
                    🧾 คำสั่งซื้อของฉัน
                  </NuxtLink>

                  <button @click="logout" class="dropdown-item w-full text-left">
                    ออกจากระบบ
                  </button>
                </div>
              </div>
            </template>

            <!-- Not logged in -->
            <template v-else>
              <button 
                @click="showAuthModal = true"
                class="px-5 py-2 rounded-full font-semibold bg-gradient-to-r from-yellow-400 to-yellow-500 text-white shadow-md hover:shadow-lg ml-4 transition-all duration-300"
              >
                เข้าสู่ระบบ / สมัครสมาชิก
              </button>
            </template>

          </div>

        </div>
      </div>
    </nav>

    <main>
      <slot />
    </main>

    <!-- Floating Cart -->
    <NuxtLink
      to="/cart"
      class="fixed bottom-6 right-6 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full p-4 shadow-lg flex items-center justify-center z-50 transition"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none"
        viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m5-9v9m4-9v9m4-9l2 9" />
      </svg>

      <span 
        v-if="cart.totalItems > 0"
        class="ml-2 bg-red-500 text-white rounded-full px-2 text-sm"
      >
        {{ cart.totalItems }}
      </span>
    </NuxtLink>

    <AuthModal :show="showAuthModal" @close="showAuthModal = false" />

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useRuntimeConfig, navigateTo } from '#app'
import AuthModal from '~/components/AuthModal.vue'

const authStore = useAuthStore()
const cart = useCartStore()
const config = useRuntimeConfig()

const showMenu = ref(false)
const showAuthModal = ref(false)
const pendingCount = ref(0)

const logout = async () => {
  await authStore.logout()
  showMenu.value = false
  navigateTo('/')
}

onMounted(async () => {
  if (authStore.token && authStore.user?.role === 'admin') {
    try {
      const stats = await $fetch('/admin/stats-advanced', {
        baseURL: config.public.apiBase,
        headers: { Authorization: `Bearer ${authStore.token}` }
      })

      pendingCount.value = stats.pendingListings || 0
    } catch (e) {}
  }
})
</script>

<style>
.nav-link {
  @apply text-brand-dark hover:text-brand px-3 py-2 rounded-md text-sm font-medium;
}

.dropdown-item {
  @apply px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 block;
}
</style>
