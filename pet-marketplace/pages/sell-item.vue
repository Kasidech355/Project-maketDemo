<template>
  <div class="min-h-screen bg-brand-light">
    <div class="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div class="bg-white rounded-3xl shadow-lg card-bubble">
        <!-- Header -->
        <div class="border-b border-gray-200 px-6 py-4">
          <h1 class="text-2xl font-bold text-gray-900">ลงขายสินค้า</h1>
          <p class="text-sm text-gray-600 mt-2">กรอกข้อมูลสินค้าที่คุณต้องการขาย</p>
        </div>
        
        <!-- Form -->
        <form @submit.prevent="submitForm" class="p-6 space-y-6">
          <!-- Title -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              ชื่อสินค้า <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.title"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="เช่น บ้านสุนัขไม้ไผ่ ใช้แค่ 3 เดือน"
            >
          </div>
          
          <!-- Category -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              หมวดหมู่ <span class="text-red-500">*</span>
            </label>
            <select
                v-model.number="form.category_id"
  required
  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
>
  <option disabled value="">เลือกหมวดหมู่</option>
  <option v-for="c in categoriesWithIcon" :key="c.id" :value="Number(c.id)">
    {{ c.display }}
  </option>
            </select>
          </div>
          
          <!-- Price -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              ราคา (บาท) <span class="text-red-500">*</span>
            </label>
            <input
              v-model.number="form.price"
              type="number"
              min="0"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            >
          </div>
          
          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              รายละเอียด <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="form.description"
              required
              rows="4"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="บอกรายละเอียดสินค้า สภาพการใช้งาน เหตุผลที่ขาย..."
            ></textarea>
          </div>
          
          <!-- Location -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              พื้นที่ <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.location"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="เช่น กรุงเทพฯ, เชียงใหม่, ขอนแก่น"
            >
          </div>
          
          <!-- Image Upload -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              รูปภาพสินค้า <span class="text-red-500">*</span>
            </label>
            <div class="mt-2">
              <input
                ref="fileInput"
                type="file"
                multiple
                accept="image/*"
                @change="handleFileUpload"
                class="hidden"
              >
              <button
                type="button"
                @click="$refs.fileInput.click()"
                class="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors"
              >
                <div class="text-gray-500">
                  <svg class="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p class="text-sm">คลิกเพื่อเลือกรูปภาพ</p>
                  <p class="text-xs text-gray-400">สูงสุด 4 รูป ขนาดไม่เกิน 5MB ต่อรูป</p>
                </div>
              </button>
              
              <!-- Preview Images -->
              <div v-if="imageFiles.length > 0" class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div v-for="(file, index) in imageFiles" :key="index" class="relative">
                  <img :src="file.preview" :alt="`Preview ${index + 1}`" class="w-full h-24 object-cover rounded-lg">
                  <button
                    type="button"
                    @click="removeImage(index)"
                    class="absolute -top-2 -right-2 bg-red-500 text-brand-dark rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Contact Information -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              ข้อมูลติดต่อ <span class="text-red-500">*</span>
            </label>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs text-gray-500 mb-1">ชื่อ-นามสกุล</label>
                <input
                  v-model="form.contact_name"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ชื่อผู้ขาย"
                >
              </div>
              <div>
                <label class="block text-xs text-gray-500 mb-1">เบอร์โทร</label>
                <input
                  v-model="form.contact_phone"
                  type="tel"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="08x-xxx-xxxx"
                >
              </div>
            </div>
          </div>
          
          <!-- Terms -->
          <div>
            <label class="flex items-center">
              <input
                v-model="form.accept_terms"
                type="checkbox"
                required
                class="rounded border-gray-300 text-brand-dark focus:ring-blue-500"
              >
              <span class="ml-2 text-sm text-gray-600">
                ฉันยอมรับ<a href="#" class="text-brand-dark hover:underline">เงื่อนไขการใช้งาน</a>และรับรองว่าข้อมูลที่กรอกถูกต้อง
              </span>
            </label>
          </div>
          
          <!-- Error Message -->
          <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {{ error }}
          </div>
          
          <!-- Submit Buttons -->
          <div class="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              @click="saveDraft"
              :disabled="loading"
              class="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50"
            >
              บันทึกแบบร่าง
            </button>
            <button
              type="submit"
              :disabled="loading || !form.accept_terms"
              class="flex-1 bg-brand text-brand-dark py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ loading ? 'กำลังลงประกาศ...' : 'ลงประกาศ' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full">
        <div class="text-center">
          <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">ลงประกาศสำเร็จ!</h3>
          <p class="text-sm text-gray-600 mb-6">ประกาศของคุณได้รับการเผยแพร่แล้ว</p>
          <div class="flex gap-3">
            <button
              @click="goToMyListings"
              class="flex-1 bg-brand text-brand-dark py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              ดูประกาศของฉัน
            </button>
            <button
              @click="createAnother"
              class="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
            >
              สร้างประกาศใหม่
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useListingsStore } from '~/stores/listings'
import { useAuthStore } from '~/stores/auth'

const listingsStore = useListingsStore()
const authStore = useAuthStore()

// Check if user is logged in
onMounted(() => {
  if (!authStore.isLoggedIn) navigateTo('/second-hand')
})

// Form data
const form = ref({
  title: '',
  category_id: '',
  price: 0,
  description: '',
  location: '',
  contact_name: authStore.user?.name || '',
  contact_phone: authStore.user?.phone || '',
  accept_terms: false
})

// State
const loading = ref(false)
const error = ref('')
const showSuccessModal = ref(false)
const imageFiles = ref([])

// Categories
const categories = computed(() => listingsStore.categories)

// ✅ มี icon + name สำหรับ dropdown
const categoriesWithIcon = computed(() => {
  return categories.value.map(c => ({
    id: c.id,
    display: `${c.icon ? c.icon + ' ' : ''}${c.name}`
  }))
})

// 📸 Upload Images
const handleFileUpload = (event) => {
  const files = Array.from(event.target.files)
  if (files.length + imageFiles.value.length > 4) {
    error.value = 'สามารถอัปโหลดได้สูงสุด 4 รูป'
    return
  }
  files.forEach(file => {
    if (file.size > 5 * 1024 * 1024) {
      error.value = 'ขนาดรูปไม่ควรเกิน 5MB'
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      imageFiles.value.push({ file, preview: e.target.result })
    }
    reader.readAsDataURL(file)
  })
  event.target.value = ''
}

const removeImage = (index) => imageFiles.value.splice(index, 1)

const saveDraft = () => {
  localStorage.setItem('listing_draft', JSON.stringify(form.value))
  alert('บันทึกแบบร่างเรียบร้อย')
}

// 🧾 ส่งฟอร์ม
const submitForm = async () => {
  error.value = ''

  // ✅ Validation ฝั่ง client
  if (!form.value.title.trim()) {
    error.value = 'กรุณากรอกชื่อสินค้า'
    return
  }
  if (!form.value.category_id) {
    error.value = 'กรุณาเลือกหมวดหมู่'
    return
  }
  if (imageFiles.value.length === 0) {
    error.value = 'กรุณาเลือกรูปภาพสินค้า'
    return
  }

  loading.value = true
  console.log('📦 Data to send:', form.value)

  try {
    // 📤 อัปโหลดรูปก่อน
    const imageUrls = await listingsStore.uploadImages(imageFiles.value.map(item => item.file))

    // ✅ ส่งข้อมูลให้ backend (แก้ key ให้ถูก)
    const listingData = {
      title: form.value.title,
      description: form.value.description,
      price: form.value.price,
      category_id: form.value.category_id, // ✅ แก้ตรงนี้!!!
      location: form.value.location,
      contact_name: form.value.contact_name,
      contact_phone: form.value.contact_phone,
      images: imageUrls,
      status: 'active'
    }

    await listingsStore.createListing(listingData)
    localStorage.removeItem('listing_draft')
    showSuccessModal.value = true
  } catch (err) {
    error.value = err.message || 'เกิดข้อผิดพลาดในการลงประกาศ'
  } finally {
    loading.value = false
  }
}

// 📦 ไปหน้าประกาศของฉัน
const goToMyListings = () => navigateTo('/my-listings')

// 🆕 ลงประกาศใหม่
const createAnother = () => {
  form.value = {
    title: '',
    category_id: '',
    price: 0,
    description: '',
    location: '',
    contact_name: authStore.user?.name || '',
    contact_phone: authStore.user?.phone || '',
    accept_terms: false
  }
  imageFiles.value = []
  showSuccessModal.value = false
  error.value = ''
}

// Load draft (ในกรณีบันทึกไว้)
onMounted(() => {
  const draft = localStorage.getItem('listing_draft')
  if (draft) {
    try {
      form.value = { ...form.value, ...JSON.parse(draft) }
    } catch (err) {
      console.error('Error loading draft:', err)
    }
  }
})
</script>
