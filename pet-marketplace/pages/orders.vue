<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6">📦 คำสั่งซื้อของฉัน</h1>

    <!-- Loading -->
    <div v-if="loading" class="text-gray-500">
      กำลังโหลดข้อมูล...
    </div>

    <!-- Empty -->
    <div v-else-if="orders.length === 0" class="text-gray-500">
      ยังไม่มีคำสั่งซื้อ
    </div>

    <!-- Orders List -->
    <div v-else class="space-y-6">
      <div
        v-for="order in orders"
        :key="order._id"
        class="bg-white p-5 rounded shadow"
      >
        <div class="flex justify-between items-center mb-3">
          <h2 class="text-xl font-bold">
            คำสั่งซื้อ #{{ order._id.slice(-6) }}
          </h2>
          <p class="text-gray-500 text-sm">
            {{ new Date(order.createdAt).toLocaleString() }}
          </p>
        </div>

        <!-- Items -->
        <div class="border-t pt-3 space-y-3">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="flex justify-between"
          >
            <p>{{ item.name }} (x{{ item.quantity }})</p>
            <p>{{ (item.price * item.quantity).toLocaleString() }} บาท</p>
          </div>
        </div>

        <div class="text-right font-bold text-lg mt-3">
          รวม: {{ order.totalPrice.toLocaleString() }} บาท
        </div>

        <!-- Shipping -->
        <div class="mt-3 text-gray-600 text-sm">
          <p><b>ชื่อผู้รับ:</b> {{ order.shipping.fullName }}</p>
          <p><b>เบอร์โทร:</b> {{ order.shipping.phone }}</p>
          <p><b>ที่อยู่:</b> {{ order.shipping.address }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig, navigateTo } from "#app";
import { useAuthStore } from "~/stores/auth";

const config = useRuntimeConfig();
const auth = useAuthStore();

const orders = ref([]);
const loading = ref(true);

onMounted(async () => {
  if (!auth.isLoggedIn) {
    return navigateTo("/");
  }

  try {
    orders.value = await $fetch(
      config.public.apiBase + "/api/orders/my",
      {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      }
    );
  } catch (err) {
    console.error("FETCH ORDER ERROR:", err);
  }

  loading.value = false;
});
</script>
