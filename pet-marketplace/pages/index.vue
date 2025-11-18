<template>
  <div class="min-h-screen bg-brand-light">

    <!-- Hero Section -->
    <section class="relative bg-brand-light text-brand-dark overflow-hidden">
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div class="text-center">
          <h1 class="text-4xl md:text-6xl font-bold mb-6">ค้นหาสัตว์เลี้ยงใหม่ของคุณ</h1>
          <p class="text-xl md:text-2xl mb-8 opacity-90">
            ตลาดออนไลน์ที่ดีที่สุดสำหรับสัตว์เลี้ยงและอุปกรณ์คุณภาพสูง
          </p>

          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <NuxtLink to="/pets" class="btn-bubble text-lg px-8 py-4">
              เลือกดูสัตว์เลี้ยง
            </NuxtLink>

            <NuxtLink
              to="/supplies"
              class="bg-white text-brand-dark hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition duration-200"
            >
              ซื้ออุปกรณ์
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">หมวดหมู่สินค้า</h2>
          <p class="text-xl text-gray-600">เลือกหมวดหมู่ที่คุณสนใจ</p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div v-for="category in categories" :key="category.id" class="group cursor-pointer">
            <div class="card p-6 text-center group-hover:scale-105 transition-transform duration-300">
              <div class="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-yellow-400 to-brand-dark rounded-full flex items-center justify-center">
                <span class="text-2xl">{{ category.icon }}</span>
              </div>
              <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ category.name }}</h3>
              <p class="text-sm text-gray-600">{{ category.count }} รายการ</p>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- Featured Products Section -->
    <section class="py-16 bg-brand-light">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div class="text-center mb-12">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">สินค้าแนะนำ</h2>
          <p class="text-xl text-gray-600">สินค้าคุณภาพที่ได้รับความนิยม</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div v-for="product in featuredProducts" :key="product.id" class="card group cursor-pointer">
            
            <div class="aspect-square bg-gray-200 overflow-hidden relative">
              <img
                :src="product.image"
                :alt="product.name"
                class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />

              <div v-if="product.category === 'สุนัข' || product.category === 'แมว'" class="absolute top-2 right-2">
                <NuxtLink
                  :to="`/pets/${product.id}`"
                  class="bg-brand text-white text-xs px-2 py-1 rounded-full shadow-md"
                >
                  ดูรายละเอียด
                </NuxtLink>
              </div>
            </div>

            <div class="p-4">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm text-brand-dark font-medium">{{ product.category }}</span>

                <div class="flex text-yellow-400">
                  <svg
                    v-for="i in 5"
                    :key="i"
                    class="w-4 h-4"
                    :class="i <= product.rating ? 'fill-current' : 'text-gray-300'"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                </div>
              </div>

              <h3 class="font-semibold text-gray-900 mb-2">{{ product.name }}</h3>

              <div class="flex items-center justify-between">
                <span class="text-lg font-bold text-brand-dark">{{ product.price }} บาท</span>
                <button class="btn-bubble text-sm">เพิ่มลงตะกร้า</button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>

    <!-- Stats -->
    <section class="py-16 bg-brand-light text-brand-dark text-center">
      <div class="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-4">
        <div><div class="text-4xl font-bold">1,000+</div><div class="text-gray-700">สัตว์เลี้ยง</div></div>
        <div><div class="text-4xl font-bold">5,000+</div><div class="text-gray-700">อุปกรณ์</div></div>
        <div><div class="text-4xl font-bold">10,000+</div><div class="text-gray-700">ลูกค้าพึงพอใจ</div></div>
        <div><div class="text-4xl font-bold">99%</div><div class="text-gray-700">ความพึงพอใจ</div></div>
      </div>
    </section>

    <!-- Newsletter -->
    <section class="py-16 bg-white text-center">
      <h2 class="text-3xl font-bold text-gray-900 mb-4">รับข่าวสารและโปรโมชั่น</h2>
      <p class="text-xl text-gray-600 mb-8">สมัครรับข่าวสารเพื่อไม่พลาดโปรโมชั่นพิเศษ</p>

      <div class="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
        <input type="email" placeholder="อีเมลของคุณ" class="input-field flex-1"/>
        <button class="btn-bubble whitespace-nowrap">สมัครรับข่าวสาร</button>
      </div>
    </section>

  </div>
</template>

<script setup>
const categories = ref([
  { id: 1, name: 'สุนัข', icon: '🐕', count: 245 },
  { id: 2, name: 'แมว', icon: '🐱', count: 189 },
  { id: 3, name: 'นก', icon: '🐦', count: 78 },
  { id: 4, name: 'ปลา', icon: '🐠', count: 156 },
  { id: 5, name: 'อาหาร', icon: '🥘', count: 324 },
  { id: 6, name: 'ของเล่น', icon: '🎾', count: 198 },
  { id: 7, name: 'อุปกรณ์', icon: '🎒', count: 267 },
  { id: 8, name: 'ยา/วิตามิน', icon: '💊', count: 89 }
])

const featuredProducts = ref([
  {
    id: 1,
    name: 'โกลเด้น รีทรีฟเวอร์ เพศผู้',
    category: 'สุนัข',
    price: '25,000',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop'
  },
  {
    id: 2,
    name: 'อาหารสุนัขพรีเมียม 15กก.',
    category: 'อาหาร',
    price: '1,200',
    rating: 4,
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&h=400&fit=crop'
  },
  {
    id: 3,
    name: 'แมวเปอร์เซีย เพศเมีย',
    category: 'แมว',
    price: '18,000',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=400&fit=crop'
  },
  {
    id: 4,
    name: 'บ้านแมวหลายชั้น',
    category: 'อุปกรณ์',
    price: '3,500',
    rating: 4,
    image: 'https://images.unsplash.com/photo-1545529468-42764ef8c85f?w=400&h=400&fit=crop'
  }
])

useHead({
  title: 'PetMarket - ตลาดออนไลน์สัตว์เลี้ยง',
  meta: [
    { name: 'description', content: 'ตลาดออนไลน์สำหรับซื้อขายสัตว์เลี้ยงและอุปกรณ์คุณภาพสูง' }
  ]
})
</script>
