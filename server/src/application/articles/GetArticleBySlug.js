'use strict';

const { ArticleNotFoundError } = require('../../domain/errors');

class GetArticleBySlug {
  constructor(articleRepository) {
    this.articleRepository = articleRepository;
  }

  async execute(slug) {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new ArticleNotFoundError();
    }
    await this.articleRepository.incrementViews(article.id);
    article.views += 1;
    return article;
  }
}

module.exports = { GetArticleBySlug };
