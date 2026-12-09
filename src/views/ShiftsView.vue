<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ReportModal from '@/components/ReportModal.vue'
import { useCurrentCashbox } from '@/composables/useCurrentCashbox'
import { useShifts } from '@/composables/useShifts'
import { formatDateTime } from '@/utils/format'
import { formatMoney } from '@/utils/money'

const route = useRoute()
const router = useRouter()
const { shift, cashierName } = useCurrentCashbox()
const { shifts, hasNext, loading, error, load } = useShifts()

const page = computed(() => Math.max(1, Number(route.query.page) || 1) - 1)
const reportShiftId = computed(() => {
  const id = Number(route.params.shiftId)
  return id > 0 ? id : undefined
})

watch([page, () => shift.value?.id], () => load(page.value), { immediate: true })

function goToPage(index: number) {
  router.push({ name: 'shifts', query: { ...route.query, page: index > 0 ? index + 1 : undefined } })
}

function openReport(shiftId: number) {
  router.push({ name: 'shifts', params: { shiftId }, query: route.query })
}

function closeReport() {
  router.push({ name: 'shifts', query: route.query })
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-3xl font-semibold">Смены и отчёты</h1>
      <p class="mt-1 text-muted">История смен кассы. Z-отчёт можно открыть и распечатать повторно.</p>
    </div>

    <p v-if="loading && shifts.length === 0" class="text-muted">Загружаем смены…</p>
    <div v-else-if="error" class="rounded-lg bg-danger-soft p-4 text-danger">
      {{ error }}
      <button class="ml-2 underline" @click="load(page)">Повторить</button>
    </div>

    <div
      v-else-if="shifts.length === 0"
      class="rounded-xl border border-line bg-surface p-10 text-center"
    >
      <template v-if="page === 0">
        <h2 class="text-lg font-semibold">Смен пока нет</h2>
        <p class="mt-2 text-muted">
          Откройте первую смену в разделе
          <RouterLink :to="{ name: 'checkout' }" class="underline">«Касса»</RouterLink>.
        </p>
      </template>
      <template v-else>
        <h2 class="text-lg font-semibold">На этой странице смен нет</h2>
        <button class="mt-2 underline" @click="goToPage(0)">К первой странице</button>
      </template>
    </div>

    <template v-else>
      <div class="overflow-hidden rounded-xl border border-line bg-surface">
        <table class="w-full" :class="{ 'opacity-60': loading }">
          <thead class="border-b border-line text-left text-muted">
            <tr>
              <th class="px-4 py-3 font-medium">№</th>
              <th class="px-4 py-3 font-medium">Открыта</th>
              <th class="px-4 py-3 font-medium">Закрыта</th>
              <th class="px-4 py-3 font-medium">Кассир</th>
              <th class="px-4 py-3 text-right font-medium">Начальный остаток</th>
              <th class="px-4 py-3 text-right font-medium">Конечный остаток</th>
              <th class="px-4 py-3 font-medium">Статус</th>
              <th class="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in shifts" :key="item.id" class="border-b border-line last:border-0">
              <td class="px-4 py-3 font-medium tabular-nums">{{ item.id }}</td>
              <td class="px-4 py-3 tabular-nums">{{ formatDateTime(item.opened_at) }}</td>
              <td class="px-4 py-3 tabular-nums">
                {{ item.closed_at ? formatDateTime(item.closed_at) : '—' }}
              </td>
              <td class="px-4 py-3">{{ cashierName(item.cashier_id) }}</td>
              <td class="px-4 py-3 text-right tabular-nums">
                {{ formatMoney(item.opening_balance) }}
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                {{ item.closing_balance === null ? '—' : formatMoney(item.closing_balance) }}
              </td>
              <td class="px-4 py-3">
                <span
                  class="rounded-lg px-2 py-1 text-xs font-medium"
                  :class="item.closed_at ? 'bg-disabled text-muted' : 'bg-selection text-ink'"
                >
                  {{ item.closed_at ? 'Закрыта' : 'Открыта' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  v-if="item.closed_at"
                  class="rounded-lg border border-line px-3 py-1.5 font-medium hover:bg-selection"
                  @click="openReport(item.id)"
                >
                  Z-отчёт
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="page > 0 || hasNext" class="flex items-center justify-end gap-3">
        <span class="text-muted">Страница {{ page + 1 }}</span>
        <button
          :disabled="page === 0 || loading"
          class="rounded-lg border border-line bg-surface px-4 py-2 font-medium hover:bg-selection disabled:text-muted disabled:hover:bg-surface"
          @click="goToPage(page - 1)"
        >
          ← Назад
        </button>
        <button
          :disabled="!hasNext || loading"
          class="rounded-lg border border-line bg-surface px-4 py-2 font-medium hover:bg-selection disabled:text-muted disabled:hover:bg-surface"
          @click="goToPage(page + 1)"
        >
          Вперёд →
        </button>
      </div>
    </template>

    <ReportModal
      v-if="reportShiftId"
      :key="reportShiftId"
      :shift-id="reportShiftId"
      @close="closeReport"
    />
  </div>
</template>
