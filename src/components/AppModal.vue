<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'

const props = withDefaults(
  defineProps<{ title: string; size?: 'md' | 'lg' | 'xl'; locked?: boolean }>(),
  { size: 'md', locked: false },
)
const emit = defineEmits<{ close: [] }>()

const widths = { md: 'max-w-md', lg: 'max-w-xl', xl: 'max-w-5xl' }

function close() {
  if (!props.locked) emit('close')
}

onKeyStroke('Escape', close)
</script>

<template>
  <Teleport to="body">
    <div
      data-print-root
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      @mousedown.self="close"
    >
      <div
        data-print-root
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        class="max-h-full w-full overflow-y-auto rounded-2xl bg-surface p-6 shadow-xl"
        :class="widths[size]"
      >
        <div class="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 class="text-lg font-semibold">{{ title }}</h2>
            <slot name="subtitle" />
          </div>
          <button
            aria-label="Закрыть"
            :disabled="locked"
            class="rounded-lg border border-line px-2.5 py-1 text-muted hover:text-ink disabled:opacity-50"
            @click="close"
          >
            ✕
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
