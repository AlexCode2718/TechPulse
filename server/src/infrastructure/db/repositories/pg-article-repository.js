'use strict';

const { DuplicateSlugError } = require('../../../domain/errors');

const CARD_FIELDS = `a.*, (SELECT count(*)::int FROM comments c WHERE c.article_id = a.id AND c.status = 'published') AS comments_count`;
const ORDER_NEW = 'published_at DESC NULLS LAST, created_at DESC';
const ORDER_RATING = '(a.rating_up - a.rating_down) DESC, published_at DESC NULLS LAST';

class PgArticleRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async listPublished({ hub = null, sort = 'new', pageSize, offset }) {
    const where = ['a.is_published = true'];
    const params = [];
    if (hub) {
      params.push(hub);
      where.push(`$${params.length} = ANY(a.hubs)`);
    }
    const order = sort === 'rating' ? ORDER_RATING : ORDER_NEW;
    params.push(pageSize, offset);
    const limitParam = `$${params.length - 1}`;
    const offsetParam = `$${params.length}`;
    const [items, count] = await Promise.all([
      this.pool.query(
        `SELECT ${CARD_FIELDS} FROM articles a WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ${limitParam} OFFSET ${offsetParam}`,
        params,
      ),
      this.pool.query(`SELECT count(*)::int AS total FROM articles a WHERE ${where.join(' AND ')}`, params.slice(0, params.length - 2)),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async findBySlug(slug) {
    const { rows } = await this.pool.query(
      `SELECT ${CARD_FIELDS} FROM articles a WHERE a.slug = $1 AND a.is_published = true`,
      [slug],
    );
    return rows[0] || null;
  }

  async findById(id) {
    const { rows } = await this.pool.query(
      `SELECT ${CARD_FIELDS} FROM articles a WHERE a.id = $1`,
      [id],
    );
    return rows[0] || null;
  }

  async listByAuthor(authorSlug, { pageSize, offset }) {
    const [items, count] = await Promise.all([
      this.pool.query(
        `SELECT ${CARD_FIELDS} FROM articles a WHERE a.author_slug = $1 AND a.is_published = true ORDER BY ${ORDER_NEW} LIMIT $2 OFFSET $3`,
        [authorSlug, pageSize, offset],
      ),
      this.pool.query(`SELECT count(*)::int AS total FROM articles WHERE author_slug = $1 AND is_published = true`, [authorSlug]),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async listSimilar({ slug, hubs, limit }) {
    const { rows } = await this.pool.query(
      `SELECT ${CARD_FIELDS} FROM articles a
       WHERE a.is_published = true AND a.slug <> $1 AND a.hubs && $2::text[]
       ORDER BY ${ORDER_RATING} LIMIT $3`,
      [slug, hubs, limit],
    );
    return rows;
  }

  async search({ q, pageSize, offset }) {
    const pattern = `%${q}%`;
    const where = `a.is_published = true AND (a.title ILIKE $1 OR a.excerpt ILIKE $1)`;
    const [items, count] = await Promise.all([
      this.pool.query(
        `SELECT ${CARD_FIELDS} FROM articles a WHERE ${where} ORDER BY ${ORDER_NEW} LIMIT $2 OFFSET $3`,
        [pattern, pageSize, offset],
      ),
      this.pool.query(`SELECT count(*)::int AS total FROM articles a WHERE ${where}`, [pattern]),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async listAll({ pageSize, offset }) {
    const [items, count] = await Promise.all([
      this.pool.query(
        `SELECT ${CARD_FIELDS} FROM articles a ORDER BY a.created_at DESC LIMIT $1 OFFSET $2`,
        [pageSize, offset],
      ),
      this.pool.query(`SELECT count(*)::int AS total FROM articles`),
    ]);
    return { items: items.rows, total: count.rows[0].total };
  }

  async create(row) {
    try {
      const { rows } = await this.pool.query(
        `INSERT INTO articles (title, slug, excerpt, content, cover_image, hubs, author_name, author_slug, is_published, published_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [row.title, row.slug, row.excerpt, row.content, row.cover_image, row.hubs, row.author_name, row.author_slug, row.is_published, row.published_at],
      );
      return rows[0];
    } catch (err) {
      if (err.code === '23505') throw new DuplicateSlugError();
      throw err;
    }
  }

  async update(id, row) {
    try {
      const { rows } = await this.pool.query(
        `UPDATE articles SET
         title = $2, slug = $3, excerpt = $4, content = $5, cover_image = $6,
         hubs = $7, author_name = $8, author_slug = $9, is_published = $10,
         published_at = $11, updated_at = now()
       WHERE id = $1 RETURNING *`,
        [id, row.title, row.slug, row.excerpt, row.content, row.cover_image, row.hubs, row.author_name, row.author_slug, row.is_published, row.published_at],
      );
      return rows[0] || null;
    } catch (err) {
      if (err.code === '23505') throw new DuplicateSlugError();
      throw err;
    }
  }

  async togglePublished(id) {
    const { rows } = await this.pool.query(
      `UPDATE articles SET
         is_published = NOT is_published,
         published_at = CASE WHEN is_published THEN NULL ELSE COALESCE(published_at, now()) END,
         updated_at = now()
       WHERE id = $1 RETURNING *`,
      [id],
    );
    return rows[0] || null;
  }

  async delete(id) {
    const { rowCount } = await this.pool.query(`DELETE FROM articles WHERE id = $1`, [id]);
    return rowCount > 0;
  }

  async incrementViews(id) {
    await this.pool.query(`UPDATE articles SET views = views + 1 WHERE id = $1`, [id]);
  }

  async countPublishedByHubs() {
    const { rows } = await this.pool.query(
      `SELECT unnest(hubs) AS hub, count(*)::int AS cnt FROM articles WHERE is_published = true GROUP BY hub`,
    );
    return Object.fromEntries(rows.map((r) => [r.hub, r.cnt]));
  }

  async counts() {
    const { rows } = await this.pool.query(
      `SELECT count(*)::int AS total,
              count(*) FILTER (WHERE is_published)::int AS published,
              count(*) FILTER (WHERE NOT is_published)::int AS drafts
       FROM articles`,
    );
    return rows[0];
  }
}

module.exports = { PgArticleRepository };
