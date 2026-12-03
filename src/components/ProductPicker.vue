<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Product } from '@/api/types'
import FreeItemModal from '@/components/FreeItemModal.vue'
import { MAX_LINES, useCart } from '@/composables/useCart'
import { useProducts } from '@/composables/useProducts'
import { formatMoney } from '@/utils/money'

const { query, results, searching, searchError, search, fast, fastLoading, fastError, loadFast } =
  useProducts()
const { isFull, addProduct } = useCart()

const showFree = ref(false)
const addError = ref<string | null>(null)

function add(product: Product) {
  addError.value = addProduct(product)
}

function onEnter() {
  const [product] = results.value
  if (searching.value || results.value.length !== 1 || !product) return
  add(product)
  if (!addError.value) query.value = ''
}

onMounted(loadFast)
</script>

<template>
  <section class="flex flex-col rounded-xl bg-surface p-5">
    <h2 class="text-lg font-semibold">Добавить товар</h2>

    <label class="mt-4 block">
      <span class="text-muted">Название или точный штрихкод</span>
      <input
        v-model="query"
        type="search"
        placeholder="Поиск товара…"
        class="mt-2 w-full rounded-lg border border-line px-3 py-2.5 outline-none focus:border-accent"
        @keydown.enter="onEnter"
      />
    </label>

    <div v-if="query.trim()" class="mt-3">
      <p v-if="searching" class="text-muted">Ищем…</p>
      <div v-else-if="searchError" class="rounded-lg bg-danger-soft p-3 text-danger">
        {{ searchError }}
        <button class="ml-1 underline" @click="search">Повторить</button>
      </div>
      <p v-else-if="results.length === 0" class="text-muted">Ничего не найдено</p>
      <ul v-else class="max-h-72 space-y-1 overflow-y-auto">
        <li v-for="product in results" :key="product.id">
          <button
            class="w-full rounded-lg px-3 py-2 text-left hover:bg-selection"
            @click="add(product)"
          >
            <span class="block font-medium">{{ product.name }}</span>
            <span class="block text-xs text-muted tabular-nums">
              {{ formatMoney(product.price) }} / {{ product.unit }} · налог
              {{ product.tax_percent }}%<template v-if="product.barcode">
                · {{ product.barcode }}</template
              >
            </span>
          </button>
        </li>
      </ul>
    </div>

    <h3 class="mt-6 mb-3 text-xs font-semibold text-muted uppercase">Быстрые товары</h3>
    <p v-if="fastLoading" class="text-muted">Загрузка…</p>
    <div v-else-if="fastError" class="rounded-lg bg-danger-soft p-3 text-danger">
      {{ fastError }}
      <button class="ml-1 underline" @click="loadFast">Повторить</button>
    </div>
    <p v-else-if="fast.length === 0" class="text-muted">
      Быстрых товаров нет. Отметьте их в
      <RouterLink :to="{ name: 'products' }" class="underline hover:text-ink">каталоге</RouterLink>.
    </p>
    <div v-else class="grid grid-cols-2 gap-2">
      <button
        v-for="product in fast"
        :key="product.id"
        class="flex min-h-24 flex-col justify-between gap-2 rounded-lg bg-background p-3 text-left hover:bg-selection"
        @click="add(product)"
      >
        <span class="font-medium">{{ product.name }}</span>
        <span class="text-xs text-muted tabular-nums">
          {{ formatMoney(product.price) }} / {{ product.unit }}
        </span>
      </button>
    </div>

    <p v-if="addError" class="mt-3 text-danger">{{ addError }}</p>

    <div class="mt-auto pt-6">
      <button
        :disabled="isFull"
        class="w-full rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection disabled:bg-disabled disabled:text-muted"
        @click="showFree = true"
      >
        + Свободная позиция
      </button>
      <p class="mt-2 text-xs text-muted">
        {{ isFull ? `В чеке уже ${MAX_LINES} строк` : 'Сумма позиции — за всю строку.' }}
      </p>
    </div>

    <FreeItemModal v-if="showFree" @close="showFree = false" />
  </section>
</template>
