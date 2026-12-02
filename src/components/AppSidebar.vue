<script setup lang="ts">
const links = [
  { name: 'checkout', title: 'Касса' },
  { name: 'receipts', title: 'Чеки' },
  { name: 'shifts', title: 'Смены и отчёты' },
  { name: 'products', title: 'Товары' },
  { name: 'settings', title: 'Настройки' },
] as const
</script>

<template>
  <nav class="flex w-56 shrink-0 flex-col gap-1 border-r border-line bg-surface p-3">
    <RouterLink
      v-for="link in links"
      :key="link.name"
      :to="{ name: link.name }"
      class="rounded-lg px-3 py-3 hover:bg-background"
      active-class="bg-selection font-medium hover:bg-selection"
    >
      {{ link.title }}
    </RouterLink>
  </nav>
</template>
