'use strict';

const { DomainError } = require('../../domain/errors');

function notFoundHandler(req, res) {
  res.status(404).json({ error: { code: 'not_found', message: 'Ресурс не найден' } });
}

function errorHtml(status, message, stack) {
  const block = stack
    ? `<pre class="error-stack">${String(stack).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`
    : '';
  return (
    '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    `<title>${message} — TechPulse</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">` +
    '<link rel="stylesheet" href="/css/style.css"></head><body>' +
    '<main class="container main"><section class="error-page">' +
    `<h1>${status}</h1><p>${message}</p><a class="btn" href="/">Вернуться в ленту</a>${block}` +
    '</section></main></body></html>'
  );
}

function errorHandler(err, req, res, next) {
  const isApi = req.path.startsWith('/api/') || req.xhr;
  let status = 500;
  let code = 'internal_error';
  let message = 'Внутренняя ошибка сервера';
  let details;

  if (err instanceof DomainError) {
    status = err.status;
    code = err.code;
    message = err.message;
    details = err.details;
  } else if (err && err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    code = 'validation_error';
    message = 'Файл слишком большой (максимум 5 МБ)';
    details = [{ field: 'file', message: 'Превышен размер 5 МБ' }];
  } else if (err && err.code === 'UNSUPPORTED_MEDIA') {
    status = 400;
    code = 'validation_error';
    message = err.message;
  } else if (err && ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNRESET'].includes(err.code)) {
    status = 503;
    code = 'db_unavailable';
    message = 'База данных недоступна. Попробуйте позже.';
  }

  if (status >= 500) {
    console.error(`[techpulse] ${req.method} ${req.path}:`, err.message);
  }

  if (isApi) {
    res.status(status).json({ error: { code, message, details } });
    return;
  }
  const text = status === 404 ? 'Страница не найдена' : 'Что-то пошло не так. Мы уже чиним.';
  res.status(status).type('html').send(errorHtml(status, text, req.app.get('showStack') ? err.stack : null));
}

module.exports = { notFoundHandler, errorHandler };
