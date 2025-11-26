<template>
  <div class="max-w-md mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">โปรไฟล์ของฉัน</h1>

    <!-- User Information -->
    <div v-if="auth.user" class="bg-white p-5 rounded shadow mb-6">
      <h2 class="text-xl font-bold mb-4">ข้อมูลผู้ใช้</h2>
      <div class="space-y-2">
        <!-- ⭐⭐ หมายเหตุ: คุณอาจต้องปรับ `auth.user.name` และ `auth.user.email` ให้ตรงกับข้อมูลใน store ของคุณ -->
        <p><strong>ชื่อ:</strong> {{ auth.user.name }}</p>
        <p><strong>อีเมล:</strong> {{ auth.user.email }}</p>
      </div>
    </div>

    <!-- Account Management -->
    <div class="bg-white p-5 rounded shadow">
      <h2 class="text-xl font-bold mb-4">จัดการบัญชี</h2>
      <div class="space-y-3">
        <NuxtLink
          to="/account/change-password"
          class="block text-center w-full bg-gray-200 hover:bg-gray-300 px-4 py-3 rounded-lg transition-colors"
        >
          เปลี่ยนรหัสผ่าน
        </NuxtLink>

        <button
          @click="handleLogout"
          class="btn-danger w-full py-3"
        >
          ออกจากระบบ
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '~/stores/auth'
import { navigateTo } from '#app'

const auth = useAuthStore()

// หากผู้ใช้ยังไม่ล็อกอิน ให้ redirect ไปหน้าแรก
if (!auth.isLoggedIn) {
  navigateTo('/')
}

const handleLogout = () => {
  // ⭐⭐ สมมติว่าใน store ของคุณมีฟังก์ชัน logout() สำหรับล้างข้อมูลผู้ใช้
  auth.logout()
  alert('ออกจากระบบสำเร็จแล้ว')
  navigateTo('/')
}
</script>
