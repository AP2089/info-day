import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { z } from 'zod';
import { todayISO } from '~/utils/date';
import { hydrateAndPersist } from '~/utils/persist';
import { validateBirthDate } from '~/utils/profile';
import { TOPIC_IDS } from '~/utils/topics';
import { ageOn, zodiacSign } from '~/utils/zodiac';

const profileSchema = z.object({
  birthDate: z.string().nullable(),
  interests: z.array(z.string()).transform((ids) => ids.filter((id) => TOPIC_IDS.includes(id))),
});

export const useProfileStore = defineStore('profile', () => {
  const birthDate = ref<string | null>(null);
  const interests = ref<string[]>([]);

  hydrateAndPersist(
    'profile',
    profileSchema,
    (saved) => {
      birthDate.value = saved.birthDate;
      interests.value = saved.interests;
    },
    () => ({ birthDate: birthDate.value, interests: interests.value }),
  );

  const age = computed(() => (birthDate.value ? ageOn(birthDate.value, todayISO()) : null));
  const sign = computed(() => (birthDate.value ? zodiacSign(birthDate.value) : null));

  function setBirthDate(value: string): string | null {
    const error = validateBirthDate(value);
    if (!error) birthDate.value = value.trim();
    return error;
  }

  function toggleInterest(id: string): boolean {
    const enabled = !interests.value.includes(id);
    interests.value = enabled
      ? [...interests.value, id]
      : interests.value.filter((interest) => interest !== id);
    return enabled;
  }

  return { birthDate, interests, age, sign, setBirthDate, toggleInterest };
});
