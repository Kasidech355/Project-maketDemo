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
        class="bg-white shadow p-4 rounded mb-4"
      >
        <div class="flex justify-between">
          <p class="font-bold">Order ID: {{ order._id }}</p>

          <p class="text-gray-500 text-sm">
            {{ new Date(order.createdAt).toLocaleString() }}
          </p>
        </div>

        <p class="mt-2 font-medium">
          👤 ลูกค้า: {{ order.userId?.name || 'ไม่พบชื่อผู้ใช้' }}
        </p>

        <div class="mt-3">
          <p class="font-semibold">สินค้า:</p>
          <ul class="ml-4">
            <li v-for="item in order.items" :key="item.id">
              - {{ item.name }} x {{ item.quantity }}
              ({{ item.price.toLocaleString() }} บาท)
            </li>
          </ul>
        </div>

        <p class="mt-3 font-bold text-gray-900">
          💰 รวมทั้งหมด: {{ order.totalPrice.toLocaleString() }} บาท
        </p>

        <div class="mt-3">
          <p class="font-semibold">ที่อยู่จัดส่ง:</p>
          <p>{{ order.shipping.fullName }}</p>
          <p>{{ order.shipping.phone }}</p>
          <p>{{ order.shipping.address }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()

const orders = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await $fetch('http://localhost:3001/api/admin/orders', {
      headers: {
        Authorization: `Bearer ${auth.token}`
      }
    })

    orders.value = res.orders || []
  } catch (err) {
    console.error("Admin orders fetch error:", err)
  }

  loading.value = false
})
</script>


