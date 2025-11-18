<template>
  <div class="p-6 max-w-6xl mx-auto">
    <h1 class="text-2xl font-bold mb-4">Admin — Dashboard</h1>

    <!-- Top Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white p-4 rounded-xl shadow">
        <div class="text-sm text-gray-500">บริการทั้งหมด</div>
        <div class="text-2xl font-bold">{{ stats.totalServices }}</div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow">
        <div class="text-sm text-gray-500">การจองทั้งหมด</div>
        <div class="text-2xl font-bold">{{ stats.totalBookings }}</div>
      </div>
      <div class="bg-white p-4 rounded-xl shadow">
        <div class="text-sm text-gray-500">การจองภายใน 7 วัน</div>
        <div class="text-2xl font-bold">{{ stats.bookingsLast7Days }}</div>
      </div>
    </div>

    <!-- Top & Latest -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

      <!-- Top Services -->
      <div class="bg-white p-4 rounded-xl shadow">
        <h3 class="font-semibold mb-3">Top Services</h3>
        <ul>
          <li v-for="s in stats.topServices" :key="s._id" class="py-2 border-b last:border-b-0">
            <div class="flex justify-between">
              <div>{{ s._id?.name || 'ไม่ระบุ' }}</div>
              <div class="font-semibold">{{ s.count }}</div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Latest Bookings -->
      <div class="bg-white p-4 rounded-xl shadow">
        <h3 class="font-semibold mb-3">การจองล่าสุด</h3>
        <ul>
          <li v-for="b in stats.latestBookings" :key="b._id" class="py-2 border-b last:border-b-0">
            <div class="text-sm text-gray-600">{{ formatDate(b.createdAt) }}</div>
            <div class="text-sm text-gray-700">{{ b.date }} {{ b.time }}</div>
            <div class="font-medium">
              {{ b.user_id?.name || 'ไม่ระบุ' }} — {{ b.service_id?.name || 'ไม่ระบุ' }}
            </div>
          </li>
        </ul>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig } from "#app";

const stats = ref({
  totalServices: 0,
  totalBookings: 0,
  bookingsLast7Days: 0,
  topServices: [],
  latestBookings: []
});

const config = useRuntimeConfig();

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

const loadStats = async () => {
  try {
    // ⭐ แก้ path ให้ถูกต้อง: ต้องมี /api/admin/...
    const res = await $fetch(config.public.apiBase + "/api/admin/stats-advanced", {
      ...authHeaders(),
    });

    stats.value = res;
  } catch (err) {
    console.error("Failed to load stats:", err);
  }
};

onMounted(loadStats);

const formatDate = (d) => new Date(d).toLocaleString("th-TH");
</script>

<style scoped>
.bg-white { background: white; }
</style>
