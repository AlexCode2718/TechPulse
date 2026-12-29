'use strict';

class PgCommentRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async listPublishedByArticle(articleId) {
    const { rows } = await this.pool.query(
      `SELECT id, article_id, nickname, body, status, created_at
       FROM comments WHERE article_id = $1 AND status = 'published' ORDER BY created_at ASC`,
      [articleId],
    );
    return rows;
  }

  async create(row) {
    const { rows } = await this.pool.query(
      `INSERT INTO comments (article_id, nickname, body, status, ip_address)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, article_id, nickname, body, status, created_at`,
      [row.article_id, row.nickname, row.body, row.status, row.ip_address],
    );
    return rows[0];
  }

  async list({ status = null, pageSize, offset }) {
    const where = status ? 'c.status = $1' : null;
    const params = status ? [status] : [];
    params.push(pageSize, offset);
    const [items, count] = await Promise.all([
      this.pool.query(
        `SELECT c.*, a.title AS article_title FROM comments c JOIN articles a ON a.id = c.article_id
         ${where ? `WHERE ${where}` : ''}
         ORDER BY c.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
        params,
      ),
      this.pool.query(`SELECT count(*)::int AS total FROM comments c ${where ? `WHERE ${where}` : ''}`, params.slice(0, params.length - 2)),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async setStatus(id, status) {
    const { rows } = await this.pool.query(`UPDATE comments SET status = $2 WHERE id = $1 RETURNING *`, [id, status]);
    return rows[0] || null;
  }

  async delete(id) {
    const { rowCount } = await this.pool.query(`DELETE FROM comments WHERE id = $1`, [id]);
    return rowCount > 0;
  }

  async countPending() {
    const { rows } = await this.pool.query(`SELECT count(*)::int AS cnt FROM comments WHERE status = 'pending'`);
    return rows[0].cnt;
  }

  async listRecentPending(limit) {
    const { rows } = await this.pool.query(
      `SELECT c.id, c.nickname, c.body, c.created_at, a.title AS article_title
       FROM comments c JOIN articles a ON a.id = c.article_id
       WHERE c.status = 'pending' ORDER BY c.created_at DESC LIMIT $1`,
      [limit],
    );
    return rows;
  }
}

module.exports = { PgCommentRepository };
