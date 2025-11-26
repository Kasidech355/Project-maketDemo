<template>
  <div class="max-w-md mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">เปลี่ยนรหัสผ่าน</h1>

    <div class="bg-white p-6 rounded-xl shadow-md border border-gray-200">
      <form @submit.prevent="handleChangePassword" class="space-y-5">

        <!-- รหัสผ่านปัจจุบัน -->
        <div>
          <label class="block mb-1 font-medium">รหัสผ่านปัจจุบัน</label>
          <input
            v-model="passwords.currentPassword"
            type="password"
            class="input-field w-full"
            placeholder="••••••"
            required
          />
        </div>

        <!-- รหัสผ่านใหม่ -->
        <div>
          <label class="block mb-1 font-medium">รหัสผ่านใหม่</label>
          <input
            v-model="passwords.newPassword"
            type="password"
            class="input-field w-full"
            placeholder="••••••"
            required
          />
        </div>

        <!-- ยืนยันรหัสผ่านใหม่ -->
        <div>
          <label class="block mb-1 font-medium">ยืนยันรหัสผ่านใหม่</label>
          <input
            v-model="passwords.confirmNewPassword"
            type="password"
            class="input-field w-full"
            placeholder="••••••"
            required
          />
        </div>

        <!-- ปุ่มกด -->
        <button
          type="submit"
          :disabled="loading"
          class="btn-bubble w-full py-3 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading">กำลังเปลี่ยนรหัสผ่าน...</span>
          <span v-else>ยืนยันการเปลี่ยนรหัสผ่าน</span>
        </button>

      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useRuntimeConfig, navigateTo } from '#app'

const auth = useAuthStore()
const config = useRuntimeConfig()
const loading = ref(false)

const passwords = reactive({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
})

const handleChangePassword = async () => {
  if (!auth.isLoggedIn) {
    return alert('กรุณาเข้าสู่ระบบก่อน')
  }

  if (passwords.newPassword.length < 6) {
    return alert('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
  }

  if (passwords.newPassword !== passwords.confirmNewPassword) {
    return alert('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน')
  }

  try {
    loading.value = true

    const res = await $fetch(config.public.apiBase + '/auth/change-password', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.token}`
      },
      body: {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      }
    })

    alert('เปลี่ยนรหัสผ่านสำเร็จแล้ว 🎉 กรุณาเข้าสู่ระบบใหม่อีกครั้ง')
    auth.logout()
    navigateTo('/login')

  } catch (err) {
    console.error('CHANGE PASSWORD ERROR:', err)

    alert(
      err?.data?.message ||
      err?.message ||
      'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน กรุณาลองใหม่'
    )
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.input-field {
  @apply border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none;
}
</style>
