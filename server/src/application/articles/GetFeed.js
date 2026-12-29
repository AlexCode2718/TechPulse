'use strict';

const { pageParams } = require('../support/paginate');

const PAGE_SIZE = 10; 
const SORTS = ['new', 'rating'];

class GetFeed {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute({ hub = null, sort = 'new', page = 1 } = {}) {
    const { page: p, pageSize, offset } = pageParams(page, PAGE_SIZE, PAGE_SIZE);
    const safeSort = SORTS.includes(sort) ? sort : 'new';
    const { items, total } = await this.articleRepository.listPublished({
      hub: hub || null,
      sort: safeSort,
      page: p,
      pageSize,
      offset,
    });
    return {
      items,
      total,
      page: p,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      sort: safeSort,
      hub: hub || null,
    };
  }
}

module.exports = { GetFeed };
