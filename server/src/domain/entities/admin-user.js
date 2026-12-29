'use strict';

class AdminUser {
  constructor({ id, username, passwordHash, failedAttempts = 0, lockedUntil = null, lastLoginAt = null, createdAt = null }) {
    this.id = id;
    this.username = username;
    this.passwordHash = passwordHash;
    this.failedAttempts = failedAttempts;
    this.lockedUntil = lockedUntil;
    this.lastLoginAt = lastLoginAt;
    this.createdAt = createdAt;
  }

  isLocked(now = new Date()) {
    return Boolean(this.lockedUntil) && new Date(this.lockedUntil).getTime() > now.getTime();
  }

  static fromRow(row) {
    if (!row) return null;
    return new AdminUser({
      id: row.id,
      username: row.username,
      passwordHash: row.password_hash,
      failedAttempts: row.failed_attempts,
      lockedUntil: row.locked_until,
      lastLoginAt: row.last_login_at,
      createdAt: row.created_at,
    });
  }
}

const LOCK_THRESHOLD = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

module.exports = { AdminUser, LOCK_THRESHOLD, LOCK_DURATION_MS };
