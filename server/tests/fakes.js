'use strict';

const { DuplicateSlugError, DuplicateVoteError } = require('../src/domain/errors');
const { AdminUser } = require('../src/domain/entities/admin-user');

const clone = (value) => JSON.parse(JSON.stringify(value));

const SORT_NEW = (a, b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at);
const SORT_RATING = (a, b) => (b.rating_up - b.rating_down) - (a.rating_up - a.rating_down) || SORT_NEW(a, b);

class FakeArticleRepository {
  constructor(rows = []) {
    this.rows = rows.map(clone);
  }

  #published(row) {
    return Boolean(row.is_published);
  }

  async listPublished({ hub = null, sort = 'new', pageSize, offset }) {
    let rows = this.rows.filter((r) => this.#published(r));
    if (hub) rows = rows.filter((r) => (r.hubs || []).includes(hub));
    rows = [...rows].sort(sort === 'rating' ? SORT_RATING : SORT_NEW);
    return { items: rows.slice(offset, offset + pageSize).map((r) => ({ ...r, comments_count: 0 })), total: rows.length };
  }

  async findBySlug(slug) {
    const row = this.rows.find((r) => r.slug === slug && this.#published(r));
    return row ? { ...row, comments_count: 0 } : null;
  }

  async findById(id) {
    const row = this.rows.find((r) => r.id === Number(id));
    return row ? { ...row, comments_count: 0 } : null;
  }

  async listByAuthor(authorSlug, { pageSize, offset }) {
    const rows = this.rows.filter((r) => r.author_slug === authorSlug && this.#published(r));
    return { items: rows.slice(offset, offset + pageSize).map((r) => ({ ...r, comments_count: 0 })), total: rows.length };
  }

  async listSimilar({ slug, hubs, limit }) {
    return this.rows
      .filter((r) => this.#published(r) && r.slug !== slug && (r.hubs || []).some((h) => hubs.includes(h)))
      .sort(SORT_RATING)
      .slice(0, limit)
      .map((r) => ({ ...r, comments_count: 0 }));
  }

  async search({ q, pageSize, offset }) {
    const needle = q.toLowerCase();
    const rows = this.rows
      .filter((r) => this.#published(r) && (r.title.toLowerCase().includes(needle) || r.excerpt.toLowerCase().includes(needle)))
      .sort(SORT_NEW);
    return { items: rows.slice(offset, offset + pageSize).map((r) => ({ ...r, comments_count: 0 })), total: rows.length };
  }

  async listAll({ pageSize, offset }) {
    const rows = [...this.rows].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { items: rows.slice(offset, offset + pageSize).map((r) => ({ ...r, comments_count: 0 })), total: rows.length };
  }

  async create(row) {
    if (this.rows.some((r) => r.slug === row.slug)) throw new DuplicateSlugError();
    const now = new Date().toISOString();
    const created = {
      id: this.rows.reduce((max, r) => Math.max(max, r.id), 0) + 1,
      views: 0, rating_up: 0, rating_down: 0, created_at: now, updated_at: now,
      ...row,
    };
    this.rows.push(created);
    return { ...created };
  }

  async update(id, row) {
    const idx = this.rows.findIndex((r) => r.id === Number(id));
    if (idx === -1) return null;
    if (this.rows.some((r) => r.slug === row.slug && r.id !== Number(id))) throw new DuplicateSlugError();
    this.rows[idx] = { ...this.rows[idx], ...row, updated_at: new Date().toISOString() };
    return { ...this.rows[idx] };
  }

  async togglePublished(id) {
    const idx = this.rows.findIndex((r) => r.id === Number(id));
    if (idx === -1) return null;
    const publishing = !this.rows[idx].is_published;
    this.rows[idx] = {
      ...this.rows[idx],
      is_published: publishing,
      published_at: publishing ? this.rows[idx].published_at || new Date().toISOString() : null,
    };
    return { ...this.rows[idx] };
  }

  async delete(id) {
    const next = this.rows.filter((r) => r.id !== Number(id));
    if (next.length === this.rows.length) return false;
    this.rows = next;
    return true;
  }

  async incrementViews(id) {
    const row = this.rows.find((r) => r.id === Number(id));
    if (row) row.views += 1;
  }

  async countPublishedByHubs() {
    const counts = {};
    for (const row of this.rows.filter((r) => this.#published(r))) {
      for (const hub of row.hubs || []) counts[hub] = (counts[hub] || 0) + 1;
    }
    return counts;
  }

  async counts() {
    const published = this.rows.filter((r) => this.#published(r)).length;
    return { total: this.rows.length, published, drafts: this.rows.length - published };
  }
}

class FakeCommentRepository {
  constructor(rows = []) {
    this.rows = rows.map(clone);
    this.created = [];
  }

  async listPublishedByArticle() {
    return [];
  }

  async create(row) {
    const created = { id: this.rows.length + 1, created_at: new Date().toISOString(), ...row };
    this.rows.push(created);
    this.created.push(created);
    return created;
  }

  async list() {
    return { items: this.rows, total: this.rows.length };
  }

  async setStatus(id, status) {
    const row = this.rows.find((r) => r.id === Number(id));
    if (!row) return null;
    row.status = status;
    return row;
  }

  async delete(id) {
    const next = this.rows.filter((r) => r.id !== Number(id));
    if (next.length === this.rows.length) return false;
    this.rows = next;
    return true;
  }

  async countPending() {
    return this.rows.filter((r) => r.status === 'pending').length;
  }

  async listRecentPending(limit) {
    return this.rows.filter((r) => r.status === 'pending').slice(0, limit);
  }
}

class FakeMessageRepository {
  constructor(rows = []) {
    this.rows = rows.map(clone);
  }

  async create(row) {
    const created = { id: this.rows.length + 1, created_at: new Date().toISOString(), ...row };
    this.rows.push(created);
    return created;
  }

  async list({ status = null, pageSize = 20, offset = 0 }) {
    const rows = status ? this.rows.filter((r) => r.status === status) : this.rows;
    return { items: rows.slice(offset, offset + pageSize), total: rows.length };
  }

  async setStatus(id, status) {
    const row = this.rows.find((r) => r.id === Number(id));
    if (!row) return null;
    row.status = status;
    return row;
  }

  async delete(id) {
    const next = this.rows.filter((r) => r.id !== Number(id));
    if (next.length === this.rows.length) return false;
    this.rows = next;
    return true;
  }

  async countNew() {
    return this.rows.filter((r) => r.status === 'new').length;
  }

  async listRecentNew(limit) {
    return this.rows.filter((r) => r.status === 'new').slice(0, limit);
  }
}

class FakeVoteRepository {
  constructor() {
    this.votes = [];
    this.counts = new Map();
  }

  async cast({ article_id: articleId, ip_hash: ipHash, kind }) {
    if (this.votes.some((v) => v.article_id === articleId && v.ip_hash === ipHash)) {
      throw new DuplicateVoteError();
    }
    this.votes.push({ article_id: articleId, ip_hash: ipHash, kind });
    const current = this.counts.get(articleId) || { up: 0, down: 0 };
    const next = { up: current.up + (kind === 'up' ? 1 : 0), down: current.down + (kind === 'down' ? 1 : 0) };
    this.counts.set(articleId, next);
    return next;
  }
}

class FakeAdminRepository {
  constructor() {
    this.users = [
      {
        id: 1,
        username: 'admin',
        password_hash: 'hashed:secret123',
        failed_attempts: 0,
        locked_until: null,
        last_login_at: null,
        created_at: new Date().toISOString(),
      },
    ];
    this.passwordUpdates = [];
    this.resetCount = 0;
  }

  #entity(row) {
    return AdminUser.fromRow(row);
  }

  async findByUsername(username) {
    const row = this.users.find((u) => u.username === username);
    return row ? this.#entity(row) : null;
  }

  async findById(id) {
    const row = this.users.find((u) => u.id === Number(id));
    return row ? this.#entity(row) : null;
  }

  async registerFailure(id, threshold, lockDurationMs) {
    const row = this.users.find((u) => u.id === Number(id));
    row.failed_attempts += 1;
    if (row.failed_attempts >= threshold) row.locked_until = new Date(Date.now() + lockDurationMs);
    return this.#entity(row);
  }

  async resetFailures(id) {
    this.resetCount += 1;
    const row = this.users.find((u) => u.id === Number(id));
    row.failed_attempts = 0;
    row.locked_until = null;
  }

  async recordLogin() {}

  async updatePassword(id, passwordHash) {
    this.passwordUpdates.push({ id, passwordHash });
    const row = this.users.find((u) => u.id === Number(id));
    row.password_hash = passwordHash;
  }
}

const fakeHasher = {
  hash: async (password) => `hashed:${password}`,
  compare: async (password, hash) => hash === `hashed:${password}`,
};

module.exports = { FakeArticleRepository, FakeCommentRepository, FakeMessageRepository, FakeVoteRepository, FakeAdminRepository, fakeHasher };
