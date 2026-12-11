<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useCart } from '@/composables/useCart'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'

const router = useRouter()
const { isAuthenticated, cashier, loadProfile } = useAuth()
const { clear } = useCart()
const { reset } = useCurrentCashbox()

watch(
  isAuthenticated,
  (authed) => {
    if (!authed) {
      clear()
      reset()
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
