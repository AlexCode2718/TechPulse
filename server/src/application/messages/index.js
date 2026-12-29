'use strict';

const { Message } = require('../../domain/entities/message');
const { NotFoundError, ValidationError } = require('../../domain/errors');

class SubmitContactMessage {
  constructor(messageRepository) {
    this.messageRepository = messageRepository;
  }

  async execute(data, ip = null) {
    const message = new Message({ ...data, status: 'new', ipAddress: ip });
    return this.messageRepository.create(message.toRow());
  }
}

class ListMessages {
  constructor(messageRepository) {
    this.messageRepository = messageRepository;
  }

  async execute({ status = null, page = 1 } = {}) {
    const { pageParams } = require('../support/paginate');
    const { page: p, pageSize, offset } = pageParams(page, 20, 20);
    const { items, total } = await this.messageRepository.list({ status: status || null, page: p, pageSize, offset });
    return { items, total, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }
}

class SetMessageStatus {
  constructor(messageRepository) {
    this.messageRepository = messageRepository;
  }

  async execute(id, status) {
    if (!['new', 'in_progress', 'done'].includes(status)) {
      throw new ValidationError('Недопустимый статус', [{ field: 'status', message: 'Допустимы new | in_progress | done' }]);
    }
    const row = await this.messageRepository.setStatus(id, status);
    if (!row) {
      throw new NotFoundError('Обращение не найдено', 'message_not_found');
    }
    return row;
  }
}

class DeleteMessage {
  constructor(messageRepository) {
    this.messageRepository = messageRepository;
  }

  async execute(id) {
    const ok = await this.messageRepository.delete(id);
    if (!ok) {
      throw new NotFoundError('Обращение не найдено', 'message_not_found');
    }
  }
}

module.exports = { SubmitContactMessage, ListMessages, SetMessageStatus, DeleteMessage };
