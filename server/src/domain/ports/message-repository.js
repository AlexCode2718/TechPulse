'use strict';

class MessageRepository {
  async create() {
    throw new Error('MessageRepository.create не реализован');
  }

  async list() {
    throw new Error('MessageRepository.list не реализован');
  }

  async setStatus() {
    throw new Error('MessageRepository.setStatus не реализован');
  }

  async delete() {
    throw new Error('MessageRepository.delete не реализован');
  }

  async countNew() {
    throw new Error('MessageRepository.countNew не реализован');
  }

  async listRecentNew() {
    throw new Error('MessageRepository.listRecentNew не реализован');
  }
}

module.exports = { MessageRepository };
