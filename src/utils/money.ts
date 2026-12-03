import type { Tenge, Tiyn } from '@/api/types'

const NBSP = '\u00A0'

export const MAX_AMOUNT: Tiyn = 1_000_000_000_000
export const MAX_QUANTITY = 1_000_000_000

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
}

export function formatMoney(tiyn: Tiyn, withCurrency = true): string {
  const sign = tiyn < 0 ? '−' : ''
  const abs = Math.abs(Math.trunc(tiyn))
  const whole = groupThousands(String(Math.floor(abs / 100)))
  const cents = String(abs % 100).padStart(2, '0')
  return `${sign}${whole}.${cents}${withCurrency ? `${NBSP}₸` : ''}`
}

export function parseMoney(input: string): Tiyn | null {
  const clean = input.replace(/[\s\u00A0]/g, '').replace(',', '.')
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(clean)
  if (!match) return null
  const whole = Number(match[1])
  const cents = Number((match[2] ?? '').padEnd(2, '0'))
  return whole * 100 + cents
}

export function toTenge(tiyn: Tiyn): string {
  return formatMoney(tiyn, false).replaceAll(NBSP, '').replace('−', '-')
}

export function fromTenge(value: Tenge): Tiyn {
  if (typeof value === 'number') return Math.round(value * 100)
  return parseMoney(value) ?? 0
}

export function parseQuantity(input: string): number | null {
  const clean = input.replace(/\s/g, '').replace(',', '.')
  const match = /^(\d+)(?:\.(\d{1,3}))?$/.exec(clean)
  if (!match) return null
  return Number(match[1]) * 1000 + Number((match[2] ?? '').padEnd(3, '0'))
}

export function formatQuantity(thousandths: number): string {
  const whole = Math.floor(thousandths / 1000)
  const rest = String(thousandths % 1000).padStart(3, '0')
  return `${whole}.${rest}`
}

export function lineTotal(priceTiyn: Tiyn, quantityThousandths: number): Tiyn {
  return Math.round((priceTiyn * quantityThousandths) / 1000)
}
