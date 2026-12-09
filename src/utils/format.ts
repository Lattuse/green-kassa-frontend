import type { Operation, PaymentMethod, ReportOperation } from '@/api/types'

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    timeZone: 'Asia/Qyzylorda',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

export const operationLabels: Record<Operation, string> = {
  OPERATION_SELL: 'Продажа',
  OPERATION_BUY: 'Покупка',
  OPERATION_SELL_RETURN: 'Возврат продажи',
  OPERATION_BUY_RETURN: 'Возврат покупки',
}

export const reportOperationLabels: Record<ReportOperation, string> = {
  sell: 'Продажа',
  buy: 'Покупка',
  sell_return: 'Возврат продажи',
  buy_return: 'Возврат покупки',
}

export const paymentLabels: Record<PaymentMethod, string> = {
  cash: 'Наличные',
  card: 'Карта',
  mobile: 'Мобильная оплата',
}
