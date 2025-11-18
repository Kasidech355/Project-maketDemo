<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">ชำระเงิน</h1>

    <div class="grid md:grid-cols-2 gap-6">

      <!-- SHIPPING FORM -->
      <div class="bg-white p-5 rounded shadow">
        <h2 class="text-xl font-bold mb-4">ข้อมูลการจัดส่ง</h2>

        <div class="space-y-3">
          <input v-model="shipping.fullName" placeholder="ชื่อ-นามสกุล" class="input-field w-full" />
          <input v-model="shipping.phone" placeholder="เบอร์โทร" class="input-field w-full" />
          <textarea v-model="shipping.address" placeholder="ที่อยู่จัดส่ง" class="input-field w-full h-28"></textarea>
        </div>
      </div>

      <!-- ORDER SUMMARY -->
      <div class="bg-white p-5 rounded shadow">
        <h2 class="text-xl font-bold mb-4">สรุปคำสั่งซื้อ</h2>

        <div v-for="item in cart.items" :key="item.id" class="border-b py-3 flex justify-between">
          <div>
            <p class="font-medium">{{ item.name }}</p>
            <p class="text-sm text-gray-500">x{{ item.quantity }}</p>
          </div>

          <p>{{ (item.price * item.quantity).toLocaleString() }} บาท</p>
        </div>

        <div class="text-right text-xl font-bold mt-4">
          รวมทั้งหมด: {{ cart.totalPrice.toLocaleString() }} บาท
        </div>

        <button @click="placeOrder" class="btn-bubble w-full mt-6 py-3">
          ยืนยันคำสั่งซื้อ
        </button>
      </div>

    </div>

  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useCartStore } from '~/stores/cart'
import { useAuthStore } from '~/stores/auth'
import { useRuntimeConfig, navigateTo } from '#app'

const cart = useCartStore()
const auth = useAuthStore()
const config = useRuntimeConfig()   // ⭐ ต้องมี

const shipping = reactive({
  fullName: '',
  phone: '',
  address: ''
})

const placeOrder = async () => {
  if (cart.items.length === 0) {
    return alert('ตะกร้าสินค้าของคุณว่างเปล่า')
  }

  if (!auth.isLoggedIn) {
    return alert('กรุณาเข้าสู่ระบบก่อนสั่งซื้อ')
  }

  const payload = {
    items: cart.items,
    totalPrice: cart.totalPrice,
    shipping
  }

  try {
    // ⭐⭐ ตัวนี้ถูกต้องแน่นอน → จะยิงไป 3001/api/orders
    const result = await $fetch('/orders', {
      baseURL: config.public.apiBase,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.token}`
      },
      body: payload
    })

    alert('สั่งซื้อสำเร็จ 🎉')
    cart.clearCart()
    navigateTo('/orders')

  } catch (err) {
    console.error('ORDER ERROR:', err)
    alert('เกิดข้อผิดพลาด กรุณาลองใหม่')
  }
}
</script>
