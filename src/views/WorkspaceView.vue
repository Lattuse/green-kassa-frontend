<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppSidebar from '@/components/AppSidebar.vue'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'

const { loading, error, load } = useCurrentCashbox()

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
        <RouterView v-else />
      </main>
    </div>
  </div>
</template>
