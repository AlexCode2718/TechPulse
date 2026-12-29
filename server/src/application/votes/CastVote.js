'use strict';

const { IpHash } = require('../../domain/value-objects/ip-hash');
const { Vote } = require('../../domain/entities/vote');
const { ArticleNotFoundError } = require('../../domain/errors');

class CastVote {
  constructor(voteRepository, articleRepository, voteIpSalt) {
    this.voteRepository = voteRepository;
    this.articleRepository = articleRepository;
    this.voteIpSalt = voteIpSalt;
  }

  async execute({ slug, kind, ip }) {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new ArticleNotFoundError();
    }
    const vote = new Vote({ articleId: article.id, ipHash: IpHash.hash(ip, this.voteIpSalt), kind });
    return this.voteRepository.cast(vote.toRow());
  }
}

module.exports = { CastVote };
