<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div class="bg-brand-light rounded-lg p-6 w-full max-w-md mx-4">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold">
          {{ isLogin ? 'เข้าสู่ระบบ' : 'ลงทะเบียน' }}
        </h2>
        <button @click="$emit('close')" class="text-brand-dark-500 hover:text-brand-dark-700">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <form @submit.prevent="submitForm">
        <!-- Register fields -->
        <div v-if="!isLogin" class="mb-4">
          <label class="block text-sm font-medium text-brand-dark-700 mb-1">ชื่อ-นามสกุล</label>
          <input 
            v-model="form.name" 
            type="text" 
            required 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="กรอกชื่อ-นามสกุล"
          >
        </div>

        <div v-if="!isLogin" class="mb-4">
          <label class="block text-sm font-medium text-brand-dark-700 mb-1">เบอร์โทร</label>
          <input 
            v-model="form.phone" 
            type="tel" 
            required 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="กรอกเบอร์โทร"
          >
        </div>

        <!-- Email field -->
        <div class="mb-4">
          <label class="block text-sm font-medium text-brand-dark-700 mb-1">อีเมล</label>
          <input 
            v-model="form.email" 
            type="email" 
            required 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="กรอกอีเมล"
          >
        </div>

        <!-- Password field -->
        <div class="mb-4">
          <label class="block text-sm font-medium text-brand-dark-700 mb-1">รหัสผ่าน</label>
          <input 
            v-model="form.password" 
            type="password" 
            required 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="กรอกรหัสผ่าน"
          >
        </div>

        <!-- Confirm Password for registration -->
        <div v-if="!isLogin" class="mb-4">
          <label class="block text-sm font-medium text-brand-dark-700 mb-1">ยืนยันรหัสผ่าน</label>
          <input 
            v-model="form.confirmPassword" 
            type="password" 
            required 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="ยืนยันรหัสผ่าน"
          >
        </div>

        <!-- Error message -->
        <div v-if="error" class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {{ error }}
        </div>

        <!-- Submit button -->
        <button 
          type="submit" 
          :disabled="loading"
          class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          <span v-if="loading">กำลังดำเนินการ...</span>
          <span v-else>{{ isLogin ? 'เข้าสู่ระบบ' : 'ลงทะเบียน' }}</span>
        </button>

        <!-- Toggle between login/register -->
        <div class="mt-4 text-center">
          <button 
            type="button" 
            @click="toggleMode"
            class="text-brand-600 hover:text-brand-800 text-sm"
          >
            {{ isLogin ? 'ยังไม่มีบัญชี? ลงทะเบียน' : 'มีบัญชีแล้ว? เข้าสู่ระบบ' }}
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
  show: {
    type: Boolean,
    default: false
  }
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
  form.value = {
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  }
}

const submitForm = async () => {
  loading.value = true
  error.value = ''

  try {
    if (isLogin.value) {
      // Login
      await authStore.login({
        email: form.value.email,
        password: form.value.password
      })
    } else {
      // Register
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
    
    // Success - close modal
    emit('close')
    resetForm()
    
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Reset form when modal is closed
watch(() => props.show, (newValue) => {
  if (!newValue) {
    resetForm()
    error.value = ''
  }
})
</script> 