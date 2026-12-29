'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

const { loadEnv } = require('../src/config/env');

async function run() {
  const env = loadEnv();
  const pool = new Pool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    connectionTimeoutMillis: 5000,
  });
  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         name VARCHAR(255) PRIMARY KEY,
         applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
       )`,
    );
    const files = fs.readdirSync(__dirname).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
      const { rows } = await pool.query('SELECT 1 FROM schema_migrations WHERE name = $1', [file]);
      if (rows.length) continue;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(fs.readFileSync(path.join(__dirname, file), 'utf8'));
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`[migrate] применена ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }
    console.log('[migrate] схема актуальна');
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  console.error('[migrate] ошибка:', err.message);
  process.exit(1);
});
