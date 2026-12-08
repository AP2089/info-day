import { defineStore } from 'pinia';
import { ref } from 'vue';
import { z } from 'zod';
import type { ISODate } from '~/utils/date';
import { DICE_FACES, randomInt, TAROT_DECK } from '~/utils/fun';
import { hydrateAndPersist } from '~/utils/persist';

const funSchema = z.object({
  tarot: z.record(
    z
      .number()
      .int()
      .min(0)
      .max(TAROT_DECK.length - 1),
  ),
  dice: z.record(z.number().int().min(1).max(DICE_FACES.length)),
});

/**
 * Правило повторного получения: одна карта Таро и один бросок кубика на каждый день.
 * Результат закрепляется за выбранным днём и не перевыбрасывается; другой результат — только на другой день.
 */
export const useFunStore = defineStore('fun', () => {
  const tarot = ref<Record<ISODate, number>>({});
  const dice = ref<Record<ISODate, number>>({});

  hydrateAndPersist(
    'fun',
    funSchema,
    (saved) => {
      tarot.value = saved.tarot;
      dice.value = saved.dice;
    },
    () => ({ tarot: tarot.value, dice: dice.value }),
  );

  function drawTarot(day: ISODate): boolean {
    if (day in tarot.value) return false;
    tarot.value[day] = randomInt(TAROT_DECK.length);
    return true;
  }

  function rollDice(day: ISODate): boolean {
    if (day in dice.value) return false;
    dice.value[day] = randomInt(DICE_FACES.length) + 1;
    return true;
  }

  return { tarot, dice, drawTarot, rollDice };
});
