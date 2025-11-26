<template>
  <div class="min-h-screen bg-brand-light py-10">

    <div class="max-w-5xl mx-auto bg-white rounded-2xl shadow p-6">

      <h1 class="text-3xl font-bold mb-6">📦 ประกาศของฉัน</h1>

      <div v-if="loading" class="text-center py-10">
        <div class="animate-spin h-10 w-10 border-b-2 mx-auto"></div>
        <p class="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
      </div>

      <div v-else-if="error" class="text-center text-red-600 py-10">
        {{ error }}
      </div>

      <div v-else-if="listings.length === 0" class="text-center py-10 text-gray-600">
        <p>ยังไม่มีประกาศของคุณ</p>
        <NuxtLink
          to="/sell-item"
          class="text-yellow-600 font-semibold hover:underline"
        >
          ➕ ลงขายสินค้าชิ้นแรก
        </NuxtLink>
      </div>

      <!-- รายการประกาศ -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="item in listings"
          :id="item._id"
          :key="item._id"
          class="border p-4 rounded-2xl shadow-md bg-white hover:shadow-lg transition-all duration-300"
        >
          <img
            :src="fixImage(item.images?.[0])"
            class="w-full h-48 object-cover rounded-xl"
          />

          <h2 class="font-bold text-lg mt-3">{{ item.title }}</h2>
          <p class="text-green-600 font-semibold">{{ formatPrice(item.price) }} บาท</p>
          <p class="text-gray-500 text-sm mt-1">{{ item.location }}</p>

          <!-- แสดงสถานะสินค้า -->
          <div class="mt-2">
            <span
              v-if="item.status === 'sold'"
              class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold"
            >
              ✔️ ขายแล้ว
            </span>
            <span
              v-else
              class="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
            >
              ยังไม่ขาย
            </span>
          </div>

          <div class="flex justify-between items-center mt-5">
            
            <!-- ดูรายละเอียด -->
            <NuxtLink
              :to="`/listing/${item._id}`"
              class="text-blue-600 text-sm font-medium hover:underline"
            >
              ดูรายละเอียด
            </NuxtLink>

            <div class="flex gap-2">

              <!-- ปุ่มแก้ไขประกาศ -->
              <NuxtLink
                :to="`/listing/edit/${item._id}`"
                class="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold shadow hover:bg-blue-700 transition duration-200 text-sm"
              >
                ✏️ แก้ไข
              </NuxtLink>

              <!-- ปุ่ม "ขายแล้ว" -->
              <button
                v-if="item.status !== 'sold'"
                @click="markAsSold(item._id)"
                class="px-4 py-2 rounded-lg bg-green-500 text-white font-semibold shadow hover:bg-green-600 transition duration-200 text-sm"
              >
                ✔️ ขายแล้ว
              </button>

              <!-- ปุ่มลบประกาศ -->
              <button
                @click="deleteListing(item._id)"
                class="px-4 py-2 rounded-lg bg-yellow-400 border border-yellow-500 
                       text-black font-semibold shadow hover:bg-yellow-500 
                       transition-all duration-200 flex items-center gap-2 text-sm"
              >
                🗑️ ลบ
              </button>

            </div>
          </div>
        </div>
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useAuthStore } from "~/stores/auth";
import { useRuntimeConfig } from "#app";

const config = useRuntimeConfig();
const auth = useAuthStore();

const listings = ref([]);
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
   LOAD USER LISTINGS
--------------------------- */
const loadMyListings = async () => {
  try {
    const res = await $fetch(`${config.public.apiBase}/listings/my/list`, {
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });

    listings.value = res.listings || [];
  } catch (err) {
    console.error(err);
    error.value = "โหลดประกาศล้มเหลว";
  } finally {
    loading.value = false;
  }
};

/* ---------------------------
   DELETE LISTING
--------------------------- */
const deleteListing = async (id) => {
  if (!confirm("ต้องการลบประกาศนี้ใช่หรือไม่?")) return;

  try {
    const card = document.getElementById(id);
    if (card) {
      card.style.opacity = "0";
      card.style.transform = "scale(0.95)";
    }

    setTimeout(() => {
      listings.value = listings.value.filter((l) => l._id !== id);
    }, 200);

    await $fetch(`listings/${id}`, {
      baseURL: config.public.apiBase,
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });
  } catch (err) {
    console.error(err);
    alert("ลบประกาศล้มเหลว");
  }
};

/* ---------------------------
   MARK AS SOLD
--------------------------- */
const markAsSold = async (id) => {
  if (!confirm("คุณต้องการทำรายการนี้เป็น 'ขายแล้ว' ใช่ไหม?")) return;

  try {
    const res = await $fetch(`listings/${id}/mark-sold`, {
      baseURL: config.public.apiBase,
      method: "PUT",
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });

    // อัปเดตในหน้าทันที
    listings.value = listings.value.map((l) =>
      l._id === id ? { ...l, status: "sold", soldAt: new Date() } : l
    );

    alert("บันทึกว่าสินค้าขายแล้วสำเร็จ!");
  } catch (err) {
    console.error(err);
    alert("อัปเดตสถานะล้มเหลว");
  }
};

/* ---------------------------
   PRICE FORMAT
--------------------------- */
const formatPrice = (p) => Number(p || 0).toLocaleString("th-TH");

onMounted(loadMyListings);
</script>
