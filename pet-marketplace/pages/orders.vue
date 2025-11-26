<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">📦 คำสั่งซื้อของฉัน</h1>

    <!-- Loading -->
    <div v-if="loading" class="text-gray-500 py-10 text-center">
      กำลังโหลดข้อมูล...
    </div>

    <!-- Empty -->
    <div v-else-if="orders.length === 0" class="text-gray-500 text-center py-10">
      ยังไม่มีคำสั่งซื้อ
    </div>

    <!-- Orders List -->
    <div v-else class="space-y-6">
      <div
        v-for="order in orders"
        :key="order._id"
        class="bg-white p-5 rounded-xl shadow border hover:shadow-lg transition"
      >
        <div class="flex justify-between items-start mb-4">
          <div>
            <h2 class="text-xl font-bold">
              คำสั่งซื้อ #{{ order._id.slice(-6) }}
            </h2>
            <p class="text-gray-500 text-sm">
              {{ formatDate(order.createdAt) }}
            </p>
          </div>

          <!-- Badge สถานะ -->
          <span
            :class="statusClass(order.status)"
            class="px-3 py-1 rounded-full text-sm font-medium"
          >
            {{ displayStatus(order.status) }}
          </span>
        </div>

        <!-- Items -->
        <div class="border-t pt-3 space-y-3">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="flex justify-between items-center"
          >
            <p>{{ item.name }} (x{{ item.quantity }})</p>
            <p>{{ (item.price * item.quantity).toLocaleString() }} บาท</p>
          </div>
        </div>

        <!-- Total -->
        <div class="text-right font-bold text-lg mt-3">
          รวม: {{ order.totalPrice.toLocaleString() }} บาท
        </div>

        <!-- Shipping -->
        <div class="mt-4 text-gray-600 text-sm border-t pt-3">
          <p><b>ชื่อผู้รับ:</b> {{ order.shipping.fullName }}</p>
          <p><b>เบอร์โทร:</b> {{ order.shipping.phone }}</p>
          <p><b>ที่อยู่:</b> {{ order.shipping.address }}</p>
        </div>

        <!-- ⭐ Tracking Section -->
        <div class="mt-5 bg-gray-50 p-4 rounded-lg border">
          <p class="font-semibold text-gray-700 mb-2">🚚 การจัดส่ง</p>

          <!-- ถ้ายังไม่มี tracking -->
          <div v-if="!order.trackingNumber">
            <p class="text-gray-500 text-sm">ยังไม่มีเลขพัสดุ</p>
          </div>

          <!-- มี tracking -->
          <div v-else>
            <p><b>บริษัทขนส่ง:</b> {{ providerName(order.shippingProvider) }}</p>
            <p class="mt-1"><b>เลขพัสดุ:</b> {{ order.trackingNumber }}</p>

            <!-- Copy Button -->
            <button
              @click="copy(order.trackingNumber)"
              class="mt-2 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
            >
              คัดลอกเลขพัสดุ
            </button>

            <!-- Track Button -->
            <button
              @click="openTracking(order)"
              class="mt-2 ml-2 px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
            >
              ติดตามพัสดุ
            </button>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig, navigateTo } from "#app";
import { useAuthStore } from "~/stores/auth";

const config = useRuntimeConfig();
const auth = useAuthStore();

const orders = ref([]);
const loading = ref(true);

/* โหลดข้อมูลคำสั่งซื้อ */
onMounted(async () => {
  if (!auth.isLoggedIn) return navigateTo("/");

  try {
    orders.value = await $fetch(`${config.public.apiBase}/orders/my`, {
      headers: { Authorization: `Bearer ${auth.token}` }
    });
  } catch (err) {
    console.error("FETCH ORDER ERROR:", err);
  }

  loading.value = false;
});

/* ---------------------------
   ชื่อสถานะ (ภาษาไทย)
--------------------------- */
const displayStatus = (s) => {
  const map = {
    pending: "รอชำระเงิน",
    paid: "ชำระเงินแล้ว",
    processing: "กำลังเตรียมสินค้า",
    shipped: "ส่งสินค้าแล้ว",
    delivered: "ถึงลูกค้าแล้ว",
    completed: "สำเร็จ",
    cancelled: "ยกเลิก",
  };
  return map[s] || s;
};

/* ---------------------------
   สีของ Badge สถานะ
--------------------------- */
const statusClass = (s) => {
  switch (s) {
    case "pending": return "bg-yellow-100 text-yellow-800";
    case "paid": return "bg-blue-100 text-blue-800";
    case "processing": return "bg-indigo-100 text-indigo-800";
    case "shipped": return "bg-orange-100 text-orange-800";
    case "delivered": return "bg-green-100 text-green-800";
    case "completed": return "bg-green-200 text-green-900";
    case "cancelled": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

/* ---------------------------
   บริษัทขนส่ง
--------------------------- */
const providerName = (code) => {
  return {
    flash: "Flash Express",
    kerry: "Kerry Express",
    jnt: "J&T Express",
    thailandpost: "ไปรษณีย์ไทย",
    best: "Best Express",
  }[code] || "ไม่ระบุ";
};

/* คัดลอกเลขพัสดุ */
const copy = (text) => {
  navigator.clipboard.writeText(text);
  alert("คัดลอกแล้ว");
};

/* เปิดเว็บติดตามพัสดุ */
const openTracking = (order) => {
  const urlMap = {
    flash: "https://www.flashexpress.co.th/tracking",
    kerry: "https://th.kerryexpress.com/th/track/",
    jnt: "https://www.jtexpress.co.th/",
    thailandpost: "https://track.thailandpost.co.th/",
    best: "https://www.best-inc.co.th/track",
  };

  const url = urlMap[order.shippingProvider] || null;
  if (!url) return alert("ไม่พบลิงก์ติดตาม");

  window.open(url, "_blank");
};

/* ฟอร์แมตวันที่ */
const formatDate = (d) => new Date(d).toLocaleString("th-TH");
</script>
