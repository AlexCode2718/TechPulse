'use strict';

const { ValidationError } = require('../errors');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

class Email {
  constructor(value) {
    const normalized = String(value ?? '').trim().toLowerCase();
    if (normalized.length > 254 || !EMAIL_RE.test(normalized)) {
      throw new ValidationError('Некорректный e-mail');
    }
    this.value = normalized;
  }

  toString() {
    return this.value;
  }
}

module.exports = { Email };
