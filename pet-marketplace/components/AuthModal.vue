<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
    <div class="bg-[#FFF5D7] rounded-2xl p-6 w-full max-w-md shadow-xl border border-yellow-300">

      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          {{ isLogin ? 'เข้าสู่ระบบ' : 'ลงทะเบียน' }}
        </h2>
        <button @click="$emit('close')" class="text-yellow-600 hover:text-yellow-800">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Form -->
      <form @submit.prevent="submitForm" class="space-y-4">

        <div v-if="!isLogin">
          <label class="font-semibold text-gray-700">ชื่อ-นามสกุล</label>
          <input 
            v-model="form.name"
            type="text"
            required
            class="input-box"
            placeholder="กรอกชื่อ"
          />
        </div>

        <div v-if="!isLogin">
          <label class="font-semibold text-gray-700">เบอร์โทร</label>
          <input 
            v-model="form.phone"
            type="tel"
            required
            class="input-box"
            placeholder="กรอกเบอร์โทร"
          />
        </div>

        <div>
          <label class="font-semibold text-gray-700">อีเมล</label>
          <input 
            v-model="form.email"
            type="email"
            required
            class="input-box"
            placeholder="กรอกอีเมล"
          />
        </div>

        <div>
          <label class="font-semibold text-gray-700">รหัสผ่าน</label>
          <input 
            v-model="form.password"
            type="password"
            required
            class="input-box"
            placeholder="กรอกรหัสผ่าน"
          />
        </div>

        <div v-if="!isLogin">
          <label class="font-semibold text-gray-700">ยืนยันรหัสผ่าน</label>
          <input 
            v-model="form.confirmPassword"
            type="password"
            required
            class="input-box"
            placeholder="ยืนยันรหัสผ่าน"
          />
        </div>

        <!-- Error -->
        <div v-if="error" class="bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded-lg text-sm">
          {{ error }}
        </div>

        <!-- Submit -->
        <button
          type="submit"
          class="w-full py-3 font-bold rounded-xl text-gray-900
                 bg-gradient-to-r from-yellow-400 to-yellow-500
                 hover:from-yellow-500 hover:to-yellow-600 shadow-md
                 transition duration-300"
        >
          {{ isLogin ? 'เข้าสู่ระบบ' : 'ลงทะเบียน' }}
        </button>

        <!-- Switch mode -->
        <div class="text-center mt-3">
          <button 
            type="button"
            @click="toggleMode"
            class="text-sm font-medium text-gray-700 
            bg-yellow-100/60 px-4 py-1 rounded-lg
            hover:bg-yellow-200 hover:text-gray-900
            transition shadow-sm"
        >
          {{ isLogin ? 'ยังไม่มีบัญชี? ลงทะเบียน' : 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ' }}
        </button>
        </div>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

const emit = defineEmits(['close'])
const props = defineProps({
  show: Boolean
})

const authStore = useAuthStore()
const isLogin = ref(true)
const loading = ref(false)
const error = ref('')

const form = ref({
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

const toggleMode = () => {
  isLogin.value = !isLogin.value
  error.value = ''
  resetForm()
}

const resetForm = () => {
  form.value = { name: '', email: '', phone: '', password: '', confirmPassword: '' }
}

const submitForm = async () => {
  loading.value = true
  error.value = ''

  try {
    if (isLogin.value) {
      await authStore.login({ email: form.value.email, password: form.value.password })
    } else {
      if (form.value.password !== form.value.confirmPassword) {
        throw new Error('รหัสผ่านไม่ตรงกัน')
      }
      await authStore.register({
        name: form.value.name,
        email: form.value.email,
        phone: form.value.phone,
        password: form.value.password
      })
    }

    emit('close')
    resetForm()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

watch(() => props.show, (v) => {
  if (!v) resetForm()
})
</script>

<style scoped>
.input-box {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm 
         focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white;
}
</style>
