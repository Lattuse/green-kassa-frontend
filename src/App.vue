<script setup lang="ts">
import { watch } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import CashboxesView from '@/views/CashboxesView.vue'
import LoginView from '@/views/LoginView.vue'
import WorkspaceView from '@/views/WorkspaceView.vue'

const { isAuthenticated, cashier, loadProfile } = useAuth()
const { cashboxId } = useCurrentCashbox()

watch(
  isAuthenticated,
  (authed) => {
    if (authed && !cashier.value) loadProfile().catch(() => {})
  },
  { immediate: true },
)
</script>

<template>
  <LoginView v-if="!isAuthenticated" />
  <CashboxesView v-else-if="cashboxId === null" />
  <WorkspaceView v-else />
</template>
