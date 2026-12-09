import { ref } from 'vue'
import { api, errorMessage } from '@/api/http'
import type { Shift } from '@/api/types'
import { cashboxPath } from '@/composables/useCurrentCashbox'

export const SHIFTS_PAGE_SIZE = 20

export function useShifts() {
  const shifts = ref<Shift[]>([])
  const hasNext = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(page: number) {
    loading.value = true
    error.value = null
    try {
      const list = await api.get<Shift[]>(cashboxPath('/shifts'), {
        limit: SHIFTS_PAGE_SIZE + 1,
        offset: page * SHIFTS_PAGE_SIZE,
      })
      hasNext.value = list.length > SHIFTS_PAGE_SIZE
      shifts.value = list.slice(0, SHIFTS_PAGE_SIZE)
    } catch (e) {
      error.value = errorMessage(e)
    } finally {
      loading.value = false
    }
  }

  return { shifts, hasNext, loading, error, load }
}
