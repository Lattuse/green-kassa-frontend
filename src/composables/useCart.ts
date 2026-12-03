import { computed, readonly, ref } from 'vue'
import type { Operation, Product, Tiyn } from '@/api/types'
import { formatMoney, lineTotal, MAX_AMOUNT, MAX_QUANTITY } from '@/utils/money'

export interface CartLine {
  key: number
  productId: number | null
  title: string
  unit: string
  taxPercent: number
  price: Tiyn | null
  quantity: number
  sum: Tiyn
  discount: Tiyn
  markup: Tiyn
}

export interface FreeItem {
  title: string
  quantity: number
  sum: Tiyn
  unit: string
  taxPercent: number
}

export const MAX_LINES = 100

const operation = ref<Operation>('OPERATION_SELL')
const lines = ref<CartLine[]>([])
const discount = ref<Tiyn>(0)
const markup = ref<Tiyn>(0)
let nextKey = 1

export function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY
}

export function isValidAmount(amount: Tiyn): boolean {
  return Number.isInteger(amount) && amount >= 0 && amount <= MAX_AMOUNT
}

export function isValidLineSum(sum: Tiyn): boolean {
  return isValidAmount(sum) && sum > 0
}

export function isValidTaxPercent(percent: number): boolean {
  return Number.isInteger(percent) && percent >= 0 && percent <= 100
}

export function lineResult(line: CartLine): Tiyn {
  return line.sum - line.discount + line.markup
}

function findLine(key: number): CartLine | undefined {
  return lines.value.find((line) => line.key === key)
}

export function useCart() {
  const itemsSum = computed(() => lines.value.reduce((acc, line) => acc + line.sum, 0))
  const linesTotal = computed(() => lines.value.reduce((acc, line) => acc + lineResult(line), 0))
  const total = computed(() => linesTotal.value - discount.value + markup.value)
  const isFull = computed(() => lines.value.length >= MAX_LINES)

  const problem = computed<string | null>(() => {
    if (lines.value.length === 0) return null
    if (lines.value.some((line) => lineResult(line) < 0)) return 'Скидка на строку больше её суммы'
    if (lines.value.some((line) => lineResult(line) > MAX_AMOUNT)) {
      return `Итог строки больше ${formatMoney(MAX_AMOUNT)}`
    }
    if (total.value <= 0) return 'Сумма к оплате должна быть больше нуля'
    if (total.value > MAX_AMOUNT) return `Сумма к оплате больше ${formatMoney(MAX_AMOUNT)}`
    return null
  })

  const canPay = computed(() => lines.value.length > 0 && problem.value === null)

  function setOperation(value: Operation) {
    operation.value = value
  }

  function addProduct(product: Product): string | null {
    const existing = lines.value.find((line) => line.productId === product.id)
    if (existing) {
      return setQuantity(existing.key, existing.quantity + 1000)
        ? null
        : `«${product.name}»: превышено количество или сумма строки`
    }
    if (isFull.value) return `В чеке не больше ${MAX_LINES} строк`
    lines.value.push({
      key: nextKey++,
      productId: product.id,
      title: product.name,
      unit: product.unit,
      taxPercent: product.tax_percent,
      price: product.price,
      quantity: 1000,
      sum: product.price,
      discount: 0,
      markup: 0,
    })
    return null
  }

  function addFree(item: FreeItem): string | null {
    if (isFull.value) return `В чеке не больше ${MAX_LINES} строк`
    const title = item.title.trim()
    if (
      !title ||
      !isValidQuantity(item.quantity) ||
      !isValidLineSum(item.sum) ||
      !isValidTaxPercent(item.taxPercent)
    ) {
      return 'Проверьте поля позиции'
    }
    lines.value.push({
      key: nextKey++,
      productId: null,
      title,
      unit: item.unit,
      taxPercent: item.taxPercent,
      price: null,
      quantity: item.quantity,
      sum: item.sum,
      discount: 0,
      markup: 0,
    })
    return null
  }

  function setQuantity(key: number, quantity: number): boolean {
    const line = findLine(key)
    if (!line || !isValidQuantity(quantity)) return false
    const sum = line.price === null ? line.sum : lineTotal(line.price, quantity)
    if (!isValidAmount(sum)) return false
    line.quantity = quantity
    line.sum = sum
    return true
  }

  function setLineSum(key: number, sum: Tiyn): boolean {
    const line = findLine(key)
    if (!line || line.price !== null || !isValidLineSum(sum)) return false
    line.sum = sum
    return true
  }

  function setLineDiscount(key: number, value: Tiyn): boolean {
    const line = findLine(key)
    if (!line || !isValidAmount(value)) return false
    line.discount = value
    return true
  }

  function setLineMarkup(key: number, value: Tiyn): boolean {
    const line = findLine(key)
    if (!line || !isValidAmount(value)) return false
    line.markup = value
    return true
  }

  function setDiscount(value: Tiyn): boolean {
    if (!isValidAmount(value)) return false
    discount.value = value
    return true
  }

  function setMarkup(value: Tiyn): boolean {
    if (!isValidAmount(value)) return false
    markup.value = value
    return true
  }

  function remove(key: number) {
    lines.value = lines.value.filter((line) => line.key !== key)
  }

  function clear() {
    lines.value = []
    discount.value = 0
    markup.value = 0
  }

  return {
    operation: readonly(operation),
    lines: readonly(lines),
    discount: readonly(discount),
    markup: readonly(markup),
    itemsSum,
    linesTotal,
    total,
    isFull,
    problem,
    canPay,
    setOperation,
    addProduct,
    addFree,
    setQuantity,
    setLineSum,
    setLineDiscount,
    setLineMarkup,
    setDiscount,
    setMarkup,
    remove,
    clear,
  }
}
