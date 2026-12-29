'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { DuplicateSlugError } = require('../../domain/errors');

class JsonFileArticleRepository {
  constructor(filePath) {
    this.filePath = filePath;
  }

  load() {
    if (!fs.existsSync(this.filePath)) return [];
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  save(rows) {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(rows, null, 2));
  }

  #published(row) {
    return Boolean(row.is_published);
  }

  #sort(rows, sort) {
    const sorted = [...rows];
    if (sort === 'rating') {
      sorted.sort((a, b) => b.rating_up - b.rating_down - (a.rating_up - a.rating_down) || new Date(b.published_at) - new Date(a.published_at));
    } else {
      sorted.sort((a, b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at));
    }
    return sorted;
  }

  #slice(rows, pageSize, offset) {
    return rows.slice(offset, offset + pageSize).map((r) => ({ ...r, comments_count: 0 }));
  }

  async listPublished({ hub = null, sort = 'new', pageSize, offset }) {
    let rows = this.load().filter((r) => this.#published(r));
    if (hub) rows = rows.filter((r) => (r.hubs || []).includes(hub));
    rows = this.#sort(rows, sort);
    return { items: this.#slice(rows, pageSize, offset), total: rows.length };
  }

  async findBySlug(slug) {
    const row = this.load().find((r) => r.slug === slug && this.#published(r));
    return row ? { ...row, comments_count: 0 } : null;
  }

  async findById(id) {
    const row = this.load().find((r) => r.id === Number(id));
    return row ? { ...row, comments_count: 0 } : null;
  }

  async listByAuthor(authorSlug, { pageSize, offset }) {
    const rows = this.#sort(this.load().filter((r) => r.author_slug === authorSlug && this.#published(r)), 'new');
    return { items: this.#slice(rows, pageSize, offset), total: rows.length };
  }

  async listSimilar({ slug, hubs, limit }) {
    const rows = this.load()
      .filter((r) => this.#published(r) && r.slug !== slug && (r.hubs || []).some((h) => hubs.includes(h)))
      .sort((a, b) => b.rating_up - b.rating_down - (a.rating_up - a.rating_down))
      .slice(0, limit);
    return rows.map((r) => ({ ...r, comments_count: 0 }));
  }

  async search({ q, pageSize, offset }) {
    const needle = q.toLowerCase();
    const rows = this.#sort(
      this.load().filter((r) => this.#published(r) && (r.title.toLowerCase().includes(needle) || r.excerpt.toLowerCase().includes(needle))),
      'new',
    );
    return { items: this.#slice(rows, pageSize, offset), total: rows.length };
  }

  async listAll({ pageSize, offset }) {
    const rows = [...this.load()].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { items: this.#slice(rows, pageSize, offset), total: rows.length };
  }

  async create(row) {
    const rows = this.load();
    if (rows.some((r) => r.slug === row.slug)) {
      throw new DuplicateSlugError();
    }
    const now = new Date().toISOString();
    const created = {
      id: rows.reduce((max, r) => Math.max(max, r.id), 0) + 1,
      views: 0,
      rating_up: 0,
      rating_down: 0,
      created_at: now,
      updated_at: now,
      ...row,
    };
    rows.push(created);
    this.save(rows);
    return { ...created, comments_count: 0 };
  }

  async update(id, row) {
    const rows = this.load();
    const idx = rows.findIndex((r) => r.id === Number(id));
    if (idx === -1) return null;
    if (rows.some((r) => r.slug === row.slug && r.id !== Number(id))) {
      throw new DuplicateSlugError();
    }
    rows[idx] = { ...rows[idx], ...row, updated_at: new Date().toISOString() };
    this.save(rows);
    return { ...rows[idx], comments_count: 0 };
  }

  async togglePublished(id) {
    const rows = this.load();
    const idx = rows.findIndex((r) => r.id === Number(id));
    if (idx === -1) return null;
    const row = rows[idx];
    const publishing = !row.is_published;
    rows[idx] = {
      ...row,
      is_published: publishing,
      published_at: publishing ? row.published_at || new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };
    this.save(rows);
    return { ...rows[idx], comments_count: 0 };
  }

  async delete(id) {
    const rows = this.load();
    const next = rows.filter((r) => r.id !== Number(id));
    if (next.length === rows.length) return false;
    this.save(next);
    return true;
  }

  async incrementViews(id) {
    const rows = this.load();
    const row = rows.find((r) => r.id === Number(id));
    if (row) {
      row.views += 1;
      this.save(rows);
    }
  }

  async countPublishedByHubs() {
    const counts = {};
    for (const row of this.load().filter((r) => this.#published(r))) {
      for (const hub of row.hubs || []) counts[hub] = (counts[hub] || 0) + 1;
    }
    return counts;
  }

  async counts() {
    const rows = this.load();
    const published = rows.filter((r) => this.#published(r)).length;
    return { total: rows.length, published, drafts: rows.length - published };
  }
}

module.exports = { JsonFileArticleRepository };
