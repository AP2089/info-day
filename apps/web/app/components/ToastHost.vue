<script setup lang="ts">
const { toasts, dismiss } = useToast();

const styles = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900',
} as const;
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
    aria-live="polite"
  >
    <TransitionGroup
      enter-from-class="translate-y-2 opacity-0"
      leave-to-class="opacity-0"
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-200"
    >
      <button
        v-for="toast in toasts"
        :key="toast.id"
        type="button"
        class="pointer-events-auto w-full max-w-md rounded-xl border px-4 py-3 text-left text-sm shadow-lg"
        :class="styles[toast.kind]"
        @click="dismiss(toast.id)"
      >
        {{ toast.text }}
      </button>
    </TransitionGroup>
  </div>
</template>
