<template>
  <div class="min-h-screen bg-brand-light">

    <!-- Hero Section -->
    <section class="bg-brand-light text-brand-dark py-12 border-b border-yellow-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl font-extrabold mb-3">ตลาดมือสอง 🛒🐶🐱</h1>
        <p class="text-xl opacity-80 mb-6">สินค้ามือสองเกี่ยวกับสัตว์เลี้ยง คุณภาพดี ราคาน่ารัก</p>

        <NuxtLink
          to="/sell-item"
          class="btn-bubble px-8 py-3"
        >
          ลงขายสินค้าของคุณ
        </NuxtLink>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="py-12 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">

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

    <!-- Featured Products -->
    <section class="py-12 bg-brand-light">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold text-center text-gray-900 mb-10">สินค้าแนะนำ</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="item in featuredListings"
            :key="item.id"
            class="bg-white rounded-2xl shadow card-bubble overflow-hidden"
          >
            <img
              :src="item.images?.[0] || '/api/placeholder/300/200'"
              :alt="item.title"
              class="w-full h-48 object-cover"
            />

            <div class="p-4">
              <h3 class="font-semibold text-lg text-gray-900 line-clamp-2">{{ item.title }}</h3>
              <p class="text-brand-dark text-sm mt-1">{{ item.price }} บาท</p>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- Main Marketplace -->
    <section class="py-12 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-8">

        <!-- Sidebar Filters -->
        <div class="lg:w-1/4 bg-brand-light p-6 rounded-xl shadow sticky top-4 h-fit">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">ตัวกรองสินค้า</h3>

          <!-- Search -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-1">ค้นหา</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="ค้นหาสินค้า..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand focus:ring-2"
              @input="debouncedSearch"
            />
          </div>

          <!-- Category -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-1">หมวดหมู่</label>
            <select
              v-model="selectedCategory"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg"
              @change="applyFilters"
            >
              <option value="">ทุกหมวดหมู่</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
              >
                {{ category.icon }} {{ category.name }}
              </option>
            </select>
          </div>

          <!-- Price -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-1">ราคา</label>

            <div class="space-y-2 text-gray-700">
              <label class="flex items-center"><input v-model="priceRange" value="" type="radio" class="mr-2" @change="applyFilters"> ทุกช่วงราคา</label>
              <label class="flex items-center"><input v-model="priceRange" value="0-500" type="radio" class="mr-2" @change="applyFilters"> ต่ำกว่า 500</label>
              <label class="flex items-center"><input v-model="priceRange" value="500-1000" type="radio" class="mr-2" @change="applyFilters"> 500 - 1,000</label>
              <label class="flex items-center"><input v-model="priceRange" value="1000-5000" type="radio" class="mr-2" @change="applyFilters"> 1,000 - 5,000</label>
              <label class="flex items-center"><input v-model="priceRange" value="5000-999999" type="radio" class="mr-2" @change="applyFilters"> มากกว่า 5,000</label>
            </div>
          </div>

          <button
            @click="resetFilters"
            class="w-full px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            ล้างตัวกรอง
          </button>
        </div>

        <!-- Products -->
        <div class="lg:w-3/4">

          <!-- Loading -->
          <div v-if="loading" class="text-center py-8">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto"></div>
            <p class="text-brand-dark mt-4">กำลังโหลด...</p>
          </div>

          <!-- Error -->
          <div v-else-if="error" class="text-center py-8 text-red-600">
            {{ error }}
          </div>

          <!-- Empty -->
          <div v-else-if="listings.length === 0" class="text-center py-8 text-gray-700">
            ไม่พบสินค้าที่ตรงกับการค้นหา
          </div>

          <!-- Grid -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="item in listings"
              :key="item.id"
              class="bg-white rounded-2xl shadow card-bubble overflow-hidden"
            >
              <img
                :src="item.images?.[0] || '/api/placeholder/300/200'"
                :alt="item.title"
                class="w-full h-48 object-cover"
              />

              <div class="p-4">
                <h3 class="font-semibold text-lg text-gray-900 line-clamp-2">{{ item.title }}</h3>

                <div class="flex items-center justify-between mt-2">
                  <span class="text-xl font-semibold text-brand-dark">{{ item.price }} บาท</span>
                  <span class="text-sm text-gray-600">{{ item.location }}</span>
                </div>

                <div class="flex items-center justify-between mt-3 text-sm text-gray-600">
                  <span>{{ formatDate(item.created_at) }}</span>
                  <span class="bg-yellow-100 text-brand-dark px-2 py-1 rounded">{{ getCategoryName(item.category_id) }}</span>
                </div>

              </div>

            </div>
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
const selectedLocation = ref("");
const sortBy = ref("created_at");

const listings = computed(() => listingsStore.listings);
const categories = computed(() => listingsStore.categories);
const featuredListings = computed(() => listings.value.slice(0, 4));

const fetchListings = async (filters = {}) => {
  try {
    await listingsStore.fetchListings(filters);
  } catch (err) {
    throw err;
  }
};

const fetchData = async () => {
  loading.value = true;
  error.value = "";

  try {
    if (listingsStore.fetchCategories) {
      await listingsStore.fetchCategories();
    }
    await fetchListings();
  } catch (err) {
    error.value = err.message || "เกิดข้อผิดพลาด";
  } finally {
    loading.value = false;
  }
};

const applyFilters = async () => {
  const filters = {
    search: searchQuery.value,
    category: selectedCategory.value,
    location: selectedLocation.value,
    sort: sortBy.value,
  };

  if (priceRange.value) {
    const [min, max] = priceRange.value.split("-");
    filters.minPrice = min;
    filters.maxPrice = max;
  }

  await fetchListings(filters);
};

const resetFilters = () => {
  searchQuery.value = "";
  selectedCategory.value = "";
  priceRange.value = "";
  selectedLocation.value = "";
  sortBy.value = "created_at";
  fetchData();
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getCategoryName = (cid) => {
  const c = categories.value.find((x) => x.id === cid);
  return c ? c.name : "อื่นๆ";
};

const debouncedSearch = debounce(() => {
  applyFilters();
}, 500);

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
