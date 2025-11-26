<template>
  <div class="max-w-3xl mx-auto py-10">

    <h1 class="text-3xl font-bold mb-6">✏️ แก้ไขประกาศ</h1>

    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin h-10 w-10 border-b-2 mx-auto"></div>
      <p class="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
    </div>

    <div v-else class="bg-white p-6 shadow rounded-2xl space-y-5">

      <div>
        <label class="font-semibold">ชื่อสินค้า</label>
        <input v-model="form.title" class="input-field w-full" />
      </div>

      <div>
        <label class="font-semibold">ราคา</label>
        <input v-model="form.price" type="number" class="input-field w-full" />
      </div>

      <div>
        <label class="font-semibold">สถานที่</label>
        <input v-model="form.location" class="input-field w-full" />
      </div>

      <div>
        <label class="font-semibold">รายละเอียดสินค้า</label>
        <textarea v-model="form.description" class="input-field w-full" rows="5"></textarea>
      </div>

      <div>
        <label class="font-semibold block mb-2">ภาพปัจจุบัน</label>
        <img :src="fixImage(form.images?.[0])" class="h-48 rounded-lg object-cover" />
      </div>

      <div>
        <label class="font-semibold block mb-2">เปลี่ยนรูปใหม่ (ไม่บังคับ)</label>
        <input type="file" @change="handleFile" class="mt-2" />
      </div>

      <button
        @click="saveEdit"
        class="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700"
      >
        บันทึกการแก้ไข
      </button>

    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRuntimeConfig, navigateTo } from "#app";
import { useAuthStore } from "~/stores/auth";

const route = useRoute();
const auth = useAuthStore();
const config = useRuntimeConfig();

const loading = ref(true);
const form = ref({});
const selectedFile = ref(null);

/* ---------------------------
   FIX IMAGE
--------------------------- */
const fixImage = (url) => {
  if (!url) return "/placeholder.png";
  if (url.startsWith("http")) return url;
  return `${config.public.apiBase}${url}`;
};

/* ---------------------------
   LOAD DATA
--------------------------- */
const loadData = async () => {
  try {
    const res = await $fetch(`${config.public.apiBase}/listings/${route.params.id}`);
    form.value = res.listing;
  } catch (err) {
    console.error(err);
    alert("โหลดข้อมูลล้มเหลว");
  } finally {
    loading.value = false;
  }
};

/* ---------------------------
   FILE UPLOAD
--------------------------- */
const handleFile = (e) => {
  selectedFile.value = e.target.files[0];
};

/* ---------------------------
   SAVE EDIT
--------------------------- */
const saveEdit = async () => {
  try {
    const data = new FormData();
    data.append("title", form.value.title);
    data.append("price", form.value.price);
    data.append("location", form.value.location);
    data.append("description", form.value.description);

    if (selectedFile.value) {
      data.append("images", selectedFile.value);
    }

    await $fetch(`${config.public.apiBase}/listings/${route.params.id}`, {
      method: "PUT",
      body: data,
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });

    alert("บันทึกสำเร็จแล้ว 🎉");
    navigateTo("/my-listings");

  } catch (err) {
    console.error(err);
    alert("บันทึกไม่สำเร็จ");
  }
};

onMounted(loadData);
</script>

<style scoped>
.input-field {
  @apply border border-gray-300 px-3 py-2 rounded-xl focus:ring focus:ring-blue-300;
}
</style>
