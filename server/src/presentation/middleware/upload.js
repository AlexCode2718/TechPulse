'use strict';

const multer = require('multer');

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) {
      const err = new Error('Допустимые форматы: jpeg, png, webp');
      err.code = 'UNSUPPORTED_MEDIA';
      cb(err);
      return;
    }
    cb(null, true);
  },
}).single('file');

module.exports = { uploadMedia };
