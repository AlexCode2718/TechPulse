'use strict';

class PgMediaRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async list({ pageSize, offset }) {
    const [items, count] = await Promise.all([
      this.pool.query(`SELECT * FROM media ORDER BY created_at DESC LIMIT $1 OFFSET $2`, [pageSize, offset]),
      this.pool.query(`SELECT count(*)::int AS total FROM media`),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async findById(id) {
    const { rows } = await this.pool.query(`SELECT * FROM media WHERE id = $1`, [id]);
    return rows[0] || null;
  }

  async create(row) {
    const { rows } = await this.pool.query(
      `INSERT INTO media (title, description, image_path) VALUES ($1, $2, $3) RETURNING *`,
      [row.title, row.description, row.image_path],
    );
    return rows[0];
  }

  async update(id, row) {
    const { rows } = await this.pool.query(
      `UPDATE media SET title = $2, description = $3, image_path = $4 WHERE id = $1 RETURNING *`,
      [id, row.title, row.description, row.image_path],
    );
    return rows[0] || null;
  }

  async delete(id) {
    const { rowCount } = await this.pool.query(`DELETE FROM media WHERE id = $1`, [id]);
    return rowCount > 0;
  }

  async count() {
    const { rows } = await this.pool.query(`SELECT count(*)::int AS cnt FROM media`);
    return rows[0].cnt;
  }
}

module.exports = { PgMediaRepository };
