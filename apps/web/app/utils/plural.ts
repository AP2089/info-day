/** pluralRu(5, ['год', 'года', 'лет']) → 'лет' */
export function pluralRu(count: number, forms: [string, string, string]): string {
  const mod10 = Math.abs(count) % 10;
  const mod100 = Math.abs(count) % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function yearsLabel(age: number): string {
  return `${age} ${pluralRu(age, ['год', 'года', 'лет'])}`;
}
