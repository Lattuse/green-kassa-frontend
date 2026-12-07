import { computed, ref } from 'vue'
import { api, errorMessage } from '@/api/http'
import type { Operation, PaymentMethod, Receipt, ReceiptPrint, Tiyn } from '@/api/types'
import { INCOME_OPERATIONS } from '@/composables/usePayment'
import { cashboxPath } from '@/composables/useCurrentCashbox'
import { fromTenge, parseQuantity } from '@/utils/money'

export interface ReceiptLineView {
  id: number
  title: string
  unit: string
  quantity: number
  sum: Tiyn
}

export interface ReceiptView {
  id: number
  shiftId: number
  cashierId: number
  operation: Operation
  createdAt: string
  fiscalMark: string
  items: ReceiptLineView[]
  discount: Tiyn
  markup: Tiyn
  total: Tiyn
  payment: Record<PaymentMethod, Tiyn>
  tendered: Tiyn
  change: Tiyn
  showChange: boolean
}

export function toReceiptView(receipt: Receipt): ReceiptView {
  const items = receipt.items ?? []
  const payment = {
    cash: fromTenge(receipt.payment.cash ?? 0),
    card: fromTenge(receipt.payment.card ?? 0),
    mobile: fromTenge(receipt.payment.mobile ?? 0),
  }
  return {
    id: receipt.id,
    shiftId: receipt.shift_id,
    cashierId: receipt.cashier_id,
    operation: receipt.operation,
    createdAt: receipt.created_at,
    fiscalMark: receipt.fiscal_mark,
    items: items.map((item) => ({
      id: item.id,
      title: item.title,
      unit: item.unit,
      quantity: parseQuantity(String(item.quantity)) ?? 0,
      sum: fromTenge(item.sum),
    })),
    discount: items.reduce((acc, item) => acc + fromTenge(item.discount), 0),
    markup: items.reduce((acc, item) => acc + fromTenge(item.markup), 0),
    total: fromTenge(receipt.total_sum),
    payment,
    tendered: fromTenge(receipt.tendered),
    change: fromTenge(receipt.change),
    showChange: INCOME_OPERATIONS.includes(receipt.operation) && payment.cash > 0,
  }
}

export function useReceipt() {
  const data = ref<ReceiptPrint | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const header = computed(() => data.value?.text[0] ?? '')
  const footer = computed(() => data.value?.text.at(-1) ?? '')
  const paperWidth = computed(() => data.value?.paper_width ?? 32)

  async function load(id: number) {
    loading.value = true
    error.value = null
    try {
      data.value = await api.get<ReceiptPrint>(cashboxPath(`/receipts/${id}/print`))
    } catch (e) {
      error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  function print() {
    window.print()
  }

  return { data, loading, error, header, footer, paperWidth, load, print }
}
