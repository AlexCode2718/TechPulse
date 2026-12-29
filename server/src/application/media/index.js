'use strict';

const { MediaItem } = require('../../domain/entities/media');
const { NotFoundError, ValidationError } = require('../../domain/errors');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; 
const EXT_BY_MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

class MediaUseCases {
  constructor(mediaRepository, imageStorage) {
    this.mediaRepository = mediaRepository;
    this.imageStorage = imageStorage;
  }

  async list({ page = 1 } = {}) {
    const { pageParams } = require('../support/paginate');
    const { page: p, pageSize, offset } = pageParams(page, 20, 20);
    const { items, total } = await this.mediaRepository.list({ page: p, pageSize, offset });
    return { items, total, page: p, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }

  async create({ title, description, file }) {
    this.#validateFile(file);
    const imagePath = await this.imageStorage.save(file.buffer, EXT_BY_MIME[file.mimetype]);
    const item = new MediaItem({ title, description, imagePath });
    return this.mediaRepository.create(item.toRow());
  }

  async update(id, { title, description, file }) {
    const existing = await this.mediaRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Элемент медиатеки не найден', 'media_not_found');
    }
    let imagePath = existing.image_path;
    if (file) {
      this.#validateFile(file);
      imagePath = await this.imageStorage.save(file.buffer, EXT_BY_MIME[file.mimetype]);
      await this.imageStorage.remove(existing.image_path); 
    }
    const item = new MediaItem({ id, title: title ?? existing.title, description: description ?? existing.description, imagePath });
    return this.mediaRepository.update(id, item.toRow());
  }

  async delete(id) {
    const existing = await this.mediaRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Элемент медиатеки не найден', 'media_not_found');
    }
    await this.mediaRepository.delete(id);
    await this.imageStorage.remove(existing.image_path); 
  }

  #validateFile(file) {
    if (!file) {
      throw new ValidationError('Требуется файл изображения', [{ field: 'file', message: 'Файл обязателен' }]);
    }
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      throw new ValidationError('Неподдерживаемый формат', [{ field: 'file', message: 'Допустимы jpeg, png, webp' }]);
    }
    if (file.size > MAX_SIZE) {
      throw new ValidationError('Файл слишком большой', [{ field: 'file', message: 'Максимум 5 МБ' }]);
    }
  }
}

module.exports = { MediaUseCases };
