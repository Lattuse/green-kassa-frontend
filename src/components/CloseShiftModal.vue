<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { errorMessage } from '@/api/http'
import type { Report } from '@/api/types'
import AppModal from '@/components/AppModal.vue'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { toReportView, useReport } from '@/composables/useReport'
import { formatDateTime, plural, reportOperationLabels } from '@/utils/format'
import { formatMoney } from '@/utils/money'

const emit = defineEmits<{ close: []; closed: [report: Report] }>()

const { closeShift } = useCurrentCashbox()
const { data, loading, error, load } = useReport()

const view = computed(() => (data.value ? toReportView(data.value) : null))

const closing = ref(false)
const closeError = ref<string | null>(null)

async function onConfirm() {
  closing.value = true
  closeError.value = null
  try {
    emit('closed', await closeShift())
  } catch (e) {
    closeError.value = errorMessage(e)
  } finally {
    closing.value = false
  }
}

onMounted(() => load())
</script>

<template>
  <AppModal title="Закрыть смену" size="lg" :locked="closing" @close="emit('close')">
    <template #subtitle>
      <p v-if="data" class="mt-1 text-muted">
        Смена № {{ data.shift.id }} · открыта {{ formatDateTime(data.shift.opened_at) }}
      </p>
    </template>

    <p v-if="loading" class="py-6 text-center text-muted">Загружаем итоги смены…</p>
    <div v-else-if="error" class="rounded-lg bg-danger-soft p-4 text-danger">
      {{ error }}
      <button class="ml-2 underline" @click="load()">Повторить</button>
    </div>

    <template v-else-if="data && view">
      <dl class="space-y-1 rounded-xl border border-line p-4 tabular-nums">
        <div v-for="item in view.totals" :key="item.operation" class="flex justify-between gap-4">
          <dt>{{ reportOperationLabels[item.operation] }}</dt>
          <dd>
            <span class="text-muted">
              {{ item.count }} {{ plural(item.count, ['чек', 'чека', 'чеков']) }} ·
            </span>
            {{ formatMoney(item.total) }}
          </dd>
        </div>
        <div class="flex justify-between gap-4 border-t border-line pt-2">
          <dt>Внесения / изъятия</dt>
          <dd>{{ formatMoney(data.deposits) }} / {{ formatMoney(data.withdrawals) }}</dd>
        </div>
        <div class="flex justify-between gap-4">
          <dt>Начальный остаток</dt>
          <dd>{{ formatMoney(data.shift.opening_balance) }}</dd>
        </div>
        <div class="flex justify-between gap-4 text-base font-semibold">
          <dt>Наличные в кассе</dt>
          <dd>{{ formatMoney(data.cash_balance) }}</dd>
        </div>
      </dl>

      <p class="mt-4 rounded-lg bg-selection p-4">
        Наличные не изымаются автоматически: остаток {{ formatMoney(data.cash_balance) }} перейдёт в
        следующую смену. Если нужно забрать деньги, сначала сделайте изъятие.
      </p>
    </template>

    <p v-if="closeError" class="mt-4 rounded-lg bg-danger-soft p-3 text-danger">{{ closeError }}</p>

    <div class="mt-5 grid grid-cols-2 gap-3">
      <button
        :disabled="closing"
        class="rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection disabled:text-muted"
        @click="emit('close')"
      >
        Отмена
      </button>
      <button
        :disabled="!data || !!error || loading || closing"
        class="rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-muted"
        @click="onConfirm"
      >
        {{ closing ? 'Закрываем…' : 'Закрыть смену' }}
      </button>
    </div>
  </AppModal>
</template>
