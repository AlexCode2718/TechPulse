'use strict';

const { UnauthorizedError } = require('../../domain/errors');

function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    next();
    return;
  }
  next(new UnauthorizedError());
}

module.exports = { requireAdmin };
