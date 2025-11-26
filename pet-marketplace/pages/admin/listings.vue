<template>
  <div class="p-6 flex">
    <AdminSidebar />
    <div class="flex-1 ml-6">

      <h1 class="text-2xl font-bold mb-4">Listings Management</h1>

      <!-- Filters -->
      <div class="mb-4 space-x-2">
        <select v-model="status" class="border p-2 rounded">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <input
          v-model="q"
          placeholder="ค้นหาชื่อหรือคำอธิบาย"
          class="border p-2 rounded w-72"
        />

        <button
          @click="fetchListings"
          class="px-3 py-1 bg-gray-800 text-gray-100 rounded"
        >
          Apply
        </button>
      </div>

      <!-- Listing Items -->
      <div v-if="loading">Loading...</div>

      <div v-else class="space-y-4">
        <div
          v-for="it in listings"
          :key="it._id"
          class="p-4 border rounded flex justify-between items-start"
        >
          <div>
            <h3 class="font-semibold">{{ it.title }}</h3>
            <p class="text-sm text-gray-600">{{ it.description }}</p>
            <p class="text-xs text-gray-500">By {{ it.user?.name }}</p>
            <p class="text-xs">Status: {{ it.status }}</p>
          </div>

          <div class="space-y-2">
            <button
              v-if="it.status === 'pending'"
              @click="approve(it)"
              class="px-3 py-1 bg-green-600 text-gray-900 rounded"
            >
              Approve
            </button>

            <button
              v-if="it.status === 'pending'"
              @click="reject(it)"
              class="px-3 py-1 bg-yellow-400 text-gray-900 rounded"
            >
              Reject
            </button>

            <button
              @click="del(it)"
              class="px-3 py-1 bg-red-600 text-gray-900 rounded"
            >
              Delete
            </button>
          </div>

        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import AdminSidebar from "~/components/AdminSidebar.vue";
import { useAuthStore } from "~/stores/auth";
import { useRuntimeConfig } from "#app";

const auth = useAuthStore();
const API = useRuntimeConfig().public.apiBase;

const listings = ref([]);
const loading = ref(false);
const status = ref("");
const q = ref("");

// Fetch Listings
const fetchListings = async () => {
  loading.value = true;

  try {
    const params = [];
    if (status.value) params.push("status=" + status.value);
    if (q.value) params.push("q=" + encodeURIComponent(q.value));

    const url =
      "/admin/listings" + (params.length ? "?" + params.join("&") : "");

    const data = await $fetch(url, {
      baseURL: API,
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    listings.value = data.listings || [];
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => fetchListings());

// Approve
const approve = async (it) => {
  try {
    await $fetch(`/admin/listings/${it._id}/approve`, {
      baseURL: API,
      method: "PUT",
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    it.status = "approved";
  } catch (e) {
    console.error(e);
  }
};

// Reject
const reject = async (it) => {
  try {
    await $fetch(`/admin/listings/${it._id}/reject`, {
      baseURL: API,
      method: "PUT",
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    it.status = "rejected";
  } catch (e) {
    console.error(e);
  }
};

// Delete
const del = async (it) => {
  try {
    await $fetch(`/admin/listings/${it._id}`, {
      baseURL: API,
      method: "DELETE",
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    listings.value = listings.value.filter((x) => x._id !== it._id);
  } catch (e) {
    console.error(e);
  }
};
</script>
