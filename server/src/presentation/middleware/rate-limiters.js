'use strict';

const rateLimit = require('express-rate-limit');

function createRateLimiters(env) {
  if (env.NODE_ENV === 'test') {
    const pass = (req, res, next) => next();
    return { globalLimiter: pass, contactLimiter: pass, commentLimiter: pass, voteLimiter: pass, loginLimiter: pass };
  }
  const tooMany = {
    message: { error: { code: 'rate_limited', message: 'Слишком много запросов. Подождите немного.' } },
    handler: (req, res) => res.status(429).json({ error: { code: 'rate_limited', message: 'Слишком много запросов. Подождите немного.' } }),
  };
  return {
    globalLimiter: rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false, ...tooMany }),
    contactLimiter: rateLimit({ windowMs: 10 * 60 * 1000, limit: 3, standardHeaders: true, legacyHeaders: false, ...tooMany }),
    commentLimiter: rateLimit({ windowMs: 10 * 60 * 1000, limit: 3, standardHeaders: true, legacyHeaders: false, ...tooMany }),
    voteLimiter: rateLimit({ windowMs: 10 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, ...tooMany }),
    loginLimiter: rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, ...tooMany }),
  };
}

module.exports = { createRateLimiters };
