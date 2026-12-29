'use strict';

class CommentRepository {
  async listPublishedByArticle() {
    throw new Error('CommentRepository.listPublishedByArticle не реализован');
  }

  async create() {
    throw new Error('CommentRepository.create не реализован');
  }

  async list() {
    throw new Error('CommentRepository.list не реализован');
  }

  async setStatus() {
    throw new Error('CommentRepository.setStatus не реализован');
  }

  async delete() {
    throw new Error('CommentRepository.delete не реализован');
  }

  async countPending() {
    throw new Error('CommentRepository.countPending не реализован');
  }

  async listRecentPending() {
    throw new Error('CommentRepository.listRecentPending не реализован');
  }
}

module.exports = { CommentRepository };
