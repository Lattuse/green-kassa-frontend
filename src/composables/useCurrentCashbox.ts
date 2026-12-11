import { useLocalStorage } from '@vueuse/core'
import { readonly, ref } from 'vue'
import { api, errorMessage } from '@/api/http'
import type { Info, Report, Shift } from '@/api/types'

function readCashboxId(value: string): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

const cashboxId = useLocalStorage<number | null>('greekassa.cashboxId', null, {
  serializer: { read: readCashboxId, write: (v) => (v === null ? '' : String(v)) },
})
const info = ref<Info | null>(null)
const shift = ref<Shift | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

export function cashboxPath(path: string): string {
  if (cashboxId.value === null) throw new Error('Касса не выбрана')
  return `/cashboxes/${cashboxId.value}${path}`
}

export function useCurrentCashbox() {
  function select(id: number) {
    cashboxId.value = id
  }

  function reset() {
    cashboxId.value = null
    info.value = null
    shift.value = null
  }

  async function load() {
    loading.value = true
    error.value = null
    try {
      const [infoData, shiftData] = await Promise.all([
        api.get<Info>(cashboxPath('/info')),
        api.get<Shift | null>(cashboxPath('/shifts/current')),
      ])
      info.value = infoData
      shift.value = shiftData
    } catch (e) {
      error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  async function refreshInfo() {
    info.value = await api.get<Info>(cashboxPath('/info'))
  }

  async function openShift() {
    shift.value = await api.post<Shift>(cashboxPath('/shifts/open'))
  }

  async function closeShift(): Promise<Report> {
    const report = await api.post<Report>(cashboxPath('/shifts/close'))
    shift.value = null
    return report
  }

  function cashierName(id: number): string {
    return info.value?.cashier.id === id ? info.value.cashier.name : `ID ${id}`
  }

  return {
    cashboxId: readonly(cashboxId),
    info: readonly(info),
    shift: readonly(shift),
    loading: readonly(loading),
    error: readonly(error),
    select,
    reset,
    load,
    refreshInfo,
    openShift,
    closeShift,
    cashierName,
  }
}
