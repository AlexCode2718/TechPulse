'use strict';

const HUBS = [
  {
    slug: 'development',
    title: 'Разработка',
    description: 'Языки программирования, фреймворки, архитектуры и код.',
  },
  {
    slug: 'infrastructure',
    title: 'Инфраструктура',
    description: 'Серверы, DevOps, сети, базы данных и мониторинг.',
  },
  {
    slug: 'career',
    title: 'Карьера',
    description: 'Поиск работы, собеседования, рост и команды.',
  },
  {
    slug: 'science',
    title: 'Наука',
    description: 'Исследования, алгоритмы и интересные технические факты.',
  },
];

function hubBySlug(slug) {
  return HUBS.find((hub) => hub.slug === slug) || null;
}

const HUB_SLUGS = HUBS.map((hub) => hub.slug);

module.exports = { HUBS, HUB_SLUGS, hubBySlug };
