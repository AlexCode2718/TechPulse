'use strict';

const { ValidationError } = require('../errors');

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

class Slug {
  static normalize(value) {
    return String(value ?? '')
      .toLowerCase()
      .trim()
      .split('')
      .map((ch) => (ch in TRANSLIT ? TRANSLIT[ch] : ch))
      .join('')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 255);
  }

  constructor(value) {
    const normalized = Slug.normalize(value);
    if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(normalized)) {
      throw new ValidationError('Некорректный slug: строчные латинские буквы, цифры и дефисы');
    }
    this.value = normalized;
  }

  toString() {
    return this.value;
  }
}

module.exports = { Slug };
