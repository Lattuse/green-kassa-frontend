<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import { computed, onMounted } from 'vue'
import type { Receipt } from '@/api/types'
import AppModal from '@/components/AppModal.vue'
import { useCart } from '@/composables/useCart'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { PAYMENT_METHODS } from '@/composables/usePayment'
import { toReceiptView, useReceipt } from '@/composables/useReceipt'
import { formatDateTime, operationLabels, paymentLabels } from '@/utils/format'
import { formatMoney, formatQuantity } from '@/utils/money'

const props = defineProps<{ receipt: Receipt }>()
const emit = defineEmits<{ close: [] }>()

const { info } = useCurrentCashbox()
const { setOperation } = useCart()
const { data, loading, error, header, footer, paperWidth, load, print } = useReceipt()
const { copy, copied, isSupported } = useClipboard()

const view = computed(() => toReceiptView(data.value?.receipt ?? props.receipt))
const cashbox = computed(() => data.value?.cashbox ?? info.value?.cashbox ?? null)
const cashierName = computed(() =>
  info.value?.cashier.id === view.value.cashierId
    ? info.value.cashier.name
    : `ID ${view.value.cashierId}`,
)

onMounted(() => load(props.receipt.id))

function onNewOperation() {
  setOperation('OPERATION_SELL')
  emit('close')
}
</script>

<template>
  <AppModal title="Чек пробит" size="lg" @close="emit('close')">
    <template #subtitle>
      <p class="mt-1 text-muted">{{ operationLabels[view.operation] }} · чек № {{ view.id }}</p>
    </template>

    <div
      data-print
      class="mx-auto max-w-full rounded-xl bg-background px-6 py-5 font-mono text-xs leading-relaxed"
      :style="{ width: `calc(${paperWidth}ch + 3rem)` }"
    >
      <p v-if="header" class="mb-2 text-center whitespace-pre-line">{{ header }}</p>
      <template v-if="cashbox">
        <p class="text-center text-sm font-bold uppercase">{{ cashbox.name }}</p>
        <p v-if="cashbox.address" class="text-center">{{ cashbox.address }}</p>
        <p class="text-center">{{ cashbox.serial_number }}</p>
      </template>
      <p class="my-3 border border-ink py-1 text-center font-bold">Учебный чек — не фискальный</p>

      <div class="space-y-0.5 border-t border-dashed border-ink/40 py-2">
        <p class="flex justify-between gap-2">
          <span>Чек № {{ view.id }}</span><span>{{ operationLabels[view.operation] }}</span>
        </p>
        <p class="flex justify-between gap-2">
          <span>{{ formatDateTime(view.createdAt) }}</span><span>Смена № {{ view.shiftId }}</span>
        </p>
        <p>Кассир: {{ cashierName }}</p>
      </div>

      <div class="space-y-1.5 border-t border-dashed border-ink/40 py-2">
        <div v-for="item in view.items" :key="item.id">
          <p>{{ item.title }}</p>
          <p class="flex justify-between gap-2">
            <span>{{ formatQuantity(item.quantity) }} {{ item.unit }}</span>
            <span class="font-bold">{{ formatMoney(item.sum) }}</span>
          </p>
        </div>
      </div>

      <div class="space-y-0.5 border-t border-dashed border-ink/40 py-2">
        <p v-if="view.discount > 0 || view.markup > 0" class="flex justify-between gap-2">
          <span>Скидки / наценки</span>
          <span>{{ formatMoney(view.discount) }} / {{ formatMoney(view.markup) }}</span>
        </p>
        <p class="flex justify-between gap-2 py-1 text-base font-bold">
          <span>ИТОГО</span><span>{{ formatMoney(view.total) }}</span>
        </p>
        <template v-for="method in PAYMENT_METHODS" :key="method">
          <p v-if="view.payment[method] > 0" class="flex justify-between gap-2">
            <span>{{ paymentLabels[method] }}</span><span>{{ formatMoney(view.payment[method]) }}</span>
          </p>
        </template>
        <template v-if="view.showChange">
          <p class="flex justify-between gap-2">
            <span>Получено наличными</span><span>{{ formatMoney(view.tendered) }}</span>
          </p>
          <p class="flex justify-between gap-2">
            <span>Сдача</span><span>{{ formatMoney(view.change) }}</span>
          </p>
        </template>
      </div>

      <div class="border-t border-dashed border-ink/40 pt-2 text-center">
        <p class="break-all">ФП: {{ view.fiscalMark }}</p>
        <p v-if="footer" class="mt-2 whitespace-pre-line">{{ footer }}</p>
      </div>
    </div>

    <p v-if="loading" class="mt-3 text-center text-xs text-muted">Загружаем печатную форму…</p>
    <p v-else-if="error" class="mt-3 rounded-lg bg-danger-soft p-3 text-danger">
      Не удалось загрузить печатную форму: {{ error }}
      <button class="ml-2 underline" @click="load(view.id)">Повторить</button>
    </p>

    <div class="mt-5 grid grid-cols-2 gap-3">
      <button
        class="rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection"
        @click="print"
      >
        Печать
      </button>
      <button
        class="rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-hover"
        @click="onNewOperation"
      >
        Новая операция
      </button>
      <button
        v-if="isSupported"
        class="col-span-2 rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection"
        @click="copy(view.fiscalMark)"
      >
        {{ copied ? 'Скопировано' : 'Копировать фискальный признак' }}
      </button>
    </div>
  </AppModal>
</template>
