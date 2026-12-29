'use strict';

const path = require('node:path');

require('dotenv').config({ path: path.join(__dirname, '../../../.env') });

const ROOT = path.resolve(__dirname, '../../..');

function loadEnv(overrides = {}) {
  const env = {
    PORT: Number(process.env.PORT || 3000),
    NODE_ENV: process.env.NODE_ENV || 'development',
    DB_HOST: process.env.DB_HOST || 'localhost',
    DB_PORT: Number(process.env.DB_PORT || 5432),
    DB_NAME: process.env.DB_NAME || 'techpulse',
    DB_USER: process.env.DB_USER || 'postgres',
    DB_PASSWORD: process.env.DB_PASSWORD || 'alex',
    CONTENT_SOURCE: String(process.env.CONTENT_SOURCE || 'postgres').toLowerCase(),
    SESSION_SECURE: process.env.SESSION_SECURE === 'true',
    SESSION_SECRET: process.env.SESSION_SECRET || 'dev-only-insecure-session-secret',
    VOTE_IP_SALT: process.env.VOTE_IP_SALT || 'dev-only-insecure-salt',
    ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
    ADMIN_INIT_PASSWORD: process.env.ADMIN_INIT_PASSWORD || 'Admin12345',
    paths: {
      root: ROOT,
      data: path.join(ROOT, 'data'),
      uploads: path.join(ROOT, 'uploads', 'media'),
      public: path.join(ROOT, 'public'),
    },
  };
  if (!['postgres', 'json'].includes(env.CONTENT_SOURCE)) {
    throw new Error(`CONTENT_SOURCE должен быть postgres или json, получено: ${env.CONTENT_SOURCE}`);
  }
  return { ...env, ...overrides };
}

module.exports = { loadEnv };
