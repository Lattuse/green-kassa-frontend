<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()

onKeyStroke('Escape', () => emit('close'))
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      @mousedown.self="emit('close')"
    >
      <div
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        class="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl"
      >
        <div class="mb-5 flex items-start justify-between gap-4">
          <h2 class="text-lg font-semibold">{{ title }}</h2>
          <button
            aria-label="Закрыть"
            class="rounded-lg border border-line px-2.5 py-1 text-muted hover:text-ink"
            @click="emit('close')"
          >
            ✕
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
