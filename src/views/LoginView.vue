<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { errorMessage } from '@/api/http'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { login } = useAuth()

const form = ref({ login: '', password: '' })
const showPassword = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)

async function submit() {
  loading.value = true
  error.value = null
  try {
    await login(form.value.login.trim(), form.value.password)
    await router.push('/')
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="grid min-h-screen grid-cols-1 gap-6 p-6 lg:grid-cols-2">
    <section class="hidden flex-col justify-center rounded-2xl bg-surface-dark p-12 text-on-dark lg:flex">
      <p class="text-xs font-medium tracking-widest uppercase">Управление продажами</p>
      <h1 class="mt-8 text-5xl leading-tight font-semibold text-white">Уверенно<br />за кассой.</h1>
      <p class="mt-6 max-w-md text-base">
        Все кассовые операции — в одном понятном рабочем пространстве.
      </p>
    </section>

    <section class="flex items-center justify-center">
      <form class="w-full max-w-md space-y-5" @submit.prevent="submit">
        <div>
          <h2 class="text-3xl font-semibold">Добро пожаловать</h2>
          <p class="mt-2 text-muted">Войдите, чтобы открыть рабочее место кассира.</p>
        </div>

        <label class="block space-y-1.5">
          <span class="text-muted">Логин</span>
          <input
            v-model="form.login"
            required
            autocomplete="username"
            class="w-full rounded-lg border border-line bg-surface px-3 py-2.5 outline-none focus:border-accent"
          />
        </label>

        <label class="block space-y-1.5">
          <span class="text-muted">Пароль</span>
          <div class="flex rounded-lg border border-line bg-surface focus-within:border-accent">
            <input
              v-model="form.password"
              required
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              class="w-full rounded-lg px-3 py-2.5 outline-none"
            />
            <button type="button" class="px-3 text-muted" @click="showPassword = !showPassword">
              {{ showPassword ? 'Скрыть' : 'Показать' }}
            </button>
          </div>
        </label>

        <p v-if="error" class="rounded-lg bg-danger-soft px-3 py-2 text-danger">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-lg bg-accent py-3 font-medium text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-muted"
        >
          {{ loading ? 'Входим…' : 'Войти' }}
        </button>
      </form>
    </section>
  </div>
</template>
