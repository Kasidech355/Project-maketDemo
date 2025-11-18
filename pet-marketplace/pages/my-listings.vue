<template>
  <div class="min-h-screen bg-brand-light">
    <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">ประกาศของฉัน</h1>
        <p class="text-gray-600 mt-2">จัดการประกาศและติดตามยอดขาย</p>
      </div>

      <!-- Stats Dashboard -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-3xl shadow-lg card-bubble p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">ประกาศทั้งหมด</p>
              <p class="text-2xl font-bold text-gray-900">{{ userStats.total }}</p>
            </div>
            <div class="bg-blue-100 p-3 rounded-full">
              <svg class="w-6 h-6 text-brand-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl shadow-lg card-bubble p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">กำลังขาย</p>
              <p class="text-2xl font-bold text-green-600">{{ userStats.active }}</p>
            </div>
            <div class="bg-green-100 p-3 rounded-full">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-4 4" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl shadow-lg card-bubble p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">ขายแล้ว</p>
              <p class="text-2xl font-bold text-purple-600">{{ userStats.sold }}</p>
            </div>
            <div class="bg-purple-100 p-3 rounded-full">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Controls -->
      <div class="bg-white rounded-3xl shadow-lg card-bubble p-6 mb-6">
        <div class="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div class="flex flex-col md:flex-row gap-4 flex-1">
            <!-- Search -->
            <div class="relative flex-1">
              <input v-model="searchQuery" type="text" placeholder="ค้นหาประกาศของฉัน..."
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <svg class="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor"
                viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <!-- Status Filter -->
            <select v-model="statusFilter"
              class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">ทุกสถานะ</option>
              <option value="active">กำลังขาย</option>
              <option value="sold">ขายแล้ว</option>
              <option value="inactive">ไม่ใช้งาน</option>
            </select>
          </div>

          <NuxtLink to="/sell-item"
            class="bg-brand text-brand-dark px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
            + สร้างประกาศใหม่
          </NuxtLink>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="text-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p class="text-gray-600 mt-4">กำลังโหลด...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-12">
        <p class="text-red-600 mb-4">{{ error }}</p>
        <button @click="fetchUserListings" class="bg-brand text-brand-dark px-4 py-2 rounded-md hover:bg-blue-700">
          ลองใหม่
        </button>
      </div>

      <!-- Empty -->
      <div v-else-if="filteredListings.length === 0" class="text-center py-12">
        <h3 class="text-lg font-medium text-gray-900 mb-2">ยังไม่มีประกาศ</h3>
        <p class="text-gray-600 mb-6">เริ่มต้นขายสินค้าของคุณวันนี้</p>
        <NuxtLink to="/sell-item"
          class="bg-brand text-brand-dark px-6 py-3 rounded-md hover:bg-blue-700 transition-colors">
          สร้างประกาศแรก
        </NuxtLink>
      </div>

      <!-- Listings Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="listing in filteredListings" :key="listing.id"
          class="bg-white rounded-3xl shadow-lg card-bubble overflow-hidden hover:shadow-lg transition-shadow">
          <!-- Image -->
          <div class="relative">
            <img :src="listing.images?.[0] || '/api/placeholder/300/200'" :alt="listing.title"
              class="w-full h-48 object-cover" />
            <div class="absolute top-2 right-2">
              <span :class="getStatusClass(listing.status)"
                class="px-2 py-1 text-xs font-medium rounded-full">{{ getStatusText(listing.status) }}</span>
            </div>
          </div>

          <!-- Content -->
          <div class="p-4">
            <h3 class="font-semibold text-lg mb-2 line-clamp-1">{{ listing.title }}</h3>
            <p class="text-gray-600 text-sm mb-3 line-clamp-2">{{ listing.description }}</p>

            <div class="flex items-center justify-between mb-3">
              <span class="text-xl font-bold text-brand-dark">฿{{ listing.price?.toLocaleString() }}</span>
              <span class="text-sm text-gray-500">{{ listing.location }}</span>
            </div>

            <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>{{ formatDate(listing.created_at) }}</span>
              <span>{{ getCategoryName(listing.category_id) }}</span>
            </div>

            <!-- 🛒 Action Buttons -->
            <div class="flex gap-2">
              <button @click="addToCart(listing)"
                class="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded-md hover:bg-blue-200 transition-colors text-sm">
                เพิ่มลงตะกร้า
              </button>

              <button @click="editListing(listing)"
                class="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-200 transition-colors text-sm">
                แก้ไข
              </button>

              <button v-if="listing.status === 'active'" @click="markAsSold(listing)"
                class="flex-1 bg-green-100 text-green-700 px-3 py-2 rounded-md hover:bg-green-200 transition-colors text-sm">
                ขายแล้ว
              </button>

              <button v-if="listing.status === 'sold'" @click="markAsActive(listing)"
                class="flex-1 bg-purple-100 text-purple-700 px-3 py-2 rounded-md hover:bg-purple-200 transition-colors text-sm">
                เปิดขาย
              </button>

              <button @click="deleteListing(listing)"
                class="bg-red-100 text-red-700 px-3 py-2 rounded-md hover:bg-red-200 transition-colors text-sm">
                ลบ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useListingsStore } from '~/stores/listings'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'

const listingsStore = useListingsStore()
const authStore = useAuthStore()
const cartStore = useCartStore()

// 🛒 เพิ่มสินค้าลงตะกร้า
const addToCart = (listing) => {
  const product = {
    _id: listing.id,
    name: listing.title,
    price: listing.price,
    image: listing.images?.[0] || '/api/placeholder/300/200'
  }
  cartStore.addItem(product)
  alert(`เพิ่ม "${listing.title}" ลงตะกร้าแล้ว!`)
}

onMounted(() => {
  if (!authStore.isLoggedIn) navigateTo('/second-hand')
  fetchUserListings()
})

const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const statusFilter = ref('')
const showDeleteModal = ref(false)
const showEditModal = ref(false)
const listingToDelete = ref(null)
const editForm = ref({})
const editError = ref('')

const userListings = computed(() => listingsStore.userListings)
const categories = computed(() => listingsStore.categories)
const userStats = computed(() => listingsStore.getUserStats)

const filteredListings = computed(() => {
  let listings = userListings.value
  if (searchQuery.value)
    listings = listings.filter(
      (l) =>
        l.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        l.description.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  if (statusFilter.value)
    listings = listings.filter((l) => l.status === statusFilter.value)
  return listings
})

const fetchUserListings = async () => {
  loading.value = true
  error.value = ''
  try {
    await listingsStore.fetchUserListings()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const getCategoryName = (id) => {
  const c = categories.value.find((x) => x.id === id)
  return c ? c.name : 'อื่นๆ'
}

const formatDate = (d) => {
  if (!d) return ''
  const date = new Date(d)
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getStatusText = (s) =>
  s === 'active' ? 'กำลังขาย' : s === 'sold' ? 'ขายแล้ว' : 'ไม่ใช้งาน'
const getStatusClass = (s) =>
  s === 'active'
    ? 'bg-green-100 text-green-800'
    : s === 'sold'
    ? 'bg-purple-100 text-purple-800'
    : 'bg-gray-100 text-gray-800'

// ส่วนอื่น ๆ (edit, delete, markAsSold, markAsActive) เหมือนเดิม
</script>
