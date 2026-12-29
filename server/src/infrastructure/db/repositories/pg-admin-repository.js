'use strict';

const { AdminUser } = require('../../../domain/entities/admin-user');

class PgAdminRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findByUsername(username) {
    const { rows } = await this.pool.query(`SELECT * FROM admin_users WHERE username = $1`, [username]);
    return AdminUser.fromRow(rows[0]);
  }

  async findById(id) {
    const { rows } = await this.pool.query(`SELECT * FROM admin_users WHERE id = $1`, [id]);
    return AdminUser.fromRow(rows[0]);
  }

  async create({ username, passwordHash }) {
    const { rows } = await this.pool.query(
      `INSERT INTO admin_users (username, password_hash) VALUES ($1, $2) RETURNING id`,
      [username, passwordHash],
    );
    return rows[0];
  }

  async registerFailure(id, threshold, lockDurationMs) {
    const lockedUntil = new Date(Date.now() + lockDurationMs);
    const { rows } = await this.pool.query(
      `UPDATE admin_users SET
         failed_attempts = failed_attempts + 1,
         locked_until = CASE WHEN failed_attempts + 1 >= $2 THEN $3::timestamptz ELSE locked_until END
       WHERE id = $1 RETURNING *`,
      [id, threshold, lockedUntil],
    );
    return AdminUser.fromRow(rows[0]);
  }

  async resetFailures(id) {
    await this.pool.query(`UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = $1`, [id]);
  }

  async recordLogin(id) {
    await this.pool.query(`UPDATE admin_users SET last_login_at = now() WHERE id = $1`, [id]);
  }

  async updatePassword(id, passwordHash) {
    await this.pool.query(
      `UPDATE admin_users SET password_hash = $2, failed_attempts = 0, locked_until = NULL WHERE id = $1`,
      [id, passwordHash],
    );
  }
}

module.exports = { PgAdminRepository };
