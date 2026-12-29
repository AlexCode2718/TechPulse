'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

class LocalImageStorage {
  constructor(dir) {
    this.dir = dir;
  }

  async save(buffer, ext) {
    fs.mkdirSync(this.dir, { recursive: true });
    const name = `${crypto.randomUUID()}.${ext}`;
    await fs.promises.writeFile(path.join(this.dir, name), buffer);
    return `/uploads/media/${name}`;
  }

  async remove(imagePath) {
    if (!imagePath || !imagePath.startsWith('/uploads/media/')) return;
    const name = path.basename(imagePath);
    if (!/^[A-Za-z0-9._-]+$/.test(name)) return;
    await fs.promises.unlink(path.join(this.dir, name)).catch(() => {});
  }
}

module.exports = { LocalImageStorage };
