<template>
  <div class="p-6 max-w-md">
    <h1 class="text-2xl font-bold mb-4">Admin Profile</h1>
    <div v-if="loading">Loading...</div>
    <form v-else @submit.prevent="save">
      <label class="block mb-2 text-sm">Name</label>
      <input v-model="form.name" class="w-full p-2 border rounded mb-3" />
      <label class="block mb-2 text-sm">Email</label>
      <input v-model="form.email" class="w-full p-2 border rounded mb-3" />
      <label class="block mb-2 text-sm">Password (leave blank to keep)</label>
      <input v-model="form.password" type="password" class="w-full p-2 border rounded mb-3" />
      <button class="px-4 py-2 bg-gray-800 text-gray-900 rounded">Save</button>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
definePageMeta({ middleware: 'admin-auth' })
const auth = useAuthStore()
const loading = ref(false)
const form = ref({ name:'', email:'', password:'' })
onMounted(()=> {
  if(auth.user) form.value = { name: auth.user.name, email: auth.user.email, password: '' }
})
const save = async ()=>{
  loading.value = true
  try{
    await $fetch('/users/me', { baseURL: 'http://localhost:3001/api', method: 'PUT', headers: { Authorization: `Bearer ${auth.token}` }, body: { name: form.value.name, email: form.value.email, password: form.value.password } })
    // update local copy
    auth.user.name = form.value.name
    auth.user.email = form.value.email
    alert('Saved')
  }catch(e){ console.error(e); alert('Save failed') }finally{ loading.value=false }
}
</script>
