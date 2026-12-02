<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppSidebar from '@/components/AppSidebar.vue'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { useNavigation } from '@/composables/useNavigation'
import CheckoutView from '@/views/CheckoutView.vue'
import ProductsView from '@/views/ProductsView.vue'
import ReceiptsView from '@/views/ReceiptsView.vue'
import SettingsView from '@/views/SettingsView.vue'
import ShiftsView from '@/views/ShiftsView.vue'

const { loading, error, load } = useCurrentCashbox()
const { page } = useNavigation()

onMounted(load)
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <div class="flex flex-1">
      <AppSidebar />
      <main class="flex-1 p-6">
        <p v-if="loading" class="text-muted">Загрузка кассы…</p>
        <div v-else-if="error" class="rounded-lg bg-danger-soft p-4 text-danger">
          {{ error }}
          <button class="ml-2 underline" @click="load">Повторить</button>
        </div>
        <template v-else>
          <CheckoutView v-if="page === 'checkout'" />
          <ReceiptsView v-else-if="page === 'receipts'" />
          <ShiftsView v-else-if="page === 'shifts'" />
          <ProductsView v-else-if="page === 'products'" />
          <SettingsView v-else-if="page === 'settings'" />
        </template>
      </main>
    </div>
  </div>
</template>
