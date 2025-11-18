<template>
  <div class="min-h-screen bg-brand-light">
    <!-- Header -->
    <div class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 class="text-3xl font-bold text-brand-dark-900">สัตว์เลี้ยงทั้งหมด</h1>
        <p class="text-brand-dark-600 mt-2">เลือกสัตว์เลี้ยงที่คุณสนใจ</p>
      </div>
    </div>

    <!-- Pet List -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        <div
          v-for="pet in pets"
          :key="pet.id"
          class="bg-white rounded-3xl shadow-lg border-2 border-brand-light hover:shadow-lg transition p-4 group"
        >
          <div class="aspect-square bg-transparent rounded-md overflow-hidden">
            <img
              :src="pet.image"
              :alt="pet.name"
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>

          <div class="mt-4 text-center">
            <div class="mx-auto icon-circle mb-4">
              <img src="/assets/icons/dog.svg" class="w-8 h-8" />
            </div>

            <h3 class="font-semibold text-brand-dark-900">{{ pet.name }}</h3>
            <p class="text-brand-dark-600 text-sm mb-2">{{ pet.description }}</p>

            <div class="flex justify-between items-center">
              <span class="text-brand-dark font-bold">{{ pet.price }} บาท</span>

              <!-- ปุ่มเปิด Modal -->
              <button
                @click="openModal(pet)"
                class="btn-secondary text-sm"
              >
                ดูรายละเอียด
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div
        class="bg-white rounded-3xl shadow-lg border-2 border-brand-light-lg w-full max-w-2xl mx-4 relative animate-fadeIn"
      >
        <!-- Close Button -->
        <button
          @click="closeModal"
          class="absolute top-3 right-3 text-brand-dark-500 hover:text-brand-dark-700"
        >
          ✕
        </button>

        <div v-if="selectedPet" class="grid grid-cols-1 md:grid-cols-2">
          <div class="aspect-square bg-brand-light">
            <img
              :src="selectedPet.image"
              :alt="selectedPet.name"
              class="w-full h-full object-cover rounded-tl-lg rounded-bl-lg"
            />
          </div>

          <div class="p-6 flex flex-col justify-between">
            <div>
              <h2 class="text-2xl font-bold text-brand-dark-900 mb-2">
                {{ selectedPet.name }}
              </h2>
              <p class="text-brand-dark-700 mb-3">{{ selectedPet.description }}</p>

              <ul class="text-brand-dark-600 text-sm space-y-1">
                <li><strong>อายุ:</strong> {{ selectedPet.age }}</li>
                <li><strong>เพศ:</strong> {{ selectedPet.gender }}</li>
                <li><strong>หมวดหมู่:</strong> {{ selectedPet.category }}</li>
              </ul>
            </div>

            <div class="mt-6 flex justify-between items-center">
              <span class="text-2xl font-bold text-brand-dark">{{ selectedPet.price }} บาท</span>

              <!-- ปุ่มติดต่อผู้ขาย -->
              <button class="btn-primary px-6 py-2">
                ติดต่อผู้ขาย
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'

// ข้อมูลสัตว์เลี้ยง
const pets = ref([
  {
    id: 1,
    name: 'โกลเด้น รีทรีฟเวอร์ เพศผู้',
    category: 'สุนัข',
    price: '25,000',
    age: '3 เดือน',
    gender: 'ผู้',
    description: 'สุนัขพันธุ์โกลเด้น ร่าเริง ฉลาด สุขภาพดี วัคซีนครบ',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop'
  },
  {
    id: 2,
    name: 'แมวเปอร์เซีย เพศเมีย',
    category: 'แมว',
    price: '18,000',
    age: '2 เดือน',
    gender: 'เมีย',
    description: 'แมวเปอร์เซียขนยาว หน้าตาน่ารัก นิสัยดี มีใบเซอร์',
    image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=400&fit=crop'
  },
  {
    id: 3,
    name: 'ปอมเมอเรเนียน สีครีม',
    category: 'สุนัข',
    price: '22,000',
    age: '4 เดือน',
    gender: 'เมีย',
    description: 'ปอมเมอเรเนียนขนาดเล็ก สีครีม น่ารัก ร่าเริง ชอบเล่น',
    image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop'
  }
])

// Modal
const showModal = ref(false)
const selectedPet = ref(null)

const openModal = (pet) => {
  selectedPet.value = pet
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedPet.value = null
}
</script>

<style scoped>
/* ปุ่มหลักสีเหลือง */
.btn-primary {
  background-color: #FBBF24;
  color: #1F2937;
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
  transition: 0.2s ease-in-out;
}
.btn-primary:hover {
  background-color: #F59E0B;
}

/* ปุ่มรอง (ขอบเหลือง) */
.btn-secondary {
  background-color: white;
  color: #1F2937;
  border: 2px solid #FBBF24;
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
  transition: 0.2s;
}
.btn-secondary:hover {
  background-color: #FEF3C7;
}

/* Modal Animation */
.animate-fadeIn {
  animation: fadeIn 0.3s ease-in-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
</style>
