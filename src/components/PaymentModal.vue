<script setup lang="ts">
import type { PaymentMethod, Receipt } from '@/api/types'
import AppModal from '@/components/AppModal.vue'
import { lineResult, useCart } from '@/composables/useCart'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { PAYMENT_METHODS, usePayment } from '@/composables/usePayment'
import { operationLabels, paymentLabels, plural } from '@/utils/format'
import { formatMoney, formatQuantity, toTenge } from '@/utils/money'

const emit = defineEmits<{ close: []; paid: [receipt: Receipt] }>()

const { operation, lines, discount, markup, total } = useCart()
const { info, shift } = useCurrentCashbox()
const {
  inputs,
  amounts,
  remaining,
  status,
  showTendered,
  cash,
  change,
  cashShortage,
  fieldErrors,
  canSubmit,
  submitting,
  error,
  uncertain,
  payAll,
  submit,
} = usePayment()

const fieldLabels: Record<PaymentMethod, string> = {
  cash: 'Наличными, ₸',
  card: 'Картой, ₸',
  mobile: 'Мобильная оплата, ₸',
}

const payAllLabels: Record<PaymentMethod, string> = {
  cash: 'Вся сумма наличными',
  card: 'Вся сумма картой',
  mobile: 'Вся сумма мобильной оплатой',
}

async function onSubmit() {
  const receipt = await submit()
  if (receipt) emit('paid', receipt)
}

const inputClass =
  'mt-2 w-full rounded-lg border px-3 py-2.5 tabular-nums outline-none focus:border-accent disabled:bg-disabled'
</script>

<template>
  <AppModal title="Оплата" size="xl" :locked="submitting" @close="emit('close')">
    <template #subtitle>
      <p class="mt-1 text-muted">
        {{ operationLabels[operation] }}
        <template v-if="shift"> · Смена № {{ shift.id }}</template>
        · {{ lines.length }} {{ plural(lines.length, ['позиция', 'позиции', 'позиций']) }}
      </p>
    </template>

    <form class="grid grid-cols-[1fr_340px] gap-6" @submit.prevent="onSubmit">
      <section class="space-y-5">
        <div>
          <h3 class="text-base font-semibold">Распределите оплату</h3>
          <p class="mt-1 text-muted">Можно выбрать один или несколько способов.</p>
        </div>

        <div v-for="method in PAYMENT_METHODS" :key="method">
          <div class="grid grid-cols-[1fr_auto] items-end gap-4">
            <label class="block">
              <span class="text-muted">{{ fieldLabels[method] }}</span>
              <input
                v-model="inputs[method]"
                inputmode="decimal"
                placeholder="0.00"
                :disabled="submitting"
                :class="[inputClass, fieldErrors[method] ? 'border-danger' : 'border-line']"
              />
            </label>
            <button
              type="button"
              :disabled="submitting"
              class="rounded-lg border border-line px-3 py-2.5 font-medium hover:bg-selection disabled:text-muted"
              @click="payAll(method)"
            >
              {{ payAllLabels[method] }}
            </button>
          </div>
          <p v-if="fieldErrors[method]" class="mt-1 text-xs text-danger">{{ fieldErrors[method] }}</p>
        </div>

        <div v-if="showTendered" class="grid grid-cols-2 gap-4 border-t border-line pt-5">
          <label class="block">
            <span class="text-muted">Получено наличными, ₸</span>
            <input
              v-model="inputs.tendered"
              inputmode="decimal"
              :placeholder="toTenge(cash)"
              :disabled="submitting"
              :class="[inputClass, fieldErrors.tendered ? 'border-danger' : 'border-line']"
            />
            <span v-if="fieldErrors.tendered" class="mt-1 block text-xs text-danger">
              {{ fieldErrors.tendered }}
            </span>
          </label>
          <div>
            <p class="text-muted">Сдача</p>
            <p class="mt-2 text-3xl font-semibold tabular-nums">{{ formatMoney(change) }}</p>
          </div>
        </div>

        <p v-if="cashShortage && info" class="rounded-lg bg-danger-soft p-4 text-danger">
          В кассе {{ formatMoney(info.cashbox.cash_balance) }} наличных — на выплату может не хватить.
        </p>

        <div
          class="rounded-lg p-4"
          :class="status === 'exact' ? 'bg-selection' : 'bg-danger-soft text-danger'"
        >
          <template v-if="status === 'exact'">
            <p class="font-medium">Оплата распределена полностью</p>
            <p class="mt-1 text-xs tabular-nums">Осталось распределить: {{ formatMoney(0) }}</p>
          </template>
          <template v-else-if="status === 'less'">
            <p class="font-medium">Сумма оплат меньше итога</p>
            <p class="mt-1 text-xs tabular-nums">Осталось распределить: {{ formatMoney(remaining) }}</p>
          </template>
          <template v-else>
            <p class="font-medium">Сумма оплат больше итога</p>
            <p class="mt-1 text-xs tabular-nums">Лишнее: {{ formatMoney(-remaining) }}</p>
          </template>
        </div>
      </section>

      <aside class="flex flex-col rounded-xl border border-line p-5">
        <p class="text-muted">К оплате</p>
        <p class="mt-2 text-4xl font-semibold break-all tabular-nums">{{ formatMoney(total) }}</p>

        <ul class="mt-5 max-h-56 space-y-3 overflow-y-auto border-t border-line pt-4">
          <li v-for="line in lines" :key="line.key">
            <p>{{ line.title }} · {{ formatQuantity(line.quantity) }} {{ line.unit }}</p>
            <p class="text-muted tabular-nums">{{ formatMoney(lineResult(line)) }}</p>
          </li>
        </ul>

        <dl class="mt-4 space-y-1 border-t border-line pt-4 text-muted tabular-nums">
          <div v-if="discount > 0" class="flex justify-between gap-4">
            <dt>Скидка на чек</dt>
            <dd>−{{ formatMoney(discount) }}</dd>
          </div>
          <div v-if="markup > 0" class="flex justify-between gap-4">
            <dt>Наценка на чек</dt>
            <dd>+{{ formatMoney(markup) }}</dd>
          </div>
          <div v-for="method in PAYMENT_METHODS" :key="method" class="flex justify-between gap-4">
            <dt>{{ paymentLabels[method] }}</dt>
            <dd>{{ formatMoney(amounts[method] ?? 0) }}</dd>
          </div>
        </dl>

        <div class="mt-auto pt-6">
          <div v-if="error" class="mb-4 rounded-lg bg-danger-soft p-3 text-danger">
            <p>{{ error }}</p>
            <p v-if="uncertain" class="mt-2">
              Чек мог быть пробит. Проверьте
              <RouterLink :to="{ name: 'receipts' }" class="underline">историю чеков</RouterLink>,
              прежде чем пробивать снова.
            </p>
          </div>
          <button
            type="submit"
            :disabled="!canSubmit"
            class="w-full rounded-lg bg-accent px-4 py-3 font-medium text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-muted"
          >
            {{ submitting ? 'Проводим чек…' : 'Пробить чек' }}
          </button>
          <button
            type="button"
            :disabled="submitting"
            class="mt-3 w-full rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection disabled:text-muted"
            @click="emit('close')"
          >
            ← К позициям
          </button>
          <p class="mt-3 text-xs text-muted">Повторное нажатие при отправке недоступно.</p>
        </div>
      </aside>
    </form>
  </AppModal>
</template>
