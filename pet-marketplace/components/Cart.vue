<template>
  <div class="p-6 bg-white rounded-lg shadow">

    <!-- ถ้าตะกร้าว่าง -->
    <div v-if="cart.isEmpty" class="text-center py-10 text-gray-500">
      <p class="text-lg mb-4">ยังไม่มีสินค้าในตะกร้า</p>
      <NuxtLink
        to="/supplies"
        class="text-blue-600 hover:underline text-sm"
      >
        🛍️ ไปเลือกซื้อสินค้า
      </NuxtLink>
    </div>

    <!-- ถ้ามีสินค้า -->
    <div v-else>

      <!-- รายการสินค้า -->
      <div
        v-for="item in cart.items"
        :key="item.id"
        class="flex justify-between items-center border-b py-4"
      >
        <!-- ซ้าย: รูป + ชื่อ -->
        <div class="flex items-center gap-4">
          <img
            :src="item.image"
            class="w-16 h-16 rounded object-cover border"
          />

          <div>
            <h2 class="font-semibold text-lg">{{ item.name }}</h2>
            <p class="text-sm text-gray-500">
              {{ formatPrice(item.price) }} บาท
            </p>
          </div>
        </div>

        <!-- ขวา: จำนวน + ลบ -->
        <div class="flex items-center gap-2">
          <input
            type="number"
            min="1"
            :value="item.quantity"
            @change="(e) => updateQty(item.id, e.target.value)"
            class="w-16 border rounded px-2 py-1 text-center"
          />

          <button
            @click="cart.removeItem(item.id)"
            class="text-red-500 hover:underline text-sm"
          >
            ลบ
          </button>
        </div>
      </div>

      <!-- ราคารวม -->
      <div class="text-right mt-6">
        <p class="text-xl font-bold">
          รวมทั้งหมด: {{ formatPrice(cart.totalPrice) }} บาท
        </p>
      </div>

      <!-- ปุ่มด้านล่าง -->
      <div class="text-right mt-6 space-x-2">
        <button
          @click="cart.clearCart"
          class="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
        >
          ล้างตะกร้า
        </button>

        <button
          @click="goCheckout"
          class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          ดำเนินการชำระเงิน
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { useCartStore } from '~/stores/cart'
import { useRouter } from 'vue-router'

const cart = useCartStore()
const router = useRouter()

// ป้องกัน NaN 100%
const formatPrice = (price) =>
  Number(price || 0).toLocaleString('th-TH')

const updateQty = (id, value) => {
  const q = parseInt(value)
  if (q > 0) {
    cart.updateQuantity(id, q)
  }
}

// ไปหน้า checkout จริง (ไม่ใช่เดโม่แล้ว)
const goCheckout = () => {
  if (cart.isEmpty) {
    alert('ไม่มีสินค้าในตะกร้า')
    return
  }

  router.push('/checkout')
}
</script>
