<script setup lang="ts">
defineProps<{
  title: string;
  icon: string;
  subtitle?: string;
  badge?: string;
}>();
</script>

<template>
  <section class="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <header class="mb-4 flex items-start justify-between gap-3">
      <div class="flex items-start gap-3">
        <span class="text-2xl leading-none" aria-hidden="true">{{ icon }}</span>
        <div>
          <h2 class="text-lg font-semibold text-slate-900">
            {{ title }}
            <span
              v-if="badge"
              class="ml-1 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-xs font-medium text-amber-800"
            >
              {{ badge }}
            </span>
          </h2>
          <p v-if="subtitle" class="text-sm text-slate-500">{{ subtitle }}</p>
        </div>
      </div>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>
