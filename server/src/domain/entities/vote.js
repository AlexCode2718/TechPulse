'use strict';

const { ValidationError } = require('../errors');

const KINDS = ['up', 'down'];

class Vote {
  constructor({ articleId, ipHash, kind, createdAt = null }) {
    if (!KINDS.includes(kind)) {
      throw new ValidationError('Некорректный вид голоса', [{ field: 'kind', message: 'Допустимы только up | down' }]);
    }
    this.articleId = articleId;
    this.ipHash = ipHash;
    this.kind = kind;
    this.createdAt = createdAt;
  }

  toRow() {
    return { article_id: this.articleId, ip_hash: this.ipHash, kind: this.kind };
  }
}

module.exports = { Vote, VOTE_KINDS: KINDS };
