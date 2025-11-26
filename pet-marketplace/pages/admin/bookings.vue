<template>
  <div class="p-6 max-w-6xl mx-auto">
    <h1 class="text-2xl font-bold mb-4">Admin — การจอง</h1>

    <!-- Filters -->
    <div class="bg-white rounded-xl p-4 shadow mb-4 flex items-center gap-3">
      <input v-model="filter.text" placeholder="ค้นหาโดยชื่อ/เบอร์/บริการ" class="input" />
      <input v-model="filter.date" type="date" class="input w-44" />
      <button @click="load" class="btn-bubble">ค้นหา</button>
      <button @click="clearFilter" class="btn-secondary">ล้าง</button>
    </div>

    <div v-if="bookings.length === 0" class="text-gray-500">ไม่มีรายการการจอง</div>

    <div class="space-y-3">
      <div
        v-for="b in filtered"
        :key="b._id"
        class="bg-white rounded-xl p-4 shadow flex justify-between items-start"
      >
        <div>
          <div class="text-sm text-gray-500">
            {{ new Date(b.createdAt).toLocaleString() }}
          </div>

          <div class="mt-1 font-semibold">
            {{ b.name }} —
            <span class="text-sm text-gray-600">{{ b.phone }}</span>
          </div>

          <div class="text-sm text-gray-700 mt-1">
            บริการ: <strong>{{ b.serviceId?.name || "—" }}</strong>
          </div>

          <div class="text-sm text-gray-600">
            วันที่: {{ b.date }} เวลา: {{ b.time }}
          </div>
        </div>

        <div class="flex flex-col items-end gap-2">
          <button
            @click="remove(b._id)"
            class="px-3 py-1 bg-red-100 rounded text-sm"
          >
            ลบ
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRuntimeConfig } from "#app";

const config = useRuntimeConfig();
const api = config.public.apiBase;

const bookings = ref([]);
const filter = ref({ text: "", date: "" });

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}

const load = async () => {
  try {
    const res = await $fetch("/bookings", {
      baseURL: api,
      ...getAuthHeaders(),
    });

    bookings.value = res.bookings || [];
  } catch (err) {
    console.error(err);
    bookings.value = [];
  }
};

onMounted(load);

const filtered = computed(() => {
  let arr = [...bookings.value];

  if (filter.value.text) {
    const q = filter.value.text.toLowerCase();
    arr = arr.filter(
      (b) =>
        (b.name || "").toLowerCase().includes(q) ||
        (b.phone || "").toLowerCase().includes(q) ||
        (b.serviceId?.name || "").toLowerCase().includes(q)
    );
  }

  if (filter.value.date) {
    arr = arr.filter((b) => b.date === filter.value.date);
  }

  return arr;
});

const remove = async (id) => {
  if (!confirm("ลบการจองนี้จริงหรือไม่?")) return;

  try {
    await $fetch(`/bookings/${id}`, {
      baseURL: api,
      method: "DELETE",
      ...getAuthHeaders(),
    });

    await load();
  } catch (err) {
    console.error(err);
  }
};

const clearFilter = () => {
  filter.value = { text: "", date: "" };
  load();
};
</script>

<style scoped>
.input {
  border: 1px solid #e5e7eb;
  padding: 0.5rem;
  border-radius: 0.5rem;
}
.btn-bubble {
  background-color: #ffb300;
  color: white;
  padding: 0.6rem 1rem;
  border-radius: 999px;
}
.btn-secondary {
  background: #eef2ff;
  padding: 0.5rem 0.9rem;
  border-radius: 0.5rem;
}
</style>
