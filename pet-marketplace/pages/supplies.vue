<template>
  <div class="min-h-screen bg-brand-light">
    
    <!-- Page Header -->
    <div class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 class="text-3xl font-bold text-brand-dark-900">อุปกรณ์สัตว์เลี้ยง</h1>
        <p class="text-brand-dark-600 mt-2">อุปกรณ์และของใช้คุณภาพสูงสำหรับสัตว์เลี้ยง</p>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      <!-- Category Tabs -->
      <div class="bg-white rounded-3xl shadow-lg border-2 border-brand-light-md p-4 mb-6">
        <div class="flex flex-wrap gap-2">
          <button 
            v-for="category in supplyCategories" 
            :key="category.id"
            @click="selectedCategory = category.id"
            :class="selectedCategory === category.id ? 'bg-brand text-brand-dark' : 'bg-brand-light text-brand-dark-700 hover:bg-gray-200'"
            class="px-4 py-2 rounded-full text-sm font-medium transition-colors"
          >
            {{ category.icon }} {{ category.name }}
          </button>
        </div>
      </div>

      <!-- Search + Sort -->
      <div class="bg-white rounded-3xl shadow-lg border-2 border-brand-light-md p-4 mb-6">
        <div class="flex flex-col sm:flex-row gap-4">
          
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="ค้นหาอุปกรณ์..." 
            class="input-field flex-1"
          >

          <select v-model="sortBy" class="input-field sm:w-48">
            <option value="newest">ใหม่ล่าสุด</option>
            <option value="price-low">ราคาต่ต่ำ - สูง</option>
            <option value="price-high">ราคาสูง - ต่ำ</option>
            <option value="rating">คะแนนสูงสุด</option>
          </select>

        </div>
      </div>

      <!-- Products Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div 
          v-for="product in filteredProducts" 
          :key="product._id" 
          class="card group cursor-pointer"
        >
          <div class="aspect-square bg-gray-200 overflow-hidden relative">
            <img 
              :src="product.image" 
              :alt="product.name" 
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            >
            <div class="absolute top-2 right-2" v-if="product.discount">
              <span class="bg-red-500 text-brand-dark text-xs px-2 py-1 rounded-full">
                -{{ product.discount }}%
              </span>
            </div>
          </div>

          <div class="p-4">
            <h3 class="font-semibold text-brand-dark-900 mb-2">{{ product.name }}</h3>

            <div class="flex items-center justify-between mb-3">
              <div class="flex flex-col">
                <span v-if="product.originalPrice" class="text-sm text-brand-dark-400 line-through">
                  {{ product.originalPrice }} บาท
                </span>
                <span class="text-lg font-bold text-brand-dark">
                  {{ product.price.toLocaleString() }} บาท
                </span>
              </div>

              <span class="text-sm text-brand-dark-500">
                คงเหลือ {{ product.stock }}
              </span>
            </div>

            <button 
              @click="addToCart(product)" 
              class="w-full btn-bubble text-sm"
            >
              เพิ่มลงตะกร้า
            </button>
          </div>

        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCartStore } from '~/stores/cart'
import { useRuntimeConfig } from '#app'

// ⭐ ดึงค่า apiBase จาก nuxt.config.ts
const config = useRuntimeConfig()

// UI States
const selectedCategory = ref(0)
const searchQuery = ref('')
const sortBy = ref('newest')

// Data (จาก backend)
const products = ref([])

// Categories
const supplyCategories = ref([
  { id: 0, name: 'ทั้งหมด', icon: '🏪' },
  { id: 1, name: 'อาหาร', icon: '🥘' },
  { id: 2, name: 'ของเล่น', icon: '🎾' },
  { id: 3, name: 'อุปกรณ์', icon: '🎒' },
  { id: 4, name: 'ยา/วิตามิน', icon: '💊' },
  { id: 5, name: 'ที่นอน', icon: '🛏️' },
  { id: 6, name: 'อุปกรณ์อาบน้ำ', icon: '🧼' }
])

// ⭐ โหลดข้อมูลจาก Backend แบบถูกต้อง 100%
onMounted(async () => {
  try {
    products.value = await $fetch(config.public.apiBase + '/api/supplies')
  } catch (err) {
    console.error('Failed to fetch supplies:', err)
  }
})

// Filter + Search + Sort
const filteredProducts = computed(() => {
  let filtered = [...products.value]

  if (selectedCategory.value !== 0) {
    filtered = filtered.filter(p => p.categoryId === selectedCategory.value)
  }

  if (searchQuery.value) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }

  switch (sortBy.value) {
    case 'price-low':
      filtered.sort((a, b) => a.price - b.price)
      break
    case 'price-high':
      filtered.sort((a, b) => b.price - a.price)
      break
    case 'rating':
      filtered.sort((a, b) => b.rating - a.rating)
      break
  }

  return filtered
})

// Add to Cart
const cart = useCartStore()
const addToCart = (product) => {
  cart.addItem({
    id: product._id,
    name: product.name,
    price: Number(
      typeof product.price === "string"
        ? product.price.replace(/[^0-9.]/g, "")
        : product.price
    ) || 0,
    image: product.image,
    stock: product.stock
  })

  alert(`🛒 เพิ่ม "${product.name}" ลงตะกร้าแล้ว!`)
}

// SEO
useHead({
  title: 'อุปกรณ์สัตว์เลี้ยง - PetMarket',
  meta: [{ name: 'description', content: 'เลือกซื้ออุปกรณ์และของใช้สัตว์เลี้ยงคุณภาพสูง' }]
})
</script>
