'use strict';

const { ArticleNotFoundError } = require('../../domain/errors');

class GetSimilar {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(slug, limit = 3) {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new ArticleNotFoundError();
    }
    return this.articleRepository.listSimilar({
      slug: article.slug,
      hubs: article.hubs,
      limit,
    });
  }
}

module.exports = { GetSimilar };
