'use strict';

const fs = require('node:fs');
const path = require('node:path');

class JsonFileMediaRepository {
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

  async list({ pageSize, offset }) {
    const rows = [...this.load()].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { items: rows.slice(offset, offset + pageSize), total: rows.length };
  }

  async findById(id) {
    return this.load().find((r) => r.id === Number(id)) || null;
  }

  async create(row) {
    const rows = this.load();
    const created = {
      id: rows.reduce((max, r) => Math.max(max, r.id), 0) + 1,
      created_at: new Date().toISOString(),
      ...row,
    };
    rows.push(created);
    this.save(rows);
    return created;
  }

  async update(id, row) {
    const rows = this.load();
    const idx = rows.findIndex((r) => r.id === Number(id));
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...row };
    this.save(rows);
    return rows[idx];
  }

  async delete(id) {
    const rows = this.load();
    const next = rows.filter((r) => r.id !== Number(id));
    if (next.length === rows.length) return false;
    this.save(next);
    return true;
  }

  async count() {
    return this.load().length;
  }
}

module.exports = { JsonFileMediaRepository };
