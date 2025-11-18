<template>
  <div class="p-6 max-w-6xl mx-auto">
    <h1 class="text-2xl font-bold mb-4">Admin — จัดการบริการ</h1>

    <!-- Add / Edit form -->
    <div class="bg-white rounded-xl p-4 shadow mb-6">
      <h2 class="font-semibold mb-2">{{ editMode ? 'แก้ไขบริการ' : 'เพิ่มบริการใหม่' }}</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input v-model="form.name" placeholder="ชื่อบริการ" class="input" />
        <input v-model="form.icon" placeholder="ไอคอน (emoji หรือตัวอักษร)" class="input" />
        <input v-model="form.price" placeholder="ราคา" class="input" />
        <input v-model="form.duration" placeholder="ระยะเวลา" class="input" />
        <input v-model="form.location" placeholder="สถานที่" class="input" />
        <input v-model="form.image" placeholder="URL รูปภาพ" class="input" />
        <textarea v-model="form.description" rows="3" placeholder="คำอธิบาย" class="col-span-1 md:col-span-2 input"></textarea>
      </div>

      <div class="flex items-center gap-3 mt-3">
        <button @click="submit" class="btn-bubble">{{ editMode ? 'บันทึกการแก้ไข' : 'เพิ่มบริการ' }}</button>
        <button v-if="editMode" @click="resetForm" class="btn-secondary">ยกเลิก</button>
      </div>

      <p v-if="message" class="mt-3 text-sm" :class="messageType === 'error' ? 'text-red-600' : 'text-green-600'">{{ message }}</p>
    </div>

    <!-- Services List -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="s in services" :key="s._id" class="bg-white rounded-xl p-4 shadow flex gap-4">
        <img :src="s.image || placeholder" class="w-28 h-20 object-cover rounded" />
        <div class="flex-1">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-semibold text-lg">{{ s.name }} <span class="text-sm opacity-70">({{ s.icon }})</span></h3>
              <p class="text-sm text-gray-600">{{ s.description }}</p>
            </div>
            <div class="text-right">
              <div class="text-sm text-gray-500">{{ s.duration }}</div>
              <div class="text-lg font-bold text-brand-dark">{{ s.price }}</div>
            </div>
          </div>

          <div class="mt-3 flex gap-2">
            <button @click="startEdit(s)" class="px-3 py-1 bg-yellow-100 rounded text-sm">แก้ไข</button>
            <button @click="remove(s._id)" class="px-3 py-1 bg-red-100 rounded text-sm">ลบ</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const services = ref([]);
const form = ref({
  name: '',
  icon: '🐾',
  description: '',
  price: '',
  duration: '',
  location: '',
  image: ''
});
const editMode = ref(false);
const editingId = ref(null);
const message = ref('');
const messageType = ref('success');
const placeholder = '/uploads/placeholder.png'  // ถ้าต้องการรูป placeholder ในเซิร์ฟเวอร์

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}

const load = async () => {
  try {
    const res = await $fetch('/api/services');
    services.value = res.services || [];
  } catch (err) {
    console.error(err);
    message.value = 'โหลดข้อมูลไม่สำเร็จ';
    messageType.value = 'error';
  }
};

onMounted(load);

const resetForm = () => {
  form.value = { name: '', icon: '🐾', description: '', price: '', duration: '', location: '', image: '' };
  editMode.value = false;
  editingId.value = null;
  message.value = '';
};

const startEdit = (s) => {
  editMode.value = true;
  editingId.value = s._id;
  form.value = {
    name: s.name,
    icon: s.icon,
    description: s.description,
    price: s.price,
    duration: s.duration,
    location: s.location,
    image: s.image
  };
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const submit = async () => {
  try {
    if (editMode.value && editingId.value) {
      await $fetch(`/api/services/${editingId.value}`, {
        method: 'PUT',
        body: form.value,
        ...getAuthHeaders()
      });
      message.value = 'แก้ไขสำเร็จ';
    } else {
      await $fetch('/api/services', {
        method: 'POST',
        body: form.value,
        ...getAuthHeaders()
      });
      message.value = 'เพิ่มบริการสำเร็จ';
    }
    messageType.value = 'success';
    await load();
    resetForm();
  } catch (err) {
    console.error(err);
    message.value = 'เกิดข้อผิดพลาด';
    messageType.value = 'error';
  }
};

const remove = async (id) => {
  if (!confirm('คุณต้องการลบบริการนี้จริงหรือไม่?')) return;
  try {
    await $fetch(`/api/services/${id}`, {
      method: 'DELETE',
      ...getAuthHeaders()
    });
    message.value = 'ลบแล้ว';
    await load();
  } catch (err) {
    console.error(err);
    message.value = 'ลบไม่สำเร็จ';
    messageType.value = 'error';
  }
};
</script>

<style scoped>
.input {
  border: 1px solid #e5e7eb;
  padding: .6rem;
  border-radius: .5rem;
  width: 100%;
}
.btn-bubble {
  background-color: #ffb300;
  color: white;
  padding: .6rem 1rem;
  border-radius: 999px;
  font-weight: 600;
}
.btn-secondary {
  background: #eef2ff;
  padding: .5rem .9rem;
  border-radius: .5rem;
}
</style>
