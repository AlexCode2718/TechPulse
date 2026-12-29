'use strict';

const crypto = require('node:crypto');
const { ah } = require('./async-handler');
const { validate, loginSchema } = require('../validators/schemas');

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function createAdminAuthController({ useCases, env }) {
  return {
    login: [
      ah(async (req, res) => {
        const data = validate(loginSchema, req.body);
        const admin = await useCases.loginAdmin.execute(data);
        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
        res.cookie('csrf_token', req.session.csrfToken, {
          httpOnly: false,
          sameSite: 'lax',
          secure: env.SESSION_SECURE,
          maxAge: SESSION_TTL_MS,
          path: '/',
        });
        await new Promise((resolve) => req.session.save(resolve));
        res.json({ ok: true, username: admin.username });
      }),
    ],

    logout: (req, res) => {
      res.clearCookie('csrf_token', { path: '/' });
      req.session.destroy(() => res.json({ ok: true }));
    },

    session: (req, res) =>
      res.json({ authenticated: Boolean(req.session.adminId), username: req.session.adminUsername || null }),
  };
}

module.exports = { createAdminAuthController };
