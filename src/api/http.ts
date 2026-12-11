import { StorageSerializers, useLocalStorage } from '@vueuse/core'
import type { Tokens } from './types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

export const tokens = useLocalStorage<Tokens | null>('greekassa.tokens', null, {
  serializer: StorageSerializers.object,
})

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type Query = Record<string, string | number | boolean | null | undefined>

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Query
  auth?: boolean
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(API_URL + path)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (options.auth !== false && tokens.value) {
    headers.Authorization = `Bearer ${tokens.value.access_token}`
  }

  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError(0, 'Нет связи с сервером')
  }
}

async function readError(response: Response): Promise<ApiError> {
  try {
    const body = await response.json()
    return new ApiError(response.status, body?.error?.message ?? 'Ошибка сервера')
  } catch {
    return new ApiError(response.status, 'Ошибка сервера')
  }
}

let refreshPromise: Promise<boolean> | null = null

function refreshTokens(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = tokens.value?.refresh_token
      if (!refreshToken) return false

      const response = await send('/auth/refresh', {
        method: 'POST',
        body: { refresh_token: refreshToken },
        auth: false,
      })
      if (!response.ok) return false

      const body = await response.json()
      tokens.value = body.data
      return true
    })()
      .catch(() => false)
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const usedAccessToken = tokens.value?.access_token
  let response = await send(path, options)

  if (response.status === 401 && options.auth !== false) {
    const alreadyRefreshed =
      tokens.value !== null && tokens.value.access_token !== usedAccessToken
    const refreshed = alreadyRefreshed || (await refreshTokens())

    if (!refreshed) {
      tokens.value = null
      throw await readError(response)
    }
    response = await send(path, options)
  }

  if (!response.ok) throw await readError(response)

  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text).data as T
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>(path, { query }),
  post: <T>(path: string, body?: unknown, options: Omit<RequestOptions, 'method' | 'body'> = {}) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Что-то пошло не так'
}
