<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useCart } from '@/composables/useCart'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'

const router = useRouter()
const { cashier, logout } = useAuth()
const { info, reset } = useCurrentCashbox()
const { clear } = useCart()

function changeCashbox() {
  clear()
  reset()
  router.push({ name: 'cashboxes' })
}
</script>

<template>
  <header class="flex h-20 items-center gap-10 border-b border-line bg-surface px-6">
    <span class="w-40 text-2xl font-bold">касса</span>

    <div v-if="info" class="flex-1">
      <p class="font-semibold">{{ info.cashbox.name }}</p>
      <p class="text-xs text-muted">
        {{ info.cashbox.serial_number }}<template v-if="info.cashbox.address">
          · {{ info.cashbox.address }}</template
        >
      </p>
    </div>
    <div v-else class="flex-1" />

    <button class="text-muted hover:text-ink" @click="changeCashbox">Сменить кассу</button>

    <div v-if="cashier" class="text-right">
      <p class="font-semibold">{{ cashier.name }}</p>
      <p class="text-xs text-muted">Кассир · {{ cashier.login }}</p>
    </div>
    <button class="text-muted hover:text-ink" @click="logout">Выйти</button>
  </header>
</template>
