import { useDebounceFn } from '@vueuse/core'
import { ref, watch } from 'vue'
import { api, errorMessage } from '@/api/http'
import type { Product } from '@/api/types'
import { cashboxPath } from '@/composables/useCurrentCashbox'

export function useProducts() {
  const query = ref('')
  const results = ref<Product[]>([])
  const searching = ref(false)
  const searchError = ref<string | null>(null)

  const fast = ref<Product[]>([])
  const fastLoading = ref(false)
  const fastError = ref<string | null>(null)

  let lastSearch = 0

  async function search() {
    const q = query.value.trim()
    if (!q) return
    const id = ++lastSearch
    searching.value = true
    searchError.value = null
    try {
      const data = await api.get<Product[]>(cashboxPath('/products'), { q })
      if (id === lastSearch) results.value = data
    } catch (e) {
      if (id === lastSearch) searchError.value = errorMessage(e)
    } finally {
      if (id === lastSearch) searching.value = false
    }
  }

  const debouncedSearch = useDebounceFn(search, 300)

  watch(query, (value) => {
    lastSearch++
    searchError.value = null
    searching.value = value.trim() !== ''
    if (!searching.value) results.value = []
    debouncedSearch()
  })

  async function loadFast() {
    fastLoading.value = true
    fastError.value = null
    try {
      fast.value = await api.get<Product[]>(cashboxPath('/products'), { fast: true })
    } catch (e) {
      fastError.value = errorMessage(e)
    } finally {
      fastLoading.value = false
    }
  }

  return { query, results, searching, searchError, search, fast, fastLoading, fastError, loadFast }
}
