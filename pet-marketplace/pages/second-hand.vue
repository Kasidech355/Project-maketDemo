<template>
  <div class="min-h-screen bg-brand-light">

    <!-- Hero Section -->
    <section class="bg-brand-light text-brand-dark py-12 border-b border-yellow-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl font-extrabold mb-3">ตลาดมือสอง 🛒🐶🐱</h1>
        <p class="text-xl opacity-80 mb-6">สินค้ามือสองเกี่ยวกับสัตว์เลี้ยง คุณภาพดี ราคาน่ารัก</p>

        <NuxtLink to="/sell-item" class="btn-bubble px-8 py-3">
          ลงขายสินค้าของคุณ
        </NuxtLink>
      </div>
    </section>

    <!-- Stats -->
    <section class="py-12 bg-white">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center">

        <div class="bg-yellow-50 rounded-xl p-6 shadow">
          <div class="text-3xl font-bold text-brand-dark mb-1">{{ listings.length }}</div>
          <div class="text-gray-700">สินค้าทั้งหมด</div>
        </div>

        <div class="bg-green-50 rounded-xl p-6 shadow">
          <div class="text-3xl font-bold text-green-600 mb-1">{{ Math.floor(listings.length * 0.6) }}</div>
          <div class="text-gray-700">ขายแล้ว</div>
        </div>

        <div class="bg-purple-50 rounded-xl p-6 shadow">
          <div class="text-3xl font-bold text-purple-600 mb-1">{{ Math.floor(listings.length * 0.3) }}</div>
          <div class="text-gray-700">ผู้ใช้งานใหม่</div>
        </div>

      </div>
    </section>

    <!-- Featured -->
    <section class="py-12 bg-brand-light">
      <div class="max-w-7xl mx-auto">
        <h2 class="text-3xl font-bold text-center text-gray-900 mb-10">สินค้าแนะนำ</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          <NuxtLink
            v-for="item in featuredListings"
            :key="item._id"
            :to="`/listing/${item._id}`"
            class="bg-white rounded-2xl shadow card-bubble overflow-hidden block hover:scale-105 transition"
          >
            <img :src="fixImage(item.images?.[0])" class="w-full h-48 object-cover" />

            <div class="p-4">
              <h3 class="font-semibold text-lg text-gray-900 line-clamp-2">{{ item.title }}</h3>
              <p class="text-brand-dark text-sm mt-1">{{ item.price }} บาท</p>
            </div>
          </NuxtLink>

        </div>
      </div>
    </section>

    <!-- Main -->
    <section class="py-12 bg-white">
      <div class="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">

        <!-- Sidebar Filter -->
        <div class="lg:w-1/4 bg-brand-light p-6 rounded-xl shadow sticky top-4">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">ตัวกรองสินค้า</h3>

          <!-- Search -->
          <input
            v-model="searchQuery"
            type="text"
            placeholder="ค้นหาสินค้า..."
            class="w-full px-3 py-2 border rounded-lg mb-6"
            @input="debouncedSearch"
          />

          <!-- Category -->
          <select
            v-model="selectedCategory"
            class="w-full px-3 py-2 border rounded-lg mb-6"
            @change="applyFilters"
          >
            <option value="">ทุกหมวดหมู่</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">
              {{ c.icon }} {{ c.name }}
            </option>
          </select>

          <!-- Price Filter -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">ราคา</label>

            <div class="space-y-3 text-gray-700">
              <label class="flex items-center space-x-2">
                <input v-model="priceRange" value="" type="radio" @change="applyFilters">
                <span>ทุกช่วงราคา</span>
              </label>

              <label class="flex items-center space-x-2">
                <input v-model="priceRange" value="0-500" type="radio" @change="applyFilters">
                <span>ต่ำกว่า 500</span>
              </label>

              <label class="flex items-center space-x-2">
                <input v-model="priceRange" value="500-1000" type="radio" @change="applyFilters">
                <span>500 - 1,000</span>
              </label>

              <label class="flex items-center space-x-2">
                <input v-model="priceRange" value="1000-5000" type="radio" @change="applyFilters">
                <span>1,000 - 5,000</span>
              </label>

              <label class="flex items-center space-x-2">
                <input v-model="priceRange" value="5000-999999" type="radio" @change="applyFilters">
                <span>มากกว่า 5,000</span>
              </label>
            </div>
          </div>

          <button @click="resetFilters" class="w-full px-4 py-2 bg-gray-200 rounded-lg">
            ล้างตัวกรอง
          </button>
        </div>

        <!-- Products List -->
        <div class="lg:w-3/4">

          <div v-if="loading" class="text-center py-8">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto"></div>
            <p class="text-brand-dark mt-4">กำลังโหลด...</p>
          </div>

          <div v-else-if="error" class="text-center py-8 text-red-600">{{ error }}</div>

          <div v-else-if="listings.length === 0" class="text-center py-8 text-gray-700">
            ไม่พบสินค้าที่ตรงกับการค้นหา
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            <NuxtLink
              v-for="item in listings"
              :key="item._id"
              :to="`/listing/${item._id}`"
              class="bg-white rounded-2xl shadow card-bubble overflow-hidden block hover:scale-105 transition"
            >
              <img :src="fixImage(item.images?.[0])" class="w-full h-48 object-cover" />

              <div class="p-4">
                <h3 class="font-semibold text-lg text-gray-900 line-clamp-2">
                  {{ item.title }}
                </h3>

                <div class="flex justify-between mt-2">
                  <span class="text-xl font-semibold">{{ item.price }} บาท</span>
                  <span class="text-sm text-gray-600">{{ item.location }}</span>
                </div>

                <div class="flex justify-between text-sm text-gray-600 mt-3">
                  <span>{{ formatDate(item.createdAt) }}</span>
                  <span class="bg-yellow-100 text-brand-dark px-2 py-1 rounded">
                    {{ getCategoryName(item.category_id) }}
                  </span>
                </div>
              </div>
            </NuxtLink>

          </div>

        </div>

      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useListingsStore } from "~/stores/listings";
import { debounce } from "lodash-es";

const listingsStore = useListingsStore();

const loading = ref(false);
const error = ref("");
const searchQuery = ref("");
const selectedCategory = ref("");
const priceRange = ref("");

const listings = computed(() => listingsStore.listings);
const categories = computed(() => listingsStore.categories);

const featuredListings = computed(() => listings.value.slice(0, 4));

/* ---------------------------
   FIX IMAGE (Final version)
--------------------------- */
const fixImage = (url) => {
  if (!url) return "/placeholder.png";
  if (url.startsWith("http")) return url;
  if (url.startsWith("/uploads")) return `http://localhost:3001${url}`;
  return `http://localhost:3001/uploads/listings/${url}`;
};

const fetchListings = async (filters = {}) => {
  try {
    loading.value = true;
    error.value = "";
    await listingsStore.fetchListings(filters);
  } catch (err) {
    error.value = err.message || "เกิดข้อผิดพลาด";
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  const filters = { search: searchQuery.value };

  if (selectedCategory.value) filters.category_id = selectedCategory.value;

  if (priceRange.value) {
    const [min, max] = priceRange.value.split("-");
    filters.minPrice = min;
    filters.maxPrice = max;
  }

  fetchListings(filters);
};

const resetFilters = () => {
  searchQuery.value = "";
  selectedCategory.value = "";
  priceRange.value = "";
  fetchListings();
};

const formatDate = (d) => {
  if (!d) return "";
  return new Date(d).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getCategoryName = (cid) => {
  const c = categories.value.find((x) => x.id === cid);
  return c ? c.name : "อื่นๆ";
};

const debouncedSearch = debounce(applyFilters, 500);

onMounted(fetchListings);
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
