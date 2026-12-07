<script setup lang="ts">
import { ref } from 'vue'
import { useCart } from '@/composables/useCart'
import { operationLabels, plural } from '@/utils/format'
import { formatMoney, MAX_AMOUNT, parseMoney, toTenge } from '@/utils/money'

const emit = defineEmits<{ pay: [] }>()

const {
  operation,
  lines,
  discount,
  markup,
  itemsSum,
  linesTotal,
  total,
  problem,
  canPay,
  setDiscount,
  setMarkup,
} = useCart()

const errors = ref<Record<'discount' | 'markup', string | null>>({ discount: null, markup: null })
const amountHint = `От 0 до ${formatMoney(MAX_AMOUNT)}, до двух знаков после точки`

function onAdjustment(field: 'discount' | 'markup', event: Event) {
  const input = event.target as HTMLInputElement
  const value = input.value.trim() === '' ? 0 : parseMoney(input.value)
  const set = field === 'discount' ? setDiscount : setMarkup
  const ok = value !== null && set(value)
  errors.value[field] = ok ? null : amountHint
  input.value = toTenge(field === 'discount' ? discount.value : markup.value)
}
</script>

<template>
  <section class="flex flex-col rounded-xl bg-surface p-5">
    <h2 class="text-lg font-semibold">Итог</h2>

    <dl class="mt-5 space-y-2">
      <div class="flex justify-between gap-4">
        <dt class="text-muted">Сумма позиций</dt>
        <dd class="font-medium tabular-nums">{{ formatMoney(itemsSum) }}</dd>
      </div>
      <div v-if="linesTotal !== itemsSum" class="flex justify-between gap-4">
        <dt class="text-muted">Скидки и наценки строк</dt>
        <dd class="tabular-nums">
          {{ linesTotal > itemsSum ? '+' : '' }}{{ formatMoney(linesTotal - itemsSum) }}
        </dd>
      </div>
    </dl>

    <label class="mt-5 block">
      <span class="text-muted">Скидка на чек, ₸</span>
      <input
        :value="toTenge(discount)"
        inputmode="decimal"
        class="mt-2 w-full rounded-lg border border-line px-3 py-2.5 tabular-nums outline-none focus:border-accent"
        @change="onAdjustment('discount', $event)"
      />
      <span v-if="errors.discount" class="mt-1 block text-xs text-danger">{{ errors.discount }}</span>
    </label>

    <label class="mt-4 block">
      <span class="text-muted">Наценка на чек, ₸</span>
      <input
        :value="toTenge(markup)"
        inputmode="decimal"
        class="mt-2 w-full rounded-lg border border-line px-3 py-2.5 tabular-nums outline-none focus:border-accent"
        @change="onAdjustment('markup', $event)"
      />
      <span v-if="errors.markup" class="mt-1 block text-xs text-danger">{{ errors.markup }}</span>
    </label>

    <div class="mt-6 border-t border-line pt-5">
      <p class="text-muted">К оплате</p>
      <p class="mt-2 text-4xl font-semibold break-all tabular-nums">{{ formatMoney(total) }}</p>
      <p v-if="problem" class="mt-2 text-danger">{{ problem }}</p>
    </div>

    <button
      :disabled="!canPay"
      class="mt-6 w-full rounded-lg bg-accent px-4 py-3 font-medium text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-muted"
      @click="emit('pay')"
    >
      Перейти к оплате →
    </button>
    <p class="mt-3 text-xs text-muted">Смешанная оплата доступна на следующем шаге.</p>

    <p class="mt-auto pt-6 text-xs text-muted">
      {{ operationLabels[operation] }} · {{ lines.length }}
      {{ plural(lines.length, ['позиция', 'позиции', 'позиций']) }}
    </p>
  </section>
</template>
