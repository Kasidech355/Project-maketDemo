<template>
  <div class="p-6 max-w-6xl mx-auto">
    <h1 class="text-2xl font-bold mb-4">Admin — Dashboard</h1>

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
        <div class="text-sm text-gray-500">การจองเมื่อ 7 วันที่ผ่านมา</div>
        <div class="text-2xl font-bold">{{ stats.recent7 }}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="bg-white p-4 rounded-xl shadow">
        <h3 class="font-semibold mb-3">Top Services (เรียงตามจำนวนการจอง)</h3>
        <ul>
          <li v-for="s in topServices" :key="s._id" class="py-2 border-b last:border-b-0">
            <div class="flex justify-between">
              <div>{{ s.name }}</div>
              <div class="font-semibold">{{ s.count }}</div>
            </div>
          </li>
        </ul>
      </div>

      <div class="bg-white p-4 rounded-xl shadow">
        <h3 class="font-semibold mb-3">การจองล่าสุด</h3>
        <ul>
          <li v-for="b in recentBookings" :key="b._id" class="py-2 border-b last:border-b-0">
            <div class="text-sm text-gray-600">{{ new Date(b.createdAt).toLocaleString() }}</div>
            <div class="font-medium">{{ b.name }} — {{ b.serviceId?.name || '—' }}</div>
            <div class="text-sm text-gray-700">{{ b.date }} {{ b.time }}</div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';

const services = ref([]);
const bookings = ref([]);
const stats = ref({ totalServices: 0, totalBookings: 0, recent7: 0 });

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}

const load = async () => {
  try {
    const sres = await $fetch('/api/services', getAuthHeaders());
    services.value = sres.services || [];
  } catch (err) {
    services.value = [];
  }

  try {
    const bres = await $fetch('/api/bookings', getAuthHeaders());
    bookings.value = bres.bookings || [];
  } catch (err) {
    bookings.value = [];
  }

  stats.value.totalServices = services.value.length;
  stats.value.totalBookings = bookings.value.length;

  const sevenAgo = new Date();
  sevenAgo.setDate(sevenAgo.getDate() - 7);
  stats.value.recent7 = bookings.value.filter(b => new Date(b.createdAt) >= sevenAgo).length;
};

onMounted(load);

const topServices = computed(() => {
  // count bookings per serviceId
  const map = {};
  bookings.value.forEach(b => {
    const id = b.serviceId?._id || (b.serviceId || 'unknown');
    const name = b.serviceId?.name || (b.serviceName || 'Unknown');
    if (!map[id]) map[id] = { _id: id, name, count: 0 };
    map[id].count++;
  });
  return Object.values(map).sort((a,b) => b.count - a.count);
});

const recentBookings = computed(() => {
  return [...bookings.value].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0,6);
});
</script>

<style scoped>
.bg-white { background: white; }
</style>
