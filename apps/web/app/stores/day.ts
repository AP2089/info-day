import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { todayISO, type ISODate } from '~/utils/date';

/** Выбранный день не сохраняется: после перезагрузки кабинет открывается на сегодняшнем дне. */
export const useDayStore = defineStore('day', () => {
  const today = ref<ISODate>(todayISO());
  const selected = ref<ISODate>(today.value);

  const isToday = computed(() => selected.value === today.value);
  const isFuture = computed(() => selected.value > today.value);

  function select(date: ISODate) {
    selected.value = date;
  }

  function goToday() {
    today.value = todayISO();
    selected.value = today.value;
  }

  return { today, selected, isToday, isFuture, select, goToday };
});
