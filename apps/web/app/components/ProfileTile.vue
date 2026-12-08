<script setup lang="ts">
import { ref } from 'vue';
import { useProfileStore } from '~/stores/profile';
import { todayISO } from '~/utils/date';
import { yearsLabel } from '~/utils/plural';
import { TOPICS } from '~/utils/topics';

const profile = useProfileStore();
const { show } = useToast();
const reason = useRankingReason();

const draft = ref(profile.birthDate ?? '');
const error = ref<string | null>(null);
const editing = ref(!profile.birthDate);

function save() {
  error.value = profile.setBirthDate(draft.value);
  if (error.value) return;
  editing.value = false;
  show(`Дата рождения сохранена: ${yearsLabel(profile.age ?? 0)}, ${profile.sign?.name}`);
}

function edit() {
  draft.value = profile.birthDate ?? '';
  error.value = null;
  editing.value = true;
}

function toggle(id: string, label: string) {
  const enabled = profile.toggleInterest(id);
  const text = enabled ? `добавлен интерес «${label}»` : `убран интерес «${label}»`;
  reason.value = text;
  show(`Подборка новостей пересчитана: ${text}`, 'info');
}
</script>

<template>
  <TileCard title="Профиль" icon="👤" subtitle="Дата рождения и интересы">
    <form v-if="editing" class="space-y-2" novalidate @submit.prevent="save">
      <label for="birth-date" class="block text-sm font-medium text-slate-700">Дата рождения</label>
      <div class="flex gap-2">
        <input
          id="birth-date"
          v-model="draft"
          type="date"
          :max="todayISO()"
          class="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2"
          :class="
            error ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-teal-200'
          "
          :aria-invalid="Boolean(error)"
          aria-describedby="birth-date-error"
          @input="error = null"
        />
        <button
          type="submit"
          class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          Сохранить
        </button>
      </div>
      <p v-if="error" id="birth-date-error" class="text-sm text-rose-600" role="alert">
        {{ error }}
      </p>
      <p v-else class="text-xs text-slate-500">
        Нужна для расчёта возраста, знака зодиака и гороскопа.
      </p>
    </form>

    <div v-else class="flex items-center justify-between gap-3 rounded-xl bg-teal-50 p-3">
      <div class="flex items-center gap-3">
        <span class="text-3xl" aria-hidden="true">{{ profile.sign?.symbol }}</span>
        <div>
          <p class="font-medium text-slate-900">
            {{ profile.sign?.name }}, {{ yearsLabel(profile.age ?? 0) }}
          </p>
          <p class="text-xs text-slate-500">
            Дата рождения: {{ profile.birthDate?.split('-').reverse().join('.') }}
          </p>
        </div>
      </div>
      <button type="button" class="text-sm text-teal-700 hover:underline" @click="edit">
        Изменить
      </button>
    </div>

    <div class="mt-4">
      <p class="mb-2 text-sm font-medium text-slate-700">
        Интересы
        <span class="font-normal text-slate-500">— влияют на порядок новостей</span>
      </p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="topic in TOPICS"
          :key="topic.id"
          type="button"
          class="rounded-full border px-3 py-1 text-sm transition"
          :class="
            profile.interests.includes(topic.id)
              ? 'border-teal-600 bg-teal-600 text-white'
              : 'border-slate-300 text-slate-700 hover:border-teal-400'
          "
          :aria-pressed="profile.interests.includes(topic.id)"
          @click="toggle(topic.id, topic.label)"
        >
          {{ topic.label }}
        </button>
      </div>
      <p v-if="!profile.interests.length" class="mt-2 text-xs text-slate-500">
        Интересы не выбраны — новости упорядочены по свежести и вашим отметкам.
      </p>
    </div>
  </TileCard>
</template>
