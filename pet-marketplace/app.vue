<style src="/assets/css/main.css"></style>
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
import { useAuthStore } from '~/stores/auth'
import { onMounted } from 'vue'

const auth = useAuthStore()

// โหลด token + user ตอนเปิดเว็บ (ฝั่ง client เท่านั้น)
onMounted(() => {
  auth.initAuth()
})
</script>
