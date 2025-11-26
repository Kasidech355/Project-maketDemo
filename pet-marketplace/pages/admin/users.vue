<template>
  <div class="p-6 flex">
    <AdminSidebar />
    <div class="flex-1 ml-6">
      <h1 class="text-2xl font-bold mb-4">User Management</h1>

      <!-- Search -->
      <div class="mb-4">
        <input
          v-model="filter"
          placeholder="ค้นหาอีเมล หรือชื่อ"
          class="border p-2 rounded w-full max-w-md"
        />
      </div>

      <!-- Table -->
      <div v-if="loading">Loading...</div>
      <table v-else class="min-w-full bg-white">
        <thead>
          <tr class="text-left">
            <th class="p-2">Name</th>
            <th class="p-2">Email</th>
            <th class="p-2">Role</th>
            <th class="p-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="u in filtered" :key="u._id" class="border-t">
            <td class="p-2">{{ u.name }}</td>
            <td class="p-2">{{ u.email }}</td>
            <td class="p-2">{{ u.role }}</td>

            <td class="p-2 space-x-2">
              <!-- Make Admin -->
              <button
                v-if="u.role !== 'admin'"
                @click="makeAdmin(u)"
                class="px-3 py-1 bg-green-500 text-gray-900 rounded"
              >
                Make Admin
              </button>

              <!-- Remove Admin -->
              <button
                v-if="u.role === 'admin'"
                @click="removeAdmin(u)"
                class="px-3 py-1 bg-yellow-400 text-gray-900 rounded"
              >
                Remove Admin
              </button>

              <!-- Ban -->
              <button
                @click="banUser(u)"
                class="px-3 py-1 bg-red-600 text-gray-900 rounded"
              >
                Ban
              </button>
            </td>

          </tr>
        </tbody>
      </table>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import AdminSidebar from "~/components/AdminSidebar.vue";
import { useRuntimeConfig } from "#app";
import { useAuthStore } from "~/stores/auth";

const auth = useAuthStore();
const config = useRuntimeConfig();
const API = config.public.apiBase;

// Data
const users = ref([]);
const loading = ref(false);
const filter = ref("");

// Fetch Users
const fetchUsers = async () => {
  loading.value = true;
  try {
    const data = await $fetch("/admin/users", {
      baseURL: API,
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    users.value = data.users || [];
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => fetchUsers());

// Filtered list
const filtered = computed(() => {
  if (!filter.value) return users.value;

  const q = filter.value.toLowerCase();
  return users.value.filter(
    (u) =>
      (u.email || "").toLowerCase().includes(q) ||
      (u.name || "").toLowerCase().includes(q)
  );
});

// Make Admin
const makeAdmin = async (u) => {
  try {
    await $fetch(`/admin/users/${u._id}/role`, {
      baseURL: API,
      method: "PUT",
      body: { role: "admin" },
      headers: { Authorization: `Bearer ${auth.token}` },
    });
    u.role = "admin";
  } catch (e) {
    console.error(e);
  }
};

// Remove Admin
const removeAdmin = async (u) => {
  try {
    await $fetch(`/admin/users/${u._id}/role`, {
      baseURL: API,
      method: "PUT",
      body: { role: "user" },
      headers: { Authorization: `Bearer ${auth.token}` },
    });
    u.role = "user";
  } catch (e) {
    console.error(e);
  }
};

// Ban User
const banUser = async (u) => {
  try {
    await $fetch(`/admin/users/${u._id}/ban`, {
      baseURL: API,
      method: "PUT",
      body: { banned: true },
      headers: { Authorization: `Bearer ${auth.token}` },
    });

    u.banned = true;
  } catch (e) {
    console.error(e);
  }
};
</script>
