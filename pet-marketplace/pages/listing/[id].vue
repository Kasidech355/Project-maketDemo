<template>
  <div class="min-h-screen bg-brand-light py-10">

    <div class="max-w-5xl mx-auto bg-white rounded-2xl shadow p-6">

      <div v-if="loading" class="text-center py-12">
        <div class="animate-spin h-10 w-10 border-b-2 mx-auto"></div>
        <p class="mt-4 text-gray-700">กำลังโหลดข้อมูล...</p>
      </div>

      <div v-else-if="error" class="text-center py-12 text-red-600">
        {{ error }}
      </div>

      <!-- Content -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-8">

        <!-- IMAGE -->
        <div>
          <img
            :src="fixImage(listing.images?.[0])"
            class="w-full h-80 object-cover rounded-xl shadow"
          />
        </div>

        <!-- DETAILS -->
        <div>
          <h1 class="text-3xl font-bold text-gray-900">
            {{ listing.title }}
          </h1>

          <p class="text-2xl text-green-600 font-semibold mt-2">
            {{ listing.price.toLocaleString() }} บาท
          </p>

          <p class="mt-4 text-gray-700 leading-relaxed">
            {{ listing.description }}
          </p>

          <div class="mt-4 text-gray-600">
            <p><strong>📍 สถานที่:</strong> {{ listing.location }}</p>
            <p><strong>📦 สภาพสินค้า:</strong> {{ listing.condition }}</p>
          </div>

          <!-- BUTTONS -->
          <div class="mt-6 flex gap-4">

            <button
              class="px-6 py-3 bg-yellow-400 hover:bg-yellow-500 rounded-xl shadow"
              @click="contactSeller"
            >
              ติดต่อผู้ขาย
            </button>

            <button
              class="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl shadow"
              @click="buyNow"
            >
              ซื้อสินค้า
            </button>

          </div>
        </div>

      </div>

    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, navigateTo } from "#app";
import { useCartStore } from "~/stores/cart";   // ⭐ ใช้ Cart Store

const cart = useCartStore();
const route = useRoute();
const id = route.params.id;

const listing = ref({});
const loading = ref(true);
const error = ref("");

/* ---------------------------
   FIX IMAGE
--------------------------- */
const fixImage = (url) => {
  if (!url) return "/placeholder.png";
  if (url.startsWith("http")) return url;
  if (url.startsWith("/uploads")) return `http://localhost:3001${url}`;
  return `http://localhost:3001/uploads/listings/${url}`;
};

/* ---------------------------
   LOAD LISTING DATA
--------------------------- */
const fetchListing = async () => {
  try {
    const res = await $fetch(`http://localhost:3001/api/listings/${id}`);
    listing.value = res.listing;
  } catch (err) {
    error.value = "เกิดข้อผิดพลาด ไม่พบสินค้านี้";
  } finally {
    loading.value = false;
  }
};

/* ---------------------------
   BUTTON FUNCTIONS
--------------------------- */
const contactSeller = () => {
  alert("ฟีเจอร์ติดต่อผู้ขายจะเปิดใช้งานเร็วๆ นี้");
};

const buyNow = () => {
  cart.addItem({
    id: listing.value._id,
    name: listing.value.title,
    price: listing.value.price,
    quantity: 1,
    image: fixImage(listing.value.images?.[0])
  });

  // ⭐ เด้งไปหน้า cart เลย
  navigateTo("/cart");
};


onMounted(fetchListing);
</script>

<style scoped></style>
