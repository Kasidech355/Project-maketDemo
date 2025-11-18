<template>
  <div class="p-6 flex">
    <AdminSidebar />
    <div class="flex-1 ml-6">
      <h1 class="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white rounded shadow p-4">
          <h3 class="font-semibold">Users</h3>
          <p class="text-2xl">{{ stats.totalUsers }}</p>
        </div>
        <div class="bg-white rounded shadow p-4">
          <h3 class="font-semibold">Listings</h3>
          <p class="text-2xl">{{ stats.totalListings }}</p>
        </div>
        <div class="bg-white rounded shadow p-4">
          <h3 class="font-semibold">Pending</h3>
          <p class="text-2xl">{{ stats.pendingListings }}</p>
        </div>
      </div>

      <div class="mt-6">
        <NuxtLink to="/admin/users" class="btn">Manage Users</NuxtLink>
        <NuxtLink to="/admin/listings" class="btn ml-2">Manage Listings</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import AdminSidebar from '~/components/AdminSidebar.vue'
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
const auth = useAuthStore()
const stats = ref({ totalUsers:0, totalListings:0, pendingListings:0 })

onMounted(async ()=>{
  try{
    const res = await $fetch('/admin/stats',{ baseURL: useRuntimeConfig().public.apiBase, headers: { Authorization: `Bearer ${auth.token}` } })
    stats.value = res
  }catch(e){ console.error(e) }
})
</script>
