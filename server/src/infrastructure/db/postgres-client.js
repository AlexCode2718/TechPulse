'use strict';

const { Pool } = require('pg');

function createPool(env) {
  return new Pool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    min: 2,
    max: 10,
    connectionTimeoutMillis: 5000,
  });
}

module.exports = { createPool };
