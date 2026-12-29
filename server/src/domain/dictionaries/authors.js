'use strict';

const AUTHORS = [
  {
    slug: 'ivan-petrov',
    name: 'Иван Петров',
    bio: 'Бэкенд-разработчик. Go и PostgreSQL, пишет про базы данных и инфраструктуру.',
  },
  {
    slug: 'maria-kovaleva',
    name: 'Мария Ковалёва',
    bio: 'Фронтенд-разработчик. React, TypeScript и производительность веба.',
  },
  {
    slug: 'dmitry-sokolov',
    name: 'Дмитрий Соколов',
    bio: 'DevOps-инженер. Kubernetes, CI/CD и надёжность систем.',
  },
  {
    slug: 'anna-lebedeva',
    name: 'Анна Лебедева',
    bio: 'Data scientist. Машинное обучение и анализ данных.',
  },
];

function authorBySlug(slug) {
  return AUTHORS.find((author) => author.slug === slug) || null;
}

module.exports = { AUTHORS, authorBySlug };
