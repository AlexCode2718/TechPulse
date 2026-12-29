'use strict';

function requireCsrf(req, res, next) {
  const sessionToken = req.session && req.session.csrfToken;
  const headerToken = req.headers['x-csrf-token'];
  if (!sessionToken || !headerToken || headerToken !== sessionToken) {
    res.status(403).json({ error: { code: 'csrf_failed', message: 'CSRF-токен отсутствует или не совпадает' } });
    return;
  }
  next();
}

module.exports = { requireCsrf };
