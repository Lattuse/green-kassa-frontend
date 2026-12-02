<script setup lang="ts">
import { pages, useNavigation } from '@/composables/useNavigation'

const { page, go } = useNavigation()
</script>

<template>
  <nav class="flex w-56 shrink-0 flex-col gap-1 border-r border-line bg-surface p-3">
    <button
      v-for="item in pages"
      :key="item.id"
      class="rounded-lg px-3 py-3 text-left"
      :class="page === item.id ? 'bg-selection font-medium' : 'hover:bg-background'"
      @click="go(item.id)"
    >
      {{ item.title }}
    </button>

  </nav>
</template>
