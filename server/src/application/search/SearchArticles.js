'use strict';

class SearchArticles {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute({ q = '', page = 1 } = {}) {
    const { pageParams } = require('../support/paginate');
    const { page: p, pageSize, offset } = pageParams(page, 10, 10);
    const query = String(q).trim();
    if (!query) {
      return { items: [], total: 0, page: p, pageSize, totalPages: 1, query: '' };
    }
    const { items, total } = await this.articleRepository.search({ q: query, page: p, pageSize, offset });
    return { items, total, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)), query };
  }
}

module.exports = { SearchArticles };
