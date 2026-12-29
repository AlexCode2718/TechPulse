'use strict';

const { Comment } = require('../../domain/entities/comment');
const { ArticleNotFoundError, NotFoundError } = require('../../domain/errors');

class AddComment {
  constructor(commentRepository, articleRepository) {
    this.commentRepository = commentRepository;
    this.articleRepository = articleRepository;
  }

  async execute({ slug, nickname, body, ip = null }) {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new ArticleNotFoundError();
    }
    const comment = new Comment({
      articleId: article.id,
      nickname,
      body,
      status: 'pending',
      ipAddress: ip,
    });
    return this.commentRepository.create(comment.toRow());
  }
}

class GetPublishedComments {
  constructor(commentRepository, articleRepository) {
    this.commentRepository = commentRepository;
    this.articleRepository = articleRepository;
  }

  async execute(slug) {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new ArticleNotFoundError();
    }
    return this.commentRepository.listPublishedByArticle(article.id);
  }
}

class ListComments {
  constructor(commentRepository) {
    this.commentRepository = commentRepository;
  }

  async execute({ status = null, page = 1 } = {}) {
    const { pageParams } = require('../support/paginate');
    const { page: p, pageSize, offset } = pageParams(page, 20, 20);
    const { items, total } = await this.commentRepository.list({ status: status || null, page: p, pageSize, offset });
    return { items, total, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }
}

class ModerateComment {
  constructor(commentRepository) {
    this.commentRepository = commentRepository;
  }

  async execute(id, status) {
    if (!['published', 'rejected'].includes(status)) {
      const { ValidationError } = require('../../domain/errors');
      throw new ValidationError('Недопустимый статус модерации', [{ field: 'status', message: 'Допустимы published | rejected' }]);
    }
    const row = await this.commentRepository.setStatus(id, status);
    if (!row) {
      throw new NotFoundError('Комментарий не найден', 'comment_not_found');
    }
    return row;
  }
}

class DeleteComment {
  constructor(commentRepository) {
    this.commentRepository = commentRepository;
  }

  async execute(id) {
    const ok = await this.commentRepository.delete(id);
    if (!ok) {
      throw new NotFoundError('Комментарий не найден', 'comment_not_found');
    }
  }
}

module.exports = { AddComment, GetPublishedComments, ListComments, ModerateComment, DeleteComment };
