import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()

  // ❌ ไม่มี token → กลับหน้าแรก
  if (!authStore.token) {
    return navigateTo('/')
  }

  // 🔄 โหลด user จาก backend พร้อม baseURL
  try {
    await authStore.fetchUser()
  } catch (e) {
    console.error('Admin Auth Error:', e)
  }

  // ❌ ไม่ใช่ admin → กลับหน้าแรก
  if (!authStore.isLoggedIn || authStore.user?.role !== 'admin') {
    return navigateTo('/')
  }
})
