<script setup lang="ts">
import { computed, onMounted } from 'vue'
import type { Report } from '@/api/types'
import AppModal from '@/components/AppModal.vue'
import ReportView from '@/components/ReportView.vue'
import { useReport } from '@/composables/useReport'

const props = defineProps<{ shiftId?: number; report?: Report }>()
const emit = defineEmits<{ close: [] }>()

const { data, loading, error, load, set, print } = useReport()

const isX = computed(() => props.shiftId === undefined && props.report === undefined)

function reload() {
  if (props.report) set(props.report)
  else load(props.shiftId)
}

onMounted(reload)
</script>

<template>
  <AppModal :title="isX ? 'X-отчёт' : 'Z-отчёт'" size="xl" @close="emit('close')">
    <template #subtitle>
      <p v-if="data" class="mt-1 text-muted">
        Смена № {{ data.shift.id }} · {{ isX ? 'смена остаётся открытой' : 'смена закрыта' }}
      </p>
    </template>

    <div class="mx-auto max-w-2xl">
      <p v-if="loading && !data" class="py-10 text-center text-muted">Загружаем отчёт…</p>
      <div v-else-if="error" class="rounded-lg bg-danger-soft p-4 text-danger">
        {{ error }}
        <button class="ml-2 underline" @click="reload">Повторить</button>
      </div>
      <ReportView v-if="data && !error" :report="data" />

      <div class="mt-5 flex gap-3">
        <button
          v-if="isX"
          :disabled="loading"
          class="flex-1 rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection disabled:text-muted"
          @click="reload"
        >
          {{ loading ? 'Обновляем…' : 'Обновить' }}
        </button>
        <button
          :disabled="!data || !!error || loading"
          class="flex-1 rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-selection disabled:text-muted"
          @click="print"
        >
          Печать
        </button>
        <button
          class="flex-1 rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-hover"
          @click="emit('close')"
        >
          Закрыть
        </button>
      </div>
    </div>
  </AppModal>
</template>
