import { ref } from 'vue'
import { api, errorMessage } from '@/api/http'
import type { Cashbox, CashboxInput } from '@/api/types'

export function useCashboxes() {
  const cashboxes = ref<Cashbox[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      cashboxes.value = await api.get<Cashbox[]>('/cashboxes', { limit: 100 })
    } catch (e) {
      error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  async function create(input: CashboxInput): Promise<Cashbox> {
    const cashbox = await api.post<Cashbox>('/cashboxes', input)
    cashboxes.value.push(cashbox)
    return cashbox
  }

  return { cashboxes, loading, error, load, create }
}
