'use strict';

class PgMessageRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create(row) {
    const { rows } = await this.pool.query(
      `INSERT INTO messages (name, email, phone, subject, body, consent, status, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, name, email, phone, subject, body, status, created_at`,
      [row.name, row.email, row.phone, row.subject, row.body, row.consent, row.status, row.ip_address],
    );
    return rows[0];
  }

  async list({ status = null, pageSize, offset }) {
    const where = status ? 'status = $1' : null;
    const params = status ? [status] : [];
    params.push(pageSize, offset);
    const [items, count] = await Promise.all([
      this.pool.query(
        `SELECT * FROM messages ${where ? `WHERE ${where}` : ''} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
        params,
      ),
      this.pool.query(`SELECT count(*)::int AS total FROM messages ${where ? `WHERE ${where}` : ''}`, params.slice(0, params.length - 2)),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async setStatus(id, status) {
    const { rows } = await this.pool.query(`UPDATE messages SET status = $2 WHERE id = $1 RETURNING *`, [id, status]);
    return rows[0] || null;
  }

  async delete(id) {
    const { rowCount } = await this.pool.query(`DELETE FROM messages WHERE id = $1`, [id]);
    return rowCount > 0;
  }

  async countNew() {
    const { rows } = await this.pool.query(`SELECT count(*)::int AS cnt FROM messages WHERE status = 'new'`);
    return rows[0].cnt;
  }

  async listRecentNew(limit) {
    const { rows } = await this.pool.query(
      `SELECT id, name, email, subject, status, created_at FROM messages WHERE status = 'new' ORDER BY created_at DESC LIMIT $1`,
      [limit],
    );
    return rows;
  }
}

module.exports = { PgMessageRepository };
