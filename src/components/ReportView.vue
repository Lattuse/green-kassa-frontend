<script setup lang="ts">
import { computed } from 'vue'
import type { Report } from '@/api/types'
import { toReportView } from '@/composables/useReport'
import { formatDateTime, reportOperationLabels } from '@/utils/format'
import { formatMoney } from '@/utils/money'

const props = defineProps<{ report: Report }>()

const view = computed(() => toReportView(props.report))
</script>

<template>
  <div
    data-print
    class="space-y-4 rounded-xl bg-background p-5 text-xs leading-relaxed print:w-full"
  >
    <div class="text-center">
      <p class="text-base font-bold uppercase">{{ view.title }}</p>
      <p class="mx-auto mt-1 w-fit border border-ink px-3 py-0.5 font-bold">
        Учебный отчёт — не фискальный
      </p>
    </div>

    <div class="grid grid-cols-2 gap-4 border-t border-dashed border-ink/40 pt-3">
      <div>
        <p class="font-semibold">{{ report.cashbox.name }}</p>
        <p>Серийный номер: {{ report.cashbox.serial_number }}</p>
        <p v-if="report.cashbox.address">{{ report.cashbox.address }}</p>
      </div>
      <div class="text-right">
        <p class="font-semibold">Смена № {{ report.shift.id }}</p>
        <p>Открыта: {{ formatDateTime(report.shift.opened_at) }}</p>
        <p v-if="report.shift.closed_at">Закрыта: {{ formatDateTime(report.shift.closed_at) }}</p>
      </div>
    </div>

    <table class="w-full border-t border-dashed border-ink/40 tabular-nums">
      <thead class="text-muted">
        <tr>
          <th class="pt-3 pb-1 text-left font-medium">Операция</th>
          <th class="pt-3 pb-1 text-right font-medium">Чеков</th>
          <th class="pt-3 pb-1 text-right font-medium">Итого</th>
          <th class="pt-3 pb-1 text-right font-medium">Наличные</th>
          <th class="pt-3 pb-1 text-right font-medium">Карта</th>
          <th class="pt-3 pb-1 text-right font-medium">Mobile</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in view.totals" :key="item.operation">
          <td class="py-0.5">{{ reportOperationLabels[item.operation] }}</td>
          <td class="py-0.5 text-right">{{ item.count }}</td>
          <td class="py-0.5 text-right font-semibold">{{ formatMoney(item.total) }}</td>
          <td class="py-0.5 text-right">{{ formatMoney(item.cash) }}</td>
          <td class="py-0.5 text-right">{{ formatMoney(item.card) }}</td>
          <td class="py-0.5 text-right">{{ formatMoney(item.mobile) }}</td>
        </tr>
        <tr class="font-semibold">
          <td class="pt-1">Всего чеков</td>
          <td class="pt-1 text-right">{{ view.receiptsCount }}</td>
        </tr>
      </tbody>
    </table>

    <dl class="space-y-0.5 border-t border-dashed border-ink/40 pt-3 tabular-nums">
      <div class="flex justify-between gap-4">
        <dt>Внесения</dt>
        <dd>{{ formatMoney(report.deposits) }}</dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt>Изъятия</dt>
        <dd>{{ formatMoney(report.withdrawals) }}</dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt>Начальный остаток</dt>
        <dd>{{ formatMoney(report.shift.opening_balance) }}</dd>
      </div>
      <div class="flex justify-between gap-4 text-sm font-bold">
        <dt>{{ view.balanceLabel }}</dt>
        <dd>{{ formatMoney(view.balance) }}</dd>
      </div>
    </dl>

    <p v-if="view.isEmpty" class="border-t border-dashed border-ink/40 pt-3 text-center text-muted">
      Операций в смене не было
    </p>

    <template v-else>
      <table class="w-full border-t border-dashed border-ink/40 tabular-nums">
        <caption class="pt-3 pb-1 text-left font-semibold">По кассирам</caption>
        <thead class="text-muted">
          <tr>
            <th class="pb-1 text-left font-medium">Кассир</th>
            <th class="pb-1 text-left font-medium">Операция</th>
            <th class="pb-1 text-right font-medium">Чеков</th>
            <th class="pb-1 text-right font-medium">Итого</th>
            <th class="pb-1 text-right font-medium">Нал.</th>
            <th class="pb-1 text-right font-medium">Карта</th>
            <th class="pb-1 text-right font-medium">Mobile</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in report.cashiers" :key="`${item.cashier_id}-${item.operation}`">
            <td class="py-0.5">{{ item.cashier_name }}</td>
            <td class="py-0.5">{{ reportOperationLabels[item.operation] }}</td>
            <td class="py-0.5 text-right">{{ item.count }}</td>
            <td class="py-0.5 text-right">{{ formatMoney(item.total) }}</td>
            <td class="py-0.5 text-right">{{ formatMoney(item.cash) }}</td>
            <td class="py-0.5 text-right">{{ formatMoney(item.card) }}</td>
            <td class="py-0.5 text-right">{{ formatMoney(item.mobile) }}</td>
          </tr>
        </tbody>
      </table>

      <table class="w-full border-t border-dashed border-ink/40 tabular-nums">
        <caption class="pt-3 pb-1 text-left font-semibold">Налоги</caption>
        <thead class="text-muted">
          <tr>
            <th class="pb-1 text-left font-medium">Операция</th>
            <th class="pb-1 text-right font-medium">Ставка</th>
            <th class="pb-1 text-right font-medium">Оборот с налогом</th>
            <th class="pb-1 text-right font-medium">Налог</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in report.taxes" :key="`${item.operation}-${item.tax_percent}`">
            <td class="py-0.5">{{ reportOperationLabels[item.operation] }}</td>
            <td class="py-0.5 text-right">{{ item.tax_percent }}%</td>
            <td class="py-0.5 text-right">{{ formatMoney(item.turnover) }}</td>
            <td class="py-0.5 text-right">{{ formatMoney(item.tax_amount) }}</td>
          </tr>
        </tbody>
      </table>
    </template>
  </div>
</template>
