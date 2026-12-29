'use strict';

const { ValidationError } = require('../errors');

const STATUSES = ['pending', 'published', 'rejected'];

class Comment {
  constructor({ id = null, articleId, nickname, body, status = 'pending', ipAddress = null, createdAt = null }) {
    const nick = String(nickname ?? '').trim();
    const text = String(body ?? '').trim();
    if (nick.length < 2 || nick.length > 50) {
      throw new ValidationError('Некорректный ник', [{ field: 'nickname', message: 'Ник должен быть от 2 до 50 символов' }]);
    }
    if (text.length < 2 || text.length > 2000) {
      throw new ValidationError('Некорректный текст комментария', [{ field: 'body', message: 'Текст должен быть от 2 до 2000 символов' }]);
    }
    if (!STATUSES.includes(status)) {
      throw new ValidationError('Некорректный статус комментария');
    }
    this.id = id;
    this.articleId = articleId;
    this.nickname = nick;
    this.body = text;
    this.status = status;
    this.ipAddress = ipAddress;
    this.createdAt = createdAt;
  }

  static fromRow(row) {
    if (!row) return null;
    return new Comment({
      id: row.id,
      articleId: row.article_id,
      nickname: row.nickname,
      body: row.body,
      status: row.status,
      ipAddress: row.ip_address,
      createdAt: row.created_at,
    });
  }

  toRow() {
    return {
      article_id: this.articleId,
      nickname: this.nickname,
      body: this.body,
      status: this.status,
      ip_address: this.ipAddress,
    };
  }
}

module.exports = { Comment, COMMENT_STATUSES: STATUSES };
