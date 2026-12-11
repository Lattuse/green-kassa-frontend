<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { errorMessage } from '@/api/http'
import { useAuth } from '@/composables/useAuth'
import { useCashboxes } from '@/composables/useCashboxes'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { formatMoney } from '@/utils/money'

const router = useRouter()
const { cashier, logout } = useAuth()
const { cashboxes, loading, error, load, create } = useCashboxes()
const { select } = useCurrentCashbox()
const { copy, copied } = useClipboard()
const copiedId = ref<number | null>(null)

const showCreate = ref(false)
const form = ref({ name: '', address: '' })
const saving = ref(false)
const createError = ref<string | null>(null)

async function submitCreate() {
  saving.value = true
  createError.value = null
  try {
    await create({ name: form.value.name.trim(), address: form.value.address.trim() })
    form.value = { name: '', address: '' }
    showCreate.value = false
  } catch (e) {
    createError.value = errorMessage(e)
  } finally {
    saving.value = false
  }
}

function copySerial(id: number, serial: string) {
  copiedId.value = id
  copy(serial)
}

function open(id: number) {
  select(id)
  router.push({ name: 'checkout' })
}

onMounted(load)
</script>

<template>
  <div class="min-h-screen">
    <header class="flex h-20 items-center justify-between border-b border-line bg-surface px-6">
      <span class="text-2xl font-bold">касса</span>
      <div class="flex items-center gap-6">
        <span v-if="cashier" class="text-muted">{{ cashier.name }}</span>
        <button class="text-muted hover:text-ink" @click="logout">Выйти</button>
      </div>
    </header>

    <main class="mx-auto max-w-5xl space-y-6 p-6">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-semibold">Выберите кассу</h1>
        <button
          class="rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-hover"
          @click="showCreate = !showCreate"
        >
          Создать кассу
        </button>
      </div>

      <form
        v-if="showCreate"
        class="space-y-3 rounded-xl border border-line bg-surface p-5"
        @submit.prevent="submitCreate"
      >
        <input
          v-model="form.name"
          required
          maxlength="200"
          placeholder="Название, например «Касса на Абая»"
          class="w-full rounded-lg border border-line px-3 py-2.5 outline-none focus:border-accent"
        />
        <input
          v-model="form.address"
          maxlength="500"
          placeholder="Адрес (необязательно)"
          class="w-full rounded-lg border border-line px-3 py-2.5 outline-none focus:border-accent"
        />
        <p v-if="createError" class="text-danger">{{ createError }}</p>
        <button
          :disabled="saving"
          class="rounded-lg bg-accent px-4 py-2 font-medium text-white disabled:bg-disabled disabled:text-muted"
        >
          {{ saving ? 'Создаём…' : 'Создать' }}
        </button>
      </form>

      <p v-if="loading" class="text-muted">Загрузка касс…</p>
      <div v-else-if="error" class="rounded-lg bg-danger-soft p-4 text-danger">
        {{ error }}
        <button class="ml-2 underline" @click="load">Повторить</button>
      </div>
      <p v-else-if="cashboxes.length === 0" class="text-muted">
        Касс пока нет. Создайте первую, чтобы начать работу.
      </p>

      <ul v-else class="grid gap-4 sm:grid-cols-2">
        <li
          v-for="cashbox in cashboxes"
          :key="cashbox.id"
          class="space-y-3 rounded-xl border border-line bg-surface p-5"
        >
          <div>
            <h2 class="text-lg font-semibold">{{ cashbox.name }}</h2>
            <p class="text-muted">{{ cashbox.address || 'Адрес не указан' }}</p>
          </div>
          <button
            class="text-xs text-muted hover:text-ink"
            @click="copySerial(cashbox.id, cashbox.serial_number)"
          >
            {{ cashbox.serial_number }} ·
            {{ copied && copiedId === cashbox.id ? 'скопировано' : 'копировать' }}
          </button>
          <div class="flex items-center justify-between">
            <span class="tabular-nums">Наличные: {{ formatMoney(cashbox.cash_balance) }}</span>
            <button
              class="rounded-lg border border-line px-4 py-2 font-medium hover:bg-selection"
              @click="open(cashbox.id)"
            >
              Открыть
            </button>
          </div>
        </li>
      </ul>
    </main>
  </div>
</template>
