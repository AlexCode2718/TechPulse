'use strict';

class ArticleRepository {
  async listPublished() {
    throw new Error('ArticleRepository.listPublished не реализован');
  }

  async findBySlug() {
    throw new Error('ArticleRepository.findBySlug не реализован');
  }

  async findById() {
    throw new Error('ArticleRepository.findById не реализован');
  }

  async listByAuthor() {
    throw new Error('ArticleRepository.listByAuthor не реализован');
  }

  async listSimilar() {
    throw new Error('ArticleRepository.listSimilar не реализован');
  }

  async search() {
    throw new Error('ArticleRepository.search не реализован');
  }

  async listAll() {
    throw new Error('ArticleRepository.listAll не реализован');
  }

  async create() {
    throw new Error('ArticleRepository.create не реализован');
  }

  async update() {
    throw new Error('ArticleRepository.update не реализован');
  }

  async togglePublished() {
    throw new Error('ArticleRepository.togglePublished не реализован');
  }

  async delete() {
    throw new Error('ArticleRepository.delete не реализован');
  }

  async incrementViews() {
    throw new Error('ArticleRepository.incrementViews не реализован');
  }

  async countPublishedByHubs() {
    throw new Error('ArticleRepository.countPublishedByHubs не реализован');
  }

  async counts() {
    throw new Error('ArticleRepository.counts не реализован');
  }
}

module.exports = { ArticleRepository };
