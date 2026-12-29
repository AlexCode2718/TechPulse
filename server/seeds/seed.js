'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

const { loadEnv } = require('../src/config/env');
const { hasher } = require('../src/infrastructure/auth/bcrypt');
const { MEDIA, ARTICLES, COMMENTS, MESSAGES, GRADIENTS } = require('./data');
const { gradientPng } = require('./png');

async function main() {
  const env = loadEnv();

  fs.mkdirSync(env.paths.uploads, { recursive: true });
  for (const [name, colors] of Object.entries(GRADIENTS)) {
    const target = path.join(env.paths.uploads, name);
    if (!fs.existsSync(target)) {
      fs.writeFileSync(target, gradientPng(960, 540, colors));
      console.log(`[seed] обложка сгенерирована: ${name}`);
    }
  }

  fs.mkdirSync(env.paths.data, { recursive: true });
  fs.writeFileSync(path.join(env.paths.data, 'articles.json'), JSON.stringify(ARTICLES, null, 2));
  fs.writeFileSync(path.join(env.paths.data, 'media.json'), JSON.stringify(MEDIA, null, 2));
  console.log('[seed] data/articles.json и data/media.json записаны');

  const pool = new Pool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    connectionTimeoutMillis: 3000,
  });
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.warn(`[seed] PostgreSQL недоступн (${err.message}) — заполнены только data/*.json и uploads/media/.`);
    console.warn('[seed] Запустите БД (docker compose up -d db), затем npm run migrate && npm run seed.');
    await pool.end();
    return;
  }

  try {
    const { rows: admins } = await pool.query('SELECT id FROM admin_users WHERE username = $1', [env.ADMIN_USERNAME]);
    if (admins.length === 0) {
      const passwordHash = await hasher.hash(env.ADMIN_INIT_PASSWORD, 10);
      await pool.query('INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)', [env.ADMIN_USERNAME, passwordHash]);
      console.log(`[seed] администратор ${env.ADMIN_USERNAME} создан`);
    } else {
      console.log('[seed] администратор уже существует');
    }

    for (const a of ARTICLES) {
      await pool.query(
        `INSERT INTO articles (id, title, slug, excerpt, content, cover_image, hubs, author_name, author_slug,
                               is_published, published_at, views, rating_up, rating_down, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (slug) DO NOTHING`,
        [a.id, a.title, a.slug, a.excerpt, a.content, a.cover_image, a.hubs, a.author_name, a.author_slug,
         a.is_published, a.published_at, a.views, a.rating_up, a.rating_down, a.created_at, a.updated_at],
      );
    }
    await pool.query(`SELECT setval(pg_get_serial_sequence('articles', 'id'), (SELECT max(id) FROM articles))`);

    for (const c of COMMENTS) {
      await pool.query(
        `INSERT INTO comments (id, article_id, nickname, body, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT DO NOTHING`,
        [c.id, c.article_id, c.nickname, c.body, c.status, c.created_at],
      );
    }
    await pool.query(`SELECT setval(pg_get_serial_sequence('comments', 'id'), (SELECT max(id) FROM comments))`);

    for (const m of MEDIA) {
      await pool.query(
        `INSERT INTO media (id, title, description, image_path, created_at)
         VALUES ($1,$2,$3,$4, now()) ON CONFLICT DO NOTHING`,
        [m.id, m.title, m.description, m.image_path],
      );
    }
    await pool.query(`SELECT setval(pg_get_serial_sequence('media', 'id'), (SELECT max(id) FROM media))`);

    for (const msg of MESSAGES) {
      await pool.query(
        `INSERT INTO messages (id, name, email, phone, subject, body, consent, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6, true, $7, $8) ON CONFLICT DO NOTHING`,
        [msg.id, msg.name, msg.email, msg.phone, msg.subject, msg.body, msg.status, msg.created_at],
      );
    }
    await pool.query(`SELECT setval(pg_get_serial_sequence('messages', 'id'), (SELECT max(id) FROM messages))`);

    console.log('[seed] БД заполнена: статьи, комментарии, медиатека, обращения');
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[seed] ошибка:', err.message);
  process.exit(1);
});
