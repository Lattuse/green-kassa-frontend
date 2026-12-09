<script setup lang="ts">
import { computed, ref } from 'vue'
import { errorMessage } from '@/api/http'
import type { Operation, Receipt, Report } from '@/api/types'
import CartSummary from '@/components/CartSummary.vue'
import CartTable from '@/components/CartTable.vue'
import CloseShiftModal from '@/components/CloseShiftModal.vue'
import PaymentModal from '@/components/PaymentModal.vue'
import ProductPicker from '@/components/ProductPicker.vue'
import ReceiptModal from '@/components/ReceiptModal.vue'
import ReportModal from '@/components/ReportModal.vue'
import { useCart } from '@/composables/useCart'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { formatDateTime, operationLabels } from '@/utils/format'
import { formatMoney } from '@/utils/money'

const { info, shift, openShift } = useCurrentCashbox()
const { operation, setOperation } = useCart()

const operations: Operation[] = [
  'OPERATION_SELL',
  'OPERATION_BUY',
  'OPERATION_SELL_RETURN',
  'OPERATION_BUY_RETURN',
]

const isReturn = computed(
  () => operation.value === 'OPERATION_SELL_RETURN' || operation.value === 'OPERATION_BUY_RETURN',
)

const paying = ref(false)
const receipt = ref<Receipt | null>(null)

function onPaid(value: Receipt) {
  paying.value = false
  receipt.value = value
}

const xReportOpen = ref(false)
const closingShift = ref(false)
const zReport = ref<Report | null>(null)

function onShiftClosed(report: Report) {
  closingShift.value = false
  zReport.value = report
}

const opening = ref(false)
const openError = ref<string | null>(null)

async function onOpenShift() {
  opening.value = true
  openError.value = null
  try {
    await openShift()
  } catch (e) {
    openError.value = errorMessage(e)
  } finally {
    opening.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-start justify-between">
      <div>
        <h1 class="text-3xl font-semibold">Рабочее место</h1>
        <p v-if="shift" class="mt-1 text-muted">
          Смена № {{ shift.id }} · открыта {{ formatDateTime(shift.opened_at) }}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <p v-if="info" class="text-muted tabular-nums">
          Наличные в кассе: {{ formatMoney(info.cashbox.cash_balance) }}
        </p>
        <template v-if="shift">
          <button
            class="rounded-lg border border-line bg-surface px-4 py-2.5 font-medium hover:bg-selection"
            @click="xReportOpen = true"
          >
            X-отчёт
          </button>
          <button
            class="rounded-lg border border-line bg-surface px-4 py-2.5 font-medium text-danger hover:bg-danger-soft"
            @click="closingShift = true"
          >
            Закрыть смену
          </button>
        </template>
      </div>
    </div>

    <div v-if="!shift" class="max-w-md space-y-4 rounded-xl border border-line bg-surface p-6">
      <h2 class="text-lg font-semibold">Смена закрыта</h2>
      <p class="text-muted">Откройте смену, чтобы пробивать чеки и проводить операции с деньгами.</p>
      <p v-if="openError" class="text-danger">{{ openError }}</p>
      <button
        :disabled="opening"
        class="rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-muted"
        @click="onOpenShift"
      >
        {{ opening ? 'Открываем…' : 'Открыть смену' }}
      </button>
    </div>

    <template v-else>
      <div class="grid grid-cols-4 gap-1 rounded-xl bg-disabled p-1">
        <button
          v-for="item in operations"
          :key="item"
          class="rounded-lg py-2.5 font-medium"
          :class="item === operation ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'"
          @click="setOperation(item)"
        >
          {{ operationLabels[item] }}
        </button>
      </div>

      <div v-if="isReturn" class="rounded-xl bg-surface p-10 text-center">
        <h2 class="text-lg font-semibold">{{ operationLabels[operation] }}</h2>
        <p class="mt-2 text-muted">Скоро: возврат по исходному чеку этой кассы.</p>
      </div>

      <div v-else class="grid grid-cols-[280px_1fr_320px] gap-4">
        <ProductPicker />
        <CartTable />
        <CartSummary @pay="paying = true" />
      </div>
    </template>

    <PaymentModal v-if="paying" @close="paying = false" @paid="onPaid" />
    <ReceiptModal v-if="receipt" :receipt="receipt" @close="receipt = null" />
    <ReportModal v-if="xReportOpen" @close="xReportOpen = false" />
    <CloseShiftModal v-if="closingShift" @close="closingShift = false" @closed="onShiftClosed" />
    <ReportModal v-if="zReport" :report="zReport" @close="zReport = null" />
  </div>
</template>
