<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { isAuthenticated, cashier, loadProfile } = useAuth()

watch(
  isAuthenticated,
  (authed) => {
    if (!authed) {
      router.replace({ name: 'login' })
      return
    }
    if (!cashier.value) loadProfile().catch(() => {})
  },
  { immediate: true },
)
</script>

<template>
  <RouterView />
</template>
