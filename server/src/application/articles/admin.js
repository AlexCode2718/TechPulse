'use strict';

const { ArticleNotFoundError } = require('../../domain/errors');
const { Slug } = require('../../domain/value-objects/slug');
const { HUB_SLUGS } = require('../../domain/dictionaries/hubs');
const { ValidationError } = require('../../domain/errors');
const { pageParams } = require('../support/paginate');

function normalizeArticleData(data) {
  const slug = new Slug(data.slug).value;
  const hubs = Array.isArray(data.hubs) ? data.hubs : [];
  const unknown = hubs.filter((h) => !HUB_SLUGS.includes(h));
  if (unknown.length) {
    throw new ValidationError('Неизвестные хабы', [{ field: 'hubs', message: `Неизвестные слаги: ${unknown.join(', ')}` }]);
  }
  if (!String(data.authorName ?? '').trim() || !String(data.authorSlug ?? '').trim()) {
    throw new ValidationError('Заполните имя и slug автора', [
      { field: 'authorName', message: 'Имя автора обязательно' },
      { field: 'authorSlug', message: 'Slug автора обязателен' },
    ]);
  }
  return {
    title: String(data.title).trim(),
    slug,
    excerpt: String(data.excerpt ?? '').trim(),
    content: String(data.content ?? ''),
    cover_image: data.coverImage ? String(data.coverImage).trim() : null,
    hubs,
    author_name: String(data.authorName).trim(),
    author_slug: new Slug(data.authorSlug).value,
    is_published: Boolean(data.isPublished),
    published_at: data.isPublished ? new Date() : null,
  };
}

class CreateArticle {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(data) {
    return this.articleRepository.create(normalizeArticleData(data));
  }
}

class UpdateArticle {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(id, data) {
    const existing = await this.articleRepository.findById(id);
    if (!existing) {
      throw new ArticleNotFoundError();
    }
    const merged = {
      title: data.title ?? existing.title,
      slug: data.slug ?? existing.slug,
      excerpt: data.excerpt ?? existing.excerpt,
      content: data.content ?? existing.content,
      coverImage: data.coverImage ?? existing.cover_image,
      hubs: data.hubs ?? existing.hubs,
      authorName: data.authorName ?? existing.author_name,
      authorSlug: data.authorSlug ?? existing.author_slug,
      isPublished: data.isPublished ?? existing.is_published,
    };
    const patch = normalizeArticleData(merged);
    if (!merged.isPublished) {
      patch.published_at = null;
    } else if (!existing.published_at) {
      patch.published_at = new Date();
    } else {
      patch.published_at = existing.published_at;
    }
    const row = await this.articleRepository.update(id, patch);
    if (!row) {
      throw new ArticleNotFoundError();
    }
    return row;
  }
}

class DeleteArticle {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(id) {
    const ok = await this.articleRepository.delete(id);
    if (!ok) {
      throw new ArticleNotFoundError();
    }
  }
}

class TogglePublication {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(id) {
    const row = await this.articleRepository.togglePublished(id);
    if (!row) {
      throw new ArticleNotFoundError();
    }
    return row;
  }
}

class ListArticles {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute({ page = 1 } = {}) {
    const { page: p, pageSize, offset } = pageParams(page, 20, 20);
    const { items, total } = await this.articleRepository.listAll({ page: p, pageSize, offset });
    return { items, total, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }
}

class GetArticleById {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(id) {
    const row = await this.articleRepository.findById(id);
    if (!row) {
      throw new ArticleNotFoundError();
    }
    return row;
  }
}

module.exports = { CreateArticle, UpdateArticle, DeleteArticle, TogglePublication, ListArticles, GetArticleById };
