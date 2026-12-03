<script setup lang="ts">
import { ref } from 'vue'
import AppModal from '@/components/AppModal.vue'
import { isValidLineSum, isValidQuantity, isValidTaxPercent, useCart } from '@/composables/useCart'
import { formatMoney, MAX_AMOUNT, parseMoney, parseQuantity } from '@/utils/money'

const emit = defineEmits<{ close: [] }>()
const { addFree } = useCart()

const units = ['шт', 'кг', 'г', 'л', 'м', 'уп']

const form = ref({ title: '', quantity: '1', sum: '', unit: 'шт', taxPercent: '0' })
const errors = ref<Partial<Record<'title' | 'quantity' | 'sum' | 'taxPercent', string>>>({})
const formError = ref<string | null>(null)

function parseTaxPercent(input: string): number | null {
  const clean = input.trim()
  return /^\d{1,3}$/.test(clean) ? Number(clean) : null
}

function submit() {
  const title = form.value.title.trim()
  const quantity = parseQuantity(form.value.quantity)
  const sum = parseMoney(form.value.sum)
  const taxPercent = parseTaxPercent(form.value.taxPercent)

  errors.value = {}
  formError.value = null
  if (!title) errors.value.title = 'Введите название'
  if (quantity === null || !isValidQuantity(quantity)) {
    errors.value.quantity = 'Больше 0 и не больше 1 000 000, до трёх знаков после точки'
  }
  if (sum === null || !isValidLineSum(sum)) {
    errors.value.sum = `Больше 0 и не больше ${formatMoney(MAX_AMOUNT)}, до двух знаков после точки`
  }
  if (taxPercent === null || !isValidTaxPercent(taxPercent)) {
    errors.value.taxPercent = 'Целое число от 0 до 100'
  }
  if (quantity === null || sum === null || taxPercent === null || Object.keys(errors.value).length) {
    return
  }

  formError.value = addFree({ title, quantity, sum, unit: form.value.unit, taxPercent })
  if (!formError.value) emit('close')
}
</script>

<template>
  <AppModal title="Свободная позиция" @close="emit('close')">
    <form class="space-y-4" novalidate @submit.prevent="submit">
      <label class="block">
        <span class="text-muted">Название</span>
        <input
          v-model="form.title"
          autofocus
          class="mt-1 w-full rounded-lg border border-line px-3 py-2.5 outline-none focus:border-accent"
        />
        <span v-if="errors.title" class="mt-1 block text-xs text-danger">{{ errors.title }}</span>
      </label>

      <div class="grid grid-cols-2 gap-3">
        <label class="block">
          <span class="text-muted">Количество</span>
          <input
            v-model="form.quantity"
            inputmode="decimal"
            class="mt-1 w-full rounded-lg border border-line px-3 py-2.5 tabular-nums outline-none focus:border-accent"
          />
          <span v-if="errors.quantity" class="mt-1 block text-xs text-danger">
            {{ errors.quantity }}
          </span>
        </label>
        <label class="block">
          <span class="text-muted">Единица</span>
          <select
            v-model="form.unit"
            class="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2.5 outline-none focus:border-accent"
          >
            <option v-for="unit in units" :key="unit" :value="unit">{{ unit }}</option>
          </select>
        </label>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <label class="block">
          <span class="text-muted">Сумма строки, ₸</span>
          <input
            v-model="form.sum"
            inputmode="decimal"
            placeholder="0.00"
            class="mt-1 w-full rounded-lg border border-line px-3 py-2.5 tabular-nums outline-none focus:border-accent"
          />
          <span v-if="errors.sum" class="mt-1 block text-xs text-danger">{{ errors.sum }}</span>
        </label>
        <label class="block">
          <span class="text-muted">Ставка налога, %</span>
          <input
            v-model="form.taxPercent"
            inputmode="numeric"
            class="mt-1 w-full rounded-lg border border-line px-3 py-2.5 tabular-nums outline-none focus:border-accent"
          />
          <span v-if="errors.taxPercent" class="mt-1 block text-xs text-danger">
            {{ errors.taxPercent }}
          </span>
        </label>
      </div>

      <p class="text-xs text-muted">Сумма — за всю строку, а не за единицу.</p>
      <p v-if="formError" class="text-danger">{{ formError }}</p>

      <div class="flex justify-end gap-3">
        <button
          type="button"
          class="rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection"
          @click="emit('close')"
        >
          Отмена
        </button>
        <button
          class="rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-hover"
        >
          Добавить
        </button>
      </div>
    </form>
  </AppModal>
</template>
