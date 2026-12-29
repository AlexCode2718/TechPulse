'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');
const { FakeArticleRepository, FakeMessageRepository } = require('./fakes');

const ARTICLES = [
  {
    id: 1,
    title: 'Тестовая статья про PostgreSQL',
    slug: 'test-postgres',
    excerpt: 'Короткий анонс про базы данных.',
    content: 'Первый абзац.\n\nВторой абзац с переносом.\n\n```sql\nSELECT 1;\n```',
    cover_image: null,
    hubs: ['infrastructure', 'development'],
    author_name: 'Иван Петров',
    author_slug: 'ivan-petrov',
    is_published: true,
    published_at: '2026-12-01T00:00:00Z',
    views: 10,
    rating_up: 5,
    rating_down: 1,
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
  },
  {
    id: 2,
    title: 'XSS-проверка',
    slug: 'xss-check',
    excerpt: 'Статья со злым скриптом в блоке кода.',
    content: 'Безопасный текст.\n\n```<script>alert(1)</script>```\n\nПосле блока.',
    cover_image: null,
    hubs: ['development'],
    author_name: 'Мария Ковалёва',
    author_slug: 'maria-kovaleva',
    is_published: true,
    published_at: '2026-12-02T00:00:00Z',
    views: 3,
    rating_up: 1,
    rating_down: 0,
    created_at: '2026-12-02T00:00:00Z',
    updated_at: '2026-12-02T00:00:00Z',
  },
  {
    id: 3,
    title: 'Черновик',
    slug: 'draft',
    excerpt: 'Не виден в ленте.',
    content: 'Текст черновика.',
    cover_image: null,
    hubs: ['career'],
    author_name: 'Автор',
    author_slug: 'author',
    is_published: false,
    published_at: null,
    views: 0,
    rating_up: 0,
    rating_down: 0,
    created_at: '2026-12-03T00:00:00Z',
    updated_at: '2026-12-03T00:00:00Z',
  },
];

function buildApp(overrides = {}) {
  return createApp({
    env: { NODE_ENV: 'test', CONTENT_SOURCE: 'json' },
    overrides: {
      articleRepository: new FakeArticleRepository(ARTICLES),
      messageRepository: new FakeMessageRepository(),
      ...overrides,
    },
  });
}

describe('Интеграция: SPA-оболочка', () => {
  test('GET / отдаёт React-оболочку (не серверный HTML статей)', async () => {
    const res = await request(buildApp()).get('/');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('<div id="root"></div>');
    expect(res.text).not.toContain('Тестовая статья про PostgreSQL');
  });

  test('SPA-оболочка для статьи подставляет экранированный title и description (SEO/OG)', async () => {
    const rows = [
      ...ARTICLES,
      {
        id: 4,
        title: 'Зло <script>alert(2)</script>',
        slug: 'zlo',
        excerpt: 'Анонс с "кавычками" & амперсандом',
        content: 'текст',
        cover_image: '/uploads/media/x.png',
        hubs: ['science'],
        author_name: 'Автор',
        author_slug: 'author',
        is_published: true,
        published_at: '2026-12-04T00:00:00Z',
        views: 0,
        rating_up: 0,
        rating_down: 0,
        created_at: '2026-12-04T00:00:00Z',
        updated_at: '2026-12-04T00:00:00Z',
      },
    ];
    const res = await request(buildApp({ articleRepository: new FakeArticleRepository(rows) })).get('/articles/zlo');
    expect(res.status).toBe(200);
    expect(res.text).toContain('&lt;script&gt;alert(2)&lt;/script&gt;');
    expect(res.text).toContain('&quot;кавычками&quot; &amp; амперсандом');
  });

  test('несуществующая страница → 404 + оболочка (404 рисует React)', async () => {
    const res = await request(buildApp()).get('/articles/nope');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/html/);
  });

  test('GET /api/articles/nope → 404 JSON article_not_found', async () => {
    const res = await request(buildApp()).get('/api/articles/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('article_not_found');
  });
});

describe('Интеграция: публичный API для SPA', () => {
  test('GET /api/health → 200, source=json', async () => {
    const res = await request(buildApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.source).toBe('json');
  });

  test('GET /api/meta → режим, хабы и авторы', async () => {
    const res = await request(buildApp()).get('/api/meta');
    expect(res.status).toBe(200);
    expect(res.body.siteName).toBe('TechPulse');
    expect(res.body.dbMode).toBe(false);
    expect(res.body.hubs).toHaveLength(4);
    expect(res.body.authors).toHaveLength(4);
  });

  test('GET /api/articles отдаёт ленту без черновиков', async () => {
    const res = await request(buildApp()).get('/api/articles');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.items.map((a) => a.slug)).toEqual(['xss-check', 'test-postgres']);
    expect(res.body.items[0]).toMatchObject({ authorName: 'Мария Ковалёва', ratingUp: 1 });
  });

  test('GET /api/articles/:slug → полная статья в camelCase', async () => {
    const res = await request(buildApp()).get('/api/articles/test-postgres');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ slug: 'test-postgres', authorSlug: 'ivan-petrov', views: 11 });
    expect(res.body.content).toContain('```sql');
  });

  test('контент статьи отдаётся как есть: экранирование — задача React-клиента', async () => {
    const res = await request(buildApp()).get('/api/articles/xss-check');
    expect(res.status).toBe(200);
    expect(res.body.content).toContain('<script>alert(1)</script>');
  });

  test('GET /articles/:slug/similar не увеличивает просмотры', async () => {
    const app = buildApp();
    await request(app).get('/api/articles/test-postgres/similar');
    const res = await request(app).get('/api/articles/test-postgres');
    expect(res.status).toBe(200);
    expect(res.body.views).toBe(11);
  });

  test('GET /api/hubs → каталог со счётчиками', async () => {
    const res = await request(buildApp()).get('/api/hubs');
    expect(res.status).toBe(200);
    const dev = res.body.items.find((h) => h.slug === 'development');
    const infra = res.body.items.find((h) => h.slug === 'infrastructure');
    expect(dev.articlesCount).toBe(2);
    expect(infra.articlesCount).toBe(1);
  });

  test('GET /api/hubs/:slug → статьи хаба; неизвестный → 404', async () => {
    const app = buildApp();
    const ok = await request(app).get('/api/hubs/development');
    expect(ok.status).toBe(200);
    expect(ok.body.hub.title).toBe('Разработка');
    expect(ok.body.items).toHaveLength(2);
    const nope = await request(app).get('/api/hubs/nope');
    expect(nope.status).toBe(404);
    expect(nope.body.error.code).toBe('hub_not_found');
  });

  test('GET /api/authors и /api/authors/:slug', async () => {
    const app = buildApp();
    const list = await request(app).get('/api/authors');
    expect(list.status).toBe(200);
    expect(list.body.items).toHaveLength(4);
    const one = await request(app).get('/api/authors/ivan-petrov');
    expect(one.status).toBe(200);
    expect(one.body.author.name).toBe('Иван Петров');
    expect(one.body.items.map((a) => a.slug)).toEqual(['test-postgres']);
  });

  test('GET /api/search?q=... → результаты и эхо запроса', async () => {
    const res = await request(buildApp()).get('/api/search?q=postgresql');
    expect(res.status).toBe(200);
    expect(res.body.query).toBe('postgresql');
    expect(res.body.items.map((a) => a.slug)).toEqual(['test-postgres']);
  });
});

describe('Интеграция: мутации и админ-API', () => {
  test('POST /api/contact с невалидным телом → 400 в едином формате', async () => {
    const res = await request(buildApp()).post('/api/contact').send({ name: 'A', email: 'bad', subject: 'nope', body: 'x', consent: false });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('validation_error');
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  test('POST /api/contact валидное → 201 и запись в репозиторий', async () => {
    const messages = new FakeMessageRepository();
    const res = await request(buildApp({ messageRepository: messages })).post('/api/contact').send({
      name: 'Читатель', email: 'reader@example.com', subject: 'topic',
      body: 'Сообщение достаточной длины', consent: true,
    });
    expect(res.status).toBe(201);
    expect(messages.rows).toHaveLength(1);
    expect(messages.rows[0].status).toBe('new');
  });

  test('голосование в json-режиме отключено → 503 feature_disabled', async () => {
    const res = await request(buildApp()).post('/api/articles/test-postgres/vote').send({ kind: 'up' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('feature_disabled');
  });

  test('комментарии в json-режиме отключены → 503 feature_disabled', async () => {
    const res = await request(buildApp()).post('/api/articles/test-postgres/comments').send({ nickname: 'Я', body: 'Текст комментария' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('feature_disabled');
  });

  test('GET /api/admin/session без входа → authenticated=false', async () => {
    const res = await request(buildApp()).get('/api/admin/session');
    expect(res.status).toBe(200);
    expect(res.body.authenticated).toBe(false);
  });

  test('админ-API без сессии → 401 unauthorized', async () => {
    const res = await request(buildApp()).get('/api/admin/articles');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('unauthorized');
  });

  test('POST /api/admin/login с пустым телом → 400 validation', async () => {
    const res = await request(buildApp()).post('/api/admin/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('validation_error');
  });
});
