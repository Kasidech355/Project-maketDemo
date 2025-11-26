<template>
  <div class="max-w-6xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">📦 คำสั่งซื้อทั้งหมด</h1>

    <div v-if="loading">กำลังโหลด...</div>

    <div v-else-if="orders.length === 0">
      <p class="text-gray-500">ยังไม่มีคำสั่งซื้อ</p>
    </div>

    <div v-else>
      <div
        v-for="order in orders"
        :key="order._id"
        class="bg-white shadow p-4 rounded mb-6"
      >
        <!-- Header -->
        <div class="flex justify-between items-center mb-2">
          <p class="font-bold">Order ID: {{ order._id }}</p>

          <button
            @click="deleteOrder(order._id)"
            class="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded"
          >
            ลบออเดอร์
          </button>
        </div>

        <p class="text-gray-500 text-sm mb-3">
          {{ new Date(order.createdAt).toLocaleString() }}
        </p>

        <!-- User -->
        <p class="font-medium">
          👤 ลูกค้า: {{ order.userId?.name || "ไม่พบชื่อผู้ใช้" }}
        </p>

        <!-- Items -->
        <div class="mt-3">
          <p class="font-semibold">สินค้า:</p>
          <ul class="ml-4">
            <li v-for="item in order.items" :key="item.id">
              - {{ item.name }} x {{ item.quantity }}
              ({{ item.price.toLocaleString() }} บาท)
            </li>
          </ul>
        </div>

        <!-- Total -->
        <p class="mt-3 font-bold text-gray-900 text-lg">
          💰 รวมทั้งหมด: {{ order.totalPrice.toLocaleString() }} บาท
        </p>

        <!-- Shipping -->
        <div class="mt-3">
          <p class="font-semibold">ที่อยู่จัดส่ง:</p>
          <p>{{ order.shipping.fullName }}</p>
          <p>{{ order.shipping.phone }}</p>
          <p>{{ order.shipping.address }}</p>
        </div>

        <!-- Tracking Number -->
        <div class="mt-4">
          <label class="font-semibold">เลขพัสดุ (Tracking):</label>
          <input
            v-model="order.trackingNumber"
            type="text"
            class="border px-3 py-2 rounded w-full mt-1"
            placeholder="TH1234567890"
          />
        </div>

        <!-- Shipping Provider -->
        <div class="mt-4">
          <label class="font-semibold">บริษัทขนส่ง:</label>
          <select
            v-model="order.shippingProvider"
            class="border px-3 py-2 rounded w-full mt-1"
          >
            <option value="flash">Flash Express</option>
            <option value="kerry">Kerry Express</option>
            <option value="jnt">J&T Express</option>
            <option value="thailandpost">ไปรษณีย์ไทย</option>
            <option value="best">Best Express</option>
          </select>
        </div>

        <!-- Status -->
        <div class="mt-4 flex items-center gap-3">
          <label class="font-semibold">สถานะ:</label>

          <select v-model="order.status" class="border px-3 py-2 rounded">
            <option value="pending">รอชำระเงิน</option>
            <option value="paid">ชำระเงินแล้ว</option>
            <option value="processing">กำลังเตรียมสินค้า</option>
            <option value="shipped">ส่งสินค้าแล้ว</option>
            <option value="delivered">ถึงลูกค้าแล้ว</option>
            <option value="completed">เสร็จสิ้น</option>
            <option value="cancelled">ยกเลิก</option>
          </select>

          <button
            @click="updateStatus(order)"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            อัปเดต
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig } from "#app";
import { useAuthStore } from "~/stores/auth";

const auth = useAuthStore();
const config = useRuntimeConfig();
const api = config.public.apiBase;

const orders = ref([]);
const loading = ref(true);

/* โหลดคำสั่งซื้อทั้งหมด */
const loadOrders = async () => {
  loading.value = true;
  try {
    const res = await $fetch("/admin/orders", {
      baseURL: api,
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });

    orders.value = res.orders || [];
  } catch (err) {
    console.error("Admin orders fetch error:", err);
  }
  loading.value = false;
};

/* อัปเดตสถานะ + Tracking */
const updateStatus = async (order) => {
  try {
    await $fetch(`/orders/${order._id}/status`, {
      baseURL: api,
      method: "PUT",
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
      body: {
        status: order.status,
        trackingNumber: order.trackingNumber || "",
        shippingProvider: order.shippingProvider || "",
      },
    });

    alert("อัปเดตสถานะสำเร็จ");
  } catch (err) {
    console.error("Update order status error:", err);
    alert("อัปเดตสถานะไม่สำเร็จ");
  }
};

/* ลบคำสั่งซื้อ */
const deleteOrder = async (id) => {
  if (!confirm("ต้องการลบออเดอร์นี้จริงหรือไม่?")) return;

  try {
    await $fetch(`/admin/orders/${id}`, {
      baseURL: api,
      method: "DELETE",
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    orders.value = orders.value.filter((o) => o._id !== id);
    alert("ลบออเดอร์สำเร็จ");
  } catch (err) {
    console.error("Delete order error:", err);
    alert("ลบออเดอร์ล้มเหลว");
  }
};

onMounted(loadOrders);
</script>
