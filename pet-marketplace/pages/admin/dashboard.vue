<template>
  <div class="p-6 max-w-7xl mx-auto">
    <h1 class="text-3xl font-bold mb-8">📊 Admin Dashboard</h1>

    <!-- STAT CARDS -->
    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-10">

      <div class="stat-card">
        <div class="stat-label">บริการทั้งหมด</div>
        <div class="stat-value">{{ stats.totalServices }}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">การจองทั้งหมด</div>
        <div class="stat-value">{{ stats.totalBookings }}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">การจองใน 7 วัน</div>
        <div class="stat-value">{{ stats.bookingsLast7Days }}</div>
      </div>

      <!-- ⭐ รายการขายแล้ว -->
      <div class="stat-card">
        <div class="stat-label">รายการที่ขายแล้ว</div>
        <div class="stat-value text-blue-600">{{ stats.totalSales }}</div>
      </div>

      <!-- ⭐ รายได้ทั้งหมด -->
      <div class="stat-card">
        <div class="stat-label">รายได้รวม</div>
        <div class="stat-value text-green-600">
          {{ stats.totalRevenue.toLocaleString('th-TH') }} บาท
        </div>
      </div>

    </div>

    <!-- CHARTS -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">

      <!-- Top Services Chart -->
      <div class="bg-white p-6 rounded-xl shadow">
        <h3 class="font-semibold mb-4 text-lg">🔥 บริการยอดนิยม (Top Services)</h3>
        <canvas id="topServicesChart"></canvas>
      </div>

      <!-- Bookings Last 7 Days Chart -->
      <div class="bg-white p-6 rounded-xl shadow">
        <h3 class="font-semibold mb-4 text-lg">📅 การจองย้อนหลัง 7 วัน</h3>
        <canvas id="bookingsChart"></canvas>
      </div>

    </div>

    <!-- Sales Revenue Last 7 Days -->
    <div class="bg-white p-6 rounded-xl shadow mb-10">
      <h3 class="font-semibold mb-4 text-lg">💰 รายได้ย้อนหลัง 7 วัน</h3>
      <canvas id="revenueChart"></canvas>
    </div>

    <!-- Latest Sales -->
    <div class="bg-white p-6 rounded-xl shadow mb-10">
      <h3 class="font-semibold mb-4 text-lg">🛒 รายการขายล่าสุด</h3>

      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b bg-gray-100 text-sm">
            <th class="p-3">สินค้า</th>
            <th class="p-3">ราคา</th>
            <th class="p-3">ผู้ขาย</th>
            <th class="p-3">วันที่ขาย</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="s in stats.lastSales"
            :key="s._id"
            class="border-b hover:bg-gray-50"
          >
            <td class="p-3">{{ s.title }}</td>
            <td class="p-3">{{ s.price.toLocaleString('th-TH') }} บาท</td>
            <td class="p-3">{{ s.user_id?.name || "-" }}</td>
            <td class="p-3">{{ formatDate(s.soldAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ⭐ NEW: ORDERS LIST -->
    <div class="bg-white p-6 rounded-xl shadow mb-10">
      <h3 class="font-semibold mb-4 text-lg">📦 รายการสั่งซื้อทั้งหมด</h3>

      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b bg-gray-100 text-sm">
            <th class="p-3">วันที่สั่ง</th>
            <th class="p-3">ผู้สั่ง</th>
            <th class="p-3">อีเมล</th>
            <th class="p-3">ยอดรวม</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="o in orders"
            :key="o._id"
            class="border-b hover:bg-gray-50"
          >
            <td class="p-3">{{ formatDate(o.createdAt) }}</td>
            <td class="p-3">{{ o.userId?.name || '-' }}</td>
            <td class="p-3">{{ o.userId?.email || '-' }}</td>
            <td class="p-3">{{ formatPrice(o.totalPrice) }} บาท</td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig } from "#app";
import Chart from "chart.js/auto";

const stats = ref({
  totalServices: 0,
  totalBookings: 0,
  bookingsLast7Days: 0,
  topServices: [],
  latestBookings: [],

  totalSales: 0,
  totalRevenue: 0,
  lastSales: [],
  revenue7Days: []
});

const orders = ref([]);

const config = useRuntimeConfig();

const loadStats = async () => {
  try {
    const token = localStorage.getItem("auth_token");

    const basic = await $fetch("/admin/stats-advanced", {
      baseURL: config.public.apiBase,
      headers: { Authorization: `Bearer ${token}` }
    });

    const sales = await $fetch("/admin/sales-stats", {
      baseURL: config.public.apiBase,
      headers: { Authorization: `Bearer ${token}` }
    });

    stats.value = { ...basic, ...sales };

    createTopServicesChart();
    createBookingsChart();
    createRevenueChart();

  } catch (err) {
    console.error("Failed to load stats:", err);
  }
};

const loadOrders = async () => {
  try {
    const token = localStorage.getItem("auth_token");

    const res = await $fetch("/admin/orders", {
      baseURL: config.public.apiBase,
      headers: { Authorization: `Bearer ${token}` }
    });

    orders.value = res.orders || [];
  } catch (err) {
    console.error("Failed to load orders:", err);
  }
};

/* ---------------------------
   CHART - TOP SERVICES
--------------------------- */
const createTopServicesChart = () => {
  const ctx = document.getElementById("topServicesChart");
  if (!ctx) return;

  const labels = stats.value.topServices.map((s) => s._id?.name || "-");
  const data = stats.value.topServices.map((s) => s.count);

  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: "จำนวนการจอง", data }]
    }
  });
};

/* ---------------------------
   CHART - BOOKINGS LAST 7 DAYS
--------------------------- */
const createBookingsChart = () => {
  const ctx = document.getElementById("bookingsChart");
  if (!ctx) return;

  const labels = stats.value.bookings7Days?.map((d) => d.date) || [];
  const data = stats.value.bookings7Days?.map((d) => d.count) || [];

  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "จำนวนการจองต่อวัน", data, tension: 0.4 }
      ]
    }
  });
};

/* ---------------------------
   CHART - REVENUE LAST 7 DAYS
--------------------------- */
const createRevenueChart = () => {
  const ctx = document.getElementById("revenueChart");
  if (!ctx) return;

  const labels = stats.value.revenue7Days.map((r) => r._id);
  const data = stats.value.revenue7Days.map((r) => r.total);

  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{ label: "รายได้ (บาท)", data, tension: 0.4 }]
    }
  });
};

onMounted(() => {
  loadStats();
  loadOrders();
});

const formatDate = (d) => new Date(d).toLocaleString("th-TH");
const formatPrice = (p) => Number(p || 0).toLocaleString("th-TH");
</script>

<style scoped>
.stat-card {
  @apply bg-white p-5 rounded-xl shadow hover:shadow-lg transition duration-200;
}
.stat-label {
  @apply text-sm text-gray-500;
}
.stat-value {
  @apply text-3xl font-bold mt-2;
}
</style>
