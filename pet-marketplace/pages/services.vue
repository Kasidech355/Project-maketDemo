<template>
  <div class="min-h-screen bg-brand-light">

    <!-- Hero Section -->
    <section class="bg-brand-light text-brand-dark py-16 border-b border-yellow-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl md:text-5xl font-extrabold mb-4">บริการสำหรับสัตว์เลี้ยง</h1>
        <p class="text-xl opacity-90">บริการครบวงจรสำหรับสัตว์เลี้ยงของคุณ</p>
      </div>
    </section>

    <!-- Services -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div
          v-for="service in services"
          :key="service._id"
          class="bg-white rounded-2xl shadow card-bubble overflow-hidden group cursor-pointer hover:shadow-bubble transition-all duration-300"
        >
          <div class="h-48 bg-gray-100 overflow-hidden rounded-t-2xl">
            <img
              :src="service.image"
              :alt="service.name"
              class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>

          <div class="p-6">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 flex items-center justify-center rounded-full bg-yellow-100 text-brand-dark text-xl">
                  {{ service.icon }}
                </div>
                <h3 class="text-xl font-semibold text-gray-900">{{ service.name }}</h3>
              </div>

              <div class="flex items-center space-x-1 text-yellow-400">
                <svg
                  v-for="i in 5"
                  :key="i"
                  class="w-4 h-4"
                  :class="i <= service.rating ? 'fill-current' : 'text-gray-300'"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              </div>
            </div>

            <p class="text-gray-700 mb-4">{{ service.description }}</p>

            <div class="flex items-center justify-between mb-4">
              <span class="text-sm text-gray-500">{{ service.duration }}</span>
              <span class="text-lg font-bold text-brand-dark">{{ service.price }}</span>
            </div>

            <div class="flex items-center justify-between text-sm text-gray-600 mb-4">
              <span>📍 {{ service.location }}</span>
              <span>⭐ {{ service.rating }} ({{ service.reviews }} รีวิว)</span>
            </div>

            <button class="w-full btn-bubble" @click="openBooking(service)">จองเลย</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Booking Modal -->
    <div
      v-if="showBookingModal"
      class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-3xl shadow-xl w-full max-w-md p-6 relative animate-fadeIn">
        <button
          @click="closeBooking"
          class="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>

        <h2 class="text-2xl font-bold text-gray-900 mb-4">จองบริการ</h2>
        <p class="text-gray-700 mb-2"><strong>บริการ:</strong> {{ selectedService?.name }}</p>
        <p class="text-gray-700 mb-4"><strong>ราคา:</strong> {{ selectedService?.price }}</p>

        <form @submit.prevent="confirmBooking" class="space-y-4">
          <input v-model="form.name" type="text" placeholder="ชื่อของคุณ"
                 class="w-full border border-gray-300 rounded-lg p-3" required />

          <input v-model="form.phone" type="tel" placeholder="เบอร์โทร"
                 class="w-full border border-gray-300 rounded-lg p-3" required />

          <input v-model="form.date" type="date"
                 class="w-full border border-gray-300 rounded-lg p-3" required />

          <input v-model="form.time" type="time"
                 class="w-full border border-gray-300 rounded-lg p-3" required />

          <button type="submit" class="w-full btn-bubble py-3">ยืนยันการจอง</button>
        </form>

        <p v-if="bookingSuccess" class="text-green-600 font-semibold mt-4 text-center">
          ✅ จองสำเร็จ! ขอบคุณที่ใช้บริการ
        </p>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig } from "#app";   // ⭐ ต้องเพิ่ม

const config = useRuntimeConfig();
const api = config.public.apiBase;

// STATES
const services = ref([]);
const showBookingModal = ref(false);
const selectedService = ref(null);
const bookingSuccess = ref(false);

const form = ref({
  name: "",
  phone: "",
  date: "",
  time: ""
});

// LOAD SERVICES FROM BACKEND
onMounted(async () => {
  try {
    const response = await $fetch(`${api}/api/services`);
    services.value = response.services || [];
  } catch (error) {
    console.error("Error loading services:", error);
  }
});

// OPEN MODAL
const openBooking = (service) => {
  selectedService.value = service;
  showBookingModal.value = true;
  bookingSuccess.value = false;
};

// CLOSE MODAL
const closeBooking = () => {
  showBookingModal.value = false;
  form.value = { name: "", phone: "", date: "", time: "" };
};

// CONFIRM BOOKING
const confirmBooking = async () => {
  try {
    await $fetch(`${api}/api/bookings`, {
      method: "POST",
      body: {
        ...form.value,
        serviceId: selectedService.value._id,
      },
    });

    bookingSuccess.value = true;

    setTimeout(() => {
      closeBooking();
    }, 2500);
  } catch (error) {
    console.error("Booking failed:", error);
  }
};
</script>
