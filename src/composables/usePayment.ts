import { computed, ref } from 'vue'
import { api, ApiError, errorMessage } from '@/api/http'
import type { Operation, Payment, PaymentMethod, Receipt, ReceiptInput, Tiyn } from '@/api/types'
import { isValidAmount, useCart } from '@/composables/useCart'
import { cashboxPath, useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { formatMoney, formatQuantity, MAX_AMOUNT, parseMoney, toTenge } from '@/utils/money'

export const PAYMENT_METHODS: PaymentMethod[] = ['cash', 'card', 'mobile']

export const INCOME_OPERATIONS: Operation[] = ['OPERATION_SELL', 'OPERATION_BUY_RETURN']

export type PaymentStatus = 'less' | 'more' | 'exact'

type Field = PaymentMethod | 'tendered'

const AMOUNT_HINT = `От 0 до ${formatMoney(MAX_AMOUNT)}, до двух знаков после точки`

function parseAmount(input: string, empty: Tiyn): Tiyn | null {
  if (input.trim() === '') return empty
  const value = parseMoney(input)
  return value !== null && isValidAmount(value) ? value : null
}

export function usePayment() {
  const { operation, lines, discount, markup, total, canPay, clear } = useCart()
  const { info, refreshInfo } = useCurrentCashbox()

  const inputs = ref<Record<Field, string>>({
    cash: toTenge(total.value),
    card: '',
    mobile: '',
    tendered: '',
  })
  const submitting = ref(false)
  const error = ref<string | null>(null)
  const uncertain = ref(false)

  const amounts = computed<Record<PaymentMethod, Tiyn | null>>(() => ({
    cash: parseAmount(inputs.value.cash, 0),
    card: parseAmount(inputs.value.card, 0),
    mobile: parseAmount(inputs.value.mobile, 0),
  }))

  const cash = computed(() => amounts.value.cash ?? 0)
  const paid = computed(() =>
    PAYMENT_METHODS.reduce((acc, method) => acc + (amounts.value[method] ?? 0), 0),
  )
  const remaining = computed(() => total.value - paid.value)
  const status = computed<PaymentStatus>(() => {
    if (remaining.value > 0) return 'less'
    if (remaining.value < 0) return 'more'
    return 'exact'
  })

  const hasChange = computed(() => INCOME_OPERATIONS.includes(operation.value))
  const showTendered = computed(() => hasChange.value && cash.value > 0)
  const tendered = computed(() => parseAmount(inputs.value.tendered, cash.value))
  const change = computed(() =>
    showTendered.value && tendered.value !== null ? Math.max(tendered.value - cash.value, 0) : 0,
  )

  const cashShortage = computed(
    () => !hasChange.value && info.value !== null && cash.value > info.value.cashbox.cash_balance,
  )

  const fieldErrors = computed(() => {
    const errors: Partial<Record<Field, string>> = {}
    for (const method of PAYMENT_METHODS) {
      if (amounts.value[method] === null) errors[method] = AMOUNT_HINT
    }
    if (showTendered.value) {
      if (tendered.value === null) errors.tendered = AMOUNT_HINT
      else if (tendered.value < cash.value) errors.tendered = 'Получено меньше, чем оплата наличными'
    }
    return errors
  })

  const canSubmit = computed(
    () =>
      canPay.value &&
      status.value === 'exact' &&
      Object.keys(fieldErrors.value).length === 0 &&
      !submitting.value,
  )

  function payAll(method: PaymentMethod) {
    for (const item of PAYMENT_METHODS) {
      inputs.value[item] = item === method ? toTenge(total.value) : ''
    }
    inputs.value.tendered = ''
  }

  function buildBody(): ReceiptInput {
    const payment: Payment = {}
    for (const method of PAYMENT_METHODS) {
      const amount = amounts.value[method] ?? 0
      if (amount > 0) payment[method] = toTenge(amount)
    }

    const body: ReceiptInput = {
      operation: operation.value,
      items: lines.value.map((line) => ({
        ...(line.productId !== null
          ? { product_id: line.productId }
          : { title: line.title, unit: line.unit, tax_percent: line.taxPercent }),
        quantity: formatQuantity(line.quantity),
        sum: toTenge(line.sum),
        ...(line.discount > 0 ? { discount: toTenge(line.discount) } : {}),
        ...(line.markup > 0 ? { markup: toTenge(line.markup) } : {}),
      })),
      total_sum: toTenge(total.value),
      payment,
    }
    if (showTendered.value && tendered.value !== null && tendered.value > cash.value) {
      body.tendered = toTenge(tendered.value)
    }
    if (discount.value > 0) body.discount = toTenge(discount.value)
    if (markup.value > 0) body.markup = toTenge(markup.value)
    return body
  }

  async function submit(): Promise<Receipt | null> {
    if (!canSubmit.value) return null
    submitting.value = true
    error.value = null
    uncertain.value = false
    try {
      const receipt = await api.post<Receipt>(cashboxPath('/receipts'), buildBody())
      clear()
      refreshInfo().catch(() => {})
      return receipt
    } catch (e) {
      error.value = errorMessage(e)
      uncertain.value = !(e instanceof ApiError) || e.status === 0 || e.status >= 500
      return null
    } finally {
      submitting.value = false
    }
  }

  return {
    inputs,
    amounts,
    paid,
    remaining,
    status,
    hasChange,
    showTendered,
    cash,
    change,
    cashShortage,
    fieldErrors,
    canSubmit,
    submitting,
    error,
    uncertain,
    payAll,
    submit,
  }
}
