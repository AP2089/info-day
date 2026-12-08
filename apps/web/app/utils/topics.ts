export type Topic = {
  id: string;
  label: string;
  /** Основы слов в нижнем регистре; совпадение ищется как подстрока. */
  keywords: string[];
};

export const TOPICS: Topic[] = [
  {
    id: 'politics',
    label: 'Политика',
    keywords: [
      'полит',
      'выбор',
      'президент',
      'правительств',
      'госдум',
      'парламент',
      'министр',
      'санкци',
      'кремл',
      'депутат',
      'закон',
    ],
  },
  {
    id: 'economy',
    label: 'Экономика',
    keywords: [
      'эконом',
      'рубл',
      'курс валют',
      'банк',
      'инфляц',
      'нефт',
      'бизнес',
      'рынок',
      'бирж',
      'налог',
      'ставк',
      'финанс',
    ],
  },
  {
    id: 'tech',
    label: 'Технологии',
    keywords: [
      'технолог',
      'нейросет',
      'искусственн',
      ' ии ',
      'смартфон',
      'apple',
      'google',
      'программ',
      'кибер',
      'интернет',
      'гаджет',
      'робот',
      'софт',
      'разработчик',
      'хакер',
    ],
  },
  {
    id: 'science',
    label: 'Наука',
    keywords: [
      'наук',
      'учён',
      'учены',
      'исследован',
      'космос',
      'космич',
      'nasa',
      'роскосмос',
      'физик',
      'биолог',
      'климат',
      'астроном',
    ],
  },
  {
    id: 'sport',
    label: 'Спорт',
    keywords: [
      'спорт',
      'футбол',
      'хокке',
      'матч',
      'чемпионат',
      'олимпи',
      'теннис',
      'турнир',
      'тренер',
      'сборн',
      'кхл',
      'рпл',
    ],
  },
  {
    id: 'culture',
    label: 'Культура',
    keywords: [
      'культур',
      'кино',
      'фильм',
      'музык',
      'театр',
      'выставк',
      'книг',
      'писател',
      'актер',
      'актёр',
      'певиц',
      'певец',
      'сериал',
      'искусств',
      'музе',
    ],
  },
  {
    id: 'health',
    label: 'Здоровье',
    keywords: [
      'здоров',
      'медицин',
      'врач',
      'болезн',
      'вирус',
      'больниц',
      'лечен',
      'вакцин',
      'минздрав',
      'диет',
    ],
  },
  {
    id: 'world',
    label: 'В мире',
    keywords: [
      'сша',
      'китай',
      'европ',
      'международ',
      'оон',
      'нато',
      'германи',
      'франци',
      'британи',
      'япони',
      'индии',
      'переговор',
      ' мир ',
      ' мире ',
      'мировы',
      'в мире',
    ],
  },
  {
    id: 'society',
    label: 'Общество',
    keywords: [
      'обществ',
      'образован',
      'школ',
      'студент',
      'семь',
      'детей',
      'дети',
      'детск',
      'пенси',
      'жкх',
      'транспорт',
      'жител',
    ],
  },
  {
    id: 'auto',
    label: 'Авто',
    keywords: ['автомоб', 'автопром', 'машин', 'водител', 'дтп', 'дорожн'],
  },
];

export const TOPIC_IDS = TOPICS.map((topic) => topic.id);

export function topicLabel(id: string): string {
  return TOPICS.find((topic) => topic.id === id)?.label ?? id;
}

export function detectTopics(item: {
  title: string;
  summary: string;
  categories: string[];
}): string[] {
  const words = [item.title, item.summary, ...item.categories]
    .join(' ')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ');
  const text = ` ${words} `;
  return TOPICS.filter((topic) => topic.keywords.some((keyword) => text.includes(keyword))).map(
    (topic) => topic.id,
  );
}
