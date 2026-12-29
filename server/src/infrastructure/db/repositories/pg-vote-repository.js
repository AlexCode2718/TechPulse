'use strict';

const { DuplicateVoteError } = require('../../../domain/errors');

class PgVoteRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async cast({ article_id: articleId, ip_hash: ipHash, kind }) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        `INSERT INTO votes (article_id, ip_hash, kind) VALUES ($1, $2, $3)
         ON CONFLICT (article_id, ip_hash) DO NOTHING RETURNING id`,
        [articleId, ipHash, kind],
      );
      if (inserted.rowCount === 0) {
        await client.query('ROLLBACK');
        throw new DuplicateVoteError();
      }
      const updated = await client.query(
        `UPDATE articles SET rating_up = rating_up + $2, rating_down = rating_down + $3 WHERE id = $1
         RETURNING rating_up, rating_down`,
        [articleId, kind === 'up' ? 1 : 0, kind === 'down' ? 1 : 0],
      );
      await client.query('COMMIT');
      return { up: updated.rows[0].rating_up, down: updated.rows[0].rating_down };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = { PgVoteRepository };
