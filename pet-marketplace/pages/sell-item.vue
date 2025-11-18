<template>
  <div class="min-h-screen bg-brand-light">
    <div class="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div class="bg-white rounded-3xl shadow-lg card-bubble">
        <div class="border-b border-gray-200 px-6 py-4">
          <h1 class="text-2xl font-bold text-gray-900">ลงขายสินค้า</h1>
          <p class="text-sm text-gray-600 mt-2">
            กรอกข้อมูลสินค้าที่คุณต้องการขาย
          </p>
        </div>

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
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          <!-- Category -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              หมวดหมู่ <span class="text-red-500">*</span>
            </label>
            <select
              v-model.number="form.category_id"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option disabled value="">เลือกหมวดหมู่</option>
              <option
                v-for="c in categoriesWithIcon"
                :key="c.id"
                :value="Number(c.id)"
              >
                {{ c.display }}
              </option>
            </select>
          </div>

          <!-- Price -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              ราคา (บาท)
            </label>
            <input
              v-model.number="form.price"
              type="number"
              min="0"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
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
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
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
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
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
                accept="image/*"
                multiple
                class="hidden"
                @change="handleFileUpload"
              />

              <button
                type="button"
                @click="$refs.fileInput.click()"
                class="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center"
              >
                เลือกรูปภาพ
              </button>

              <!-- Preview -->
              <div
                v-if="imageFiles.length > 0"
                class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4"
              >
                <div v-for="(file, index) in imageFiles" :key="index">
                  <img
                    :src="file.preview"
                    class="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    @click="removeImage(index)"
                    class="mt-1 text-red-500 text-sm"
                  >
                    ลบ
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Contact -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              ข้อมูลติดต่อ
            </label>

            <input
              v-model="form.contact_name"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md mb-3"
              placeholder="ชื่อผู้ขาย"
            />

            <input
              v-model="form.contact_phone"
              type="tel"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="เบอร์โทร"
            />
          </div>

          <!-- Accept Terms -->
          <div>
            <label class="flex items-center">
              <input v-model="form.accept_terms" type="checkbox" required />
              <span class="ml-2 text-sm">
                ฉันยอมรับเงื่อนไขและข้อมูลทั้งหมดถูกต้อง
              </span>
            </label>
          </div>

          <!-- Error -->
          <div
            v-if="error"
            class="bg-red-100 border border-red-400 text-red-700 p-3 rounded"
          >
            {{ error }}
          </div>

          <!-- Submit -->
          <div class="flex gap-3">
            <button
              type="submit"
              class="flex-1 bg-brand py-2 rounded"
              :disabled="loading"
            >
              {{ loading ? "กำลังลงประกาศ..." : "ลงประกาศ" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Success Modal -->
    <div
      v-if="showSuccessModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 class="text-lg font-medium text-gray-900 mb-4 text-center">
          ลงประกาศสำเร็จ!
        </h3>

        <div class="flex gap-3">
          <button
            @click="goToMyListings"
            class="flex-1 bg-brand py-2 rounded"
          >
            ดูประกาศของฉัน
          </button>

          <button
            @click="createAnother"
            class="flex-1 bg-gray-200 py-2 rounded"
          >
            สร้างประกาศใหม่
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useListingsStore } from "~/stores/listings";
import { useAuthStore } from "~/stores/auth";
import { useRuntimeConfig, navigateTo } from "#app";

const config = useRuntimeConfig();
const listingsStore = useListingsStore();
const authStore = useAuthStore();

// Form
const form = ref({
  title: "",
  category_id: "",
  price: 0,
  description: "",
  location: "",
  contact_name: authStore.user?.name || "",
  contact_phone: authStore.user?.phone || "",
  accept_terms: false,
});

// State
const loading = ref(false);
const error = ref("");
const showSuccessModal = ref(false);
const imageFiles = ref([]);

// Categories
const categories = computed(() => listingsStore.categories);

const categoriesWithIcon = computed(() =>
  categories.value.map((c) => ({
    id: c.id,
    display: `${c.icon ? c.icon + " " : ""}${c.name}`,
  }))
);

// Upload image
const handleFileUpload = (e) => {
  const files = Array.from(e.target.files);
  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      imageFiles.value.push({ file, preview: ev.target.result });
    };
    reader.readAsDataURL(file);
  });
};

const removeImage = (i) => {
  imageFiles.value.splice(i, 1);
};

// Submit form
const submitForm = async () => {
  error.value = "";
  loading.value = true;

  try {
    const imageUrls = await listingsStore.uploadImages(
      imageFiles.value.map((x) => x.file),
      config.public.apiBase
    );

    const data = {
      title: form.value.title,
      category_id: form.value.category_id,
      price: form.value.price,
      description: form.value.description,
      location: form.value.location,
      contact_name: form.value.contact_name,
      contact_phone: form.value.contact_phone,
      images: imageUrls,
    };

    await listingsStore.createListing(data, config.public.apiBase);

    showSuccessModal.value = true;
  } catch (err) {
    error.value = err.message || "เกิดข้อผิดพลาด";
  }

  loading.value = false;
};

// Navigation
const goToMyListings = () => navigateTo("/my-listings");
const createAnother = () => {
  form.value = {
    title: "",
    category_id: "",
    price: 0,
    description: "",
    location: "",
    contact_name: authStore.user?.name || "",
    contact_phone: authStore.user?.phone || "",
    accept_terms: false,
  };
  imageFiles.value = [];
  showSuccessModal.value = false;
};
</script>
