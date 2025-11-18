<template>
  <aside class="w-64 bg-white border-r p-4 hidden md:block">
    <h3 class="text-lg font-semibold mb-4">Admin</h3>
    <ul class="space-y-2">
      <li><NuxtLink to="/admin" class="block py-2 px-3 rounded hover:bg-gray-100">Dashboard</NuxtLink></li>
      <li><NuxtLink to="/admin/users" class="block py-2 px-3 rounded hover:bg-gray-100">Users</NuxtLink></li>
      <li><NuxtLink to="/admin/listings" class="block py-2 px-3 rounded hover:bg-gray-100">Listings</NuxtLink></li>
      <li><NuxtLink to="/admin/logs" class="block py-2 px-3 rounded hover:bg-gray-100">Logs</NuxtLink></li>
    </ul>
  </aside>
</template>

<script setup>
</script>

<style scoped>
</style>
