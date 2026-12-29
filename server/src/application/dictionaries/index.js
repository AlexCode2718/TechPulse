'use strict';

const { HUBS, hubBySlug } = require('../../domain/dictionaries/hubs');
const { AUTHORS, authorBySlug } = require('../../domain/dictionaries/authors');
const { HubNotFoundError, AuthorNotFoundError } = require('../../domain/errors');

class GetHubs {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute() {
    const counts = await this.articleRepository.countPublishedByHubs();
    return HUBS.map((hub) => ({ ...hub, articlesCount: counts[hub.slug] ?? 0 }));
  }
}

class GetHub {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(slug, { page = 1 } = {}) {
    const hub = hubBySlug(slug);
    if (!hub) {
      throw new HubNotFoundError();
    }
    const { pageParams } = require('../support/paginate');
    const { page: p, pageSize, offset } = pageParams(page, 10, 10);
    const { items, total } = await this.articleRepository.listPublished({
      hub: hub.slug,
      sort: 'new',
      page: p,
      pageSize,
      offset,
    });
    return { hub, articlesCount: total, items, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }
}

class GetAuthors {
  async execute() {
    return AUTHORS;
  }
}

class GetAuthor {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(slug, { page = 1 } = {}) {
    const author = authorBySlug(slug);
    if (!author) {
      throw new AuthorNotFoundError();
    }
    const { pageParams } = require('../support/paginate');
    const { page: p, pageSize, offset } = pageParams(page, 10, 10);
    const { items, total } = await this.articleRepository.listByAuthor(author.slug, { page: p, pageSize, offset });
    return { author, items, total, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }
}

module.exports = { GetHubs, GetHub, GetAuthors, GetAuthor };
