'use strict';

class Article {
  constructor(fields) {
    this.id = fields.id ?? null;
    this.title = fields.title;
    this.slug = fields.slug;
    this.excerpt = fields.excerpt;
    this.content = fields.content;
    this.coverImage = fields.coverImage ?? null;
    this.hubs = fields.hubs ?? [];
    this.authorName = fields.authorName;
    this.authorSlug = fields.authorSlug;
    this.isPublished = Boolean(fields.isPublished);
    this.publishedAt = fields.publishedAt ?? null;
    this.views = fields.views ?? 0;
    this.ratingUp = fields.ratingUp ?? 0;
    this.ratingDown = fields.ratingDown ?? 0;
    this.createdAt = fields.createdAt ?? null;
    this.updatedAt = fields.updatedAt ?? null;
    this.commentsCount = fields.commentsCount ?? 0;
  }

  get score() {
    return this.ratingUp - this.ratingDown;
  }

  static fromRow(row) {
    if (!row) return null;
    return new Article({
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      content: row.content,
      coverImage: row.cover_image,
      hubs: row.hubs ?? [],
      authorName: row.author_name,
      authorSlug: row.author_slug,
      isPublished: row.is_published,
      publishedAt: row.published_at,
      views: row.views,
      ratingUp: row.rating_up,
      ratingDown: row.rating_down,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      commentsCount: row.comments_count,
    });
  }

  toRow() {
    return {
      title: this.title,
      slug: this.slug,
      excerpt: this.excerpt,
      content: this.content,
      cover_image: this.coverImage,
      hubs: this.hubs,
      author_name: this.authorName,
      author_slug: this.authorSlug,
      is_published: this.isPublished,
      published_at: this.publishedAt,
    };
  }
}

module.exports = { Article };
