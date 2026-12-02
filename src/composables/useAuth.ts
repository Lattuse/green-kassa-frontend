import { computed, readonly, ref } from 'vue'
import { api, tokens } from '@/api/http'
import type { Cashier, Tokens } from '@/api/types'

const cashier = ref<Cashier | null>(null)

export function useAuth() {
  const isAuthenticated = computed(() => tokens.value !== null)

  async function login(login: string, password: string) {
    tokens.value = await api.post<Tokens>('/auth/login', { login, password }, { auth: false })
    await loadProfile()
  }

  async function loadProfile() {
    cashier.value = await api.get<Cashier>('/profile')
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } catch {
    } finally {
      tokens.value = null
      cashier.value = null
    }
  }

  return {
    isAuthenticated,
    cashier: readonly(cashier),
    login,
    loadProfile,
    logout,
  }
}
