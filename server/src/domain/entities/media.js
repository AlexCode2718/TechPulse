'use strict';

class MediaItem {
  constructor({ id = null, title, description = null, imagePath, createdAt = null }) {
    const t = String(title ?? '').trim();
    if (t.length < 1 || t.length > 255) {
      throw new ValidationError('Некорректное название медиэлемента');
    }
    this.id = id;
    this.title = t;
    this.description = description ? String(description).trim() : null;
    this.imagePath = imagePath;
    this.createdAt = createdAt;
  }

  static fromRow(row) {
    if (!row) return null;
    return new MediaItem({
      id: row.id,
      title: row.title,
      description: row.description,
      imagePath: row.image_path,
      createdAt: row.created_at,
    });
  }

  toRow() {
    return { title: this.title, description: this.description, image_path: this.imagePath };
  }
}

module.exports = { MediaItem };
