import { ref } from 'vue'
import { ApiError, api, errorMessage } from '@/api/http'
import type { OperationTotal, Report, ReportOperation, Tiyn } from '@/api/types'
import { cashboxPath } from '@/composables/useCurrentCashbox'

export const REPORT_OPERATIONS: ReportOperation[] = ['sell', 'buy', 'sell_return', 'buy_return']

export interface ReportView {
  title: string
  totals: OperationTotal[]
  receiptsCount: number
  balance: Tiyn
  balanceLabel: string
  isEmpty: boolean
}

export function toReportView(report: Report): ReportView {
  const totals = REPORT_OPERATIONS.map(
    (operation) =>
      report.totals.find((item) => item.operation === operation) ?? {
        operation,
        count: 0,
        total: 0,
        cash: 0,
        card: 0,
        mobile: 0,
      },
  )
  const isZ = report.type === 'Z'
  return {
    title: `${report.type}-отчёт`,
    totals,
    receiptsCount: totals.reduce((acc, item) => acc + item.count, 0),
    balance: isZ ? (report.shift.closing_balance ?? report.cash_balance) : report.cash_balance,
    balanceLabel: isZ ? 'Конечный остаток' : 'Текущий остаток',
    isEmpty: report.cashiers.length === 0 && report.taxes.length === 0,
  }
}

export function useReport() {
  const data = ref<Report | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(shiftId?: number) {
    loading.value = true
    error.value = null
    try {
      data.value =
        shiftId === undefined
          ? await api.get<Report>(cashboxPath('/reports/x'))
          : await api.get<Report>(cashboxPath('/reports/z'), { shift_id: shiftId })
    } catch (e) {
      const noShift = shiftId === undefined && e instanceof ApiError && e.status === 409
      error.value = noShift ? 'Нет открытой смены' : errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  function set(report: Report) {
    data.value = report
    error.value = null
  }

  function print() {
    window.print()
  }

  return { data, loading, error, load, set, print }
}
