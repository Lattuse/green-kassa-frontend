<script setup lang="ts">
import { ref } from 'vue'
import AppModal from '@/components/AppModal.vue'
import { type CartLine, lineResult, MAX_LINES, useCart } from '@/composables/useCart'
import { plural } from '@/utils/format'
import { formatMoney, formatQuantity, parseMoney, parseQuantity, toTenge } from '@/utils/money'

const { lines, isFull, setQuantity, setLineSum, setLineDiscount, setLineMarkup, remove, clear } =
  useCart()

const confirmClear = ref(false)

const moneySetters = { sum: setLineSum, discount: setLineDiscount, markup: setLineMarkup }

function onQuantity(line: CartLine, event: Event) {
  const input = event.target as HTMLInputElement
  const value = parseQuantity(input.value)
  if (value !== null) setQuantity(line.key, value)
  input.value = formatQuantity(line.quantity)
}

function onMoney(line: CartLine, field: keyof typeof moneySetters, event: Event) {
  const input = event.target as HTMLInputElement
  const value = input.value.trim() === '' && field !== 'sum' ? 0 : parseMoney(input.value)
  if (value !== null) moneySetters[field](line.key, value)
  input.value = toTenge(line[field])
}

function onClear() {
  clear()
  confirmClear.value = false
}

const cellInput =
  'w-full rounded-md border border-transparent bg-transparent px-1.5 py-1 text-right tabular-nums outline-none hover:border-line focus:border-accent'
</script>

<template>
  <section class="flex min-w-0 flex-col rounded-xl bg-surface p-5">
    <div class="flex items-start justify-between">
      <div>
        <h2 class="text-lg font-semibold">Текущий чек</h2>
        <p class="mt-1 text-muted">
          {{ lines.length }} {{ plural(lines.length, ['позиция', 'позиции', 'позиций']) }}
        </p>
      </div>
      <button
        :disabled="lines.length === 0"
        class="rounded-lg px-3 py-1.5 text-muted hover:text-ink disabled:text-line"
        @click="confirmClear = true"
      >
        Очистить
      </button>
    </div>

    <p v-if="lines.length === 0" class="flex flex-1 items-center justify-center py-16 text-muted">
      Добавьте товар из поиска или быстрых товаров
    </p>

    <table v-else class="mt-4 w-full table-fixed">
      <colgroup>
        <col />
        <col class="w-20" />
        <col class="w-24" />
        <col class="w-20" />
        <col class="w-20" />
        <col class="w-24" />
        <col class="w-8" />
      </colgroup>
      <thead class="bg-background text-xs text-muted">
        <tr>
          <th class="rounded-l-lg px-2 py-3 text-left font-normal">Наименование</th>
          <th class="px-2 py-3 text-right font-normal">Кол-во</th>
          <th class="px-2 py-3 text-right font-normal">Сумма</th>
          <th class="px-2 py-3 text-right font-normal">Скидка</th>
          <th class="px-2 py-3 text-right font-normal">Наценка</th>
          <th class="px-2 py-3 text-right font-normal">Итог</th>
          <th class="rounded-r-lg" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="line in lines" :key="line.key" class="border-b border-line align-top">
          <td class="px-2 py-3">
            <p class="wrap-break-word">{{ line.title }}</p>
            <p class="text-xs text-muted">
              {{ line.unit }}<template v-if="line.price !== null">
                · {{ formatMoney(line.price) }}</template
              >
            </p>
          </td>
          <td class="py-2">
            <input
              :value="formatQuantity(line.quantity)"
              inputmode="decimal"
              aria-label="Количество"
              :class="cellInput"
              @change="onQuantity(line, $event)"
            />
          </td>
          <td class="py-2">
            <p v-if="line.price !== null" class="px-1.5 py-1 text-right tabular-nums">
              {{ toTenge(line.sum) }}
            </p>
            <input
              v-else
              :value="toTenge(line.sum)"
              inputmode="decimal"
              aria-label="Сумма строки"
              :class="cellInput"
              @change="onMoney(line, 'sum', $event)"
            />
          </td>
          <td class="py-2">
            <input
              :value="toTenge(line.discount)"
              inputmode="decimal"
              aria-label="Скидка"
              :class="cellInput"
              @change="onMoney(line, 'discount', $event)"
            />
          </td>
          <td class="py-2">
            <input
              :value="toTenge(line.markup)"
              inputmode="decimal"
              aria-label="Наценка"
              :class="cellInput"
              @change="onMoney(line, 'markup', $event)"
            />
          </td>
          <td
            class="px-2 py-3 text-right font-semibold tabular-nums"
            :class="{ 'text-danger': lineResult(line) < 0 }"
          >
            {{ toTenge(lineResult(line)) }}
          </td>
          <td class="py-2 text-center">
            <button
              aria-label="Удалить строку"
              class="px-1 py-1 text-muted hover:text-danger"
              @click="remove(line.key)"
            >
              ✕
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="mt-auto pt-6">
      <div class="rounded-lg bg-background p-4 text-muted">
        <p>Нажмите на количество, скидку или наценку, чтобы изменить.</p>
        <p class="mt-2">У свободной позиции можно изменить и сумму.</p>
        <p class="mt-2">Скидки и наценки задаются в тенге.</p>
      </div>
      <p class="mt-3 text-xs" :class="isFull ? 'text-danger' : 'text-muted'">
        Максимум {{ MAX_LINES }} строк в чеке
      </p>
    </div>

    <AppModal v-if="confirmClear" title="Очистить чек?" @close="confirmClear = false">
      <p class="text-muted">Все позиции, скидки и наценки будут удалены.</p>
      <div class="mt-6 flex justify-end gap-3">
        <button
          class="rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection"
          @click="confirmClear = false"
        >
          Отмена
        </button>
        <button
          class="rounded-lg bg-danger px-4 py-2.5 font-medium text-white hover:opacity-90"
          @click="onClear"
        >
          Очистить
        </button>
      </div>
    </AppModal>
  </section>
</template>
