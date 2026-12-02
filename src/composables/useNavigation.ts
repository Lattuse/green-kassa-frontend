import { readonly, ref } from 'vue'

export const pages = [
  { id: 'checkout', title: 'Касса' },
  { id: 'receipts', title: 'Чеки' },
  { id: 'shifts', title: 'Смены и отчёты' },
  { id: 'products', title: 'Товары' },
  { id: 'settings', title: 'Настройки' },
] as const

export type PageId = (typeof pages)[number]['id']

function readHash(): PageId {
  const hash = window.location.hash.slice(1)
  return pages.find((p) => p.id === hash)?.id ?? 'checkout'
}

const page = ref<PageId>(readHash())
window.addEventListener('hashchange', () => {
  page.value = readHash()
})

export function useNavigation() {
  function go(id: PageId) {
    window.location.hash = id
  }

  return { page: readonly(page), go }
}
