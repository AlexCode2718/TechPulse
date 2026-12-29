'use strict';

const http = require('node:http');
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');

const { loadEnv } = require('./config/env');
const { buildContainer } = require('./config/container');
const { createRateLimiters } = require('./presentation/middleware/rate-limiters');
const { createSpaShell } = require('./presentation/middleware/spa-shell');
const { notFoundHandler, errorHandler } = require('./presentation/middleware/error-handler');
const { createPublicApiController } = require('./presentation/controllers/public-api');
const { createAdminAuthController } = require('./presentation/controllers/admin-auth');
const { createAdminApiController } = require('./presentation/controllers/admin-api');
const { createApiRouter } = require('./presentation/routes/api');
const { createAdminApiRouter } = require('./presentation/routes/admin-api');

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function createApp({ env: envOverrides, overrides, vite } = {}) {
  const env = loadEnv(envOverrides);
  const { repos, pool, useCases } = buildContainer({ env, overrides });
  const dbMode = env.CONTENT_SOURCE === 'postgres';
  const limiters = createRateLimiters(env);
  const isDev = env.NODE_ENV === 'development';

  const app = express();
  app.set('showStack', isDev);

  app.use(helmet(isDev ? { contentSecurityPolicy: false } : {}));
  if (env.NODE_ENV !== 'test') {
    app.use(morgan(isDev ? 'dev' : 'combined'));
  }
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(
    session({
      name: 'techpulse.sid',
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: 'lax', secure: env.SESSION_SECURE, maxAge: SESSION_TTL_MS },
    }),
  );

  app.use(express.static(env.paths.public, { maxAge: env.NODE_ENV === 'production' ? '1d' : 0 }));

  app.get('/uploads/media/:filename', (req, res) => {
    if (!/^[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/.test(req.params.filename)) {
      res.status(400).end();
      return;
    }
    res.sendFile(path.join(env.paths.uploads, req.params.filename), (err) => {
      if (err && err.code === 'ENOENT') res.status(404).end();
      else if (err) res.status(500).end();
    });
  });

  if (vite) {
    app.use(vite.middlewares);
  }

  app.use(limiters.globalLimiter);

  const adminController = {
    ...createAdminAuthController({ useCases, env }),
    ...createAdminApiController({ useCases }),
  };
  app.use('/api', createApiRouter(createPublicApiController({ useCases, pool, dbMode, limiters })));
  app.use('/api/admin', createAdminApiRouter(adminController, { limiters }));

  app.use(createSpaShell({ env, vite, articleRepository: repos.articleRepository }));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  (async () => {
    const env = loadEnv();
    const isDev = env.NODE_ENV === 'development';
    let vite = null;
    if (isDev) {
      const { createServer: createViteServer } = await import('vite');
      vite = await createViteServer({
        configFile: path.join(env.paths.root, 'client', 'vite.config.js'),
        server: { middlewareMode: true },
        appType: 'custom',
      });
    }
    const app = createApp({ vite });
    const server = http.createServer(app);
    if (vite) {
      server.on('upgrade', (req, socket, head) => {
        try {
          vite.ws.handleUpgrade(req, socket, head);
        } catch {
          socket.destroy();
        }
      });
    }
    server.listen(env.PORT, () => {
      console.log(`[techpulse] ${env.NODE_ENV} | source=${env.CONTENT_SOURCE} | http://localhost:${env.PORT}`);
    });
  })().catch((err) => {
    console.error('[techpulse] ошибка запуска:', err);
    process.exit(1);
  });
}

module.exports = { createApp };
