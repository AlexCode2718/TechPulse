'use strict';

const express = require('express');
const { requireAdmin } = require('../middleware/auth-guard');
const { requireCsrf } = require('../middleware/csrf');

function createAdminApiRouter(controller, { limiters }) {
  const router = express.Router();

  router.post('/login', limiters.loginLimiter, controller.login);
  router.post('/logout', requireCsrf, controller.logout);
  router.get('/session', controller.session);

  router.use(requireAdmin);
  router.use((req, res, next) => (['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? next() : requireCsrf(req, res, next)));

  router.get('/articles', controller.articlesList);
  router.get('/articles/:id', controller.articlesOne);
  router.post('/articles', controller.articlesCreate);
  router.put('/articles/:id', controller.articlesUpdate);
  router.delete('/articles/:id', controller.articlesDelete);
  router.post('/articles/:id/toggle', controller.articlesToggle);

  router.get('/media', controller.mediaList);
  router.post('/media', controller.mediaCreate);
  router.put('/media/:id', controller.mediaUpdate);
  router.delete('/media/:id', controller.mediaDelete);

  router.get('/comments', controller.commentsList);
  router.put('/comments/:id', controller.commentsSetStatus);
  router.delete('/comments/:id', controller.commentsDelete);

  router.get('/messages', controller.messagesList);
  router.put('/messages/:id', controller.messagesSetStatus);
  router.delete('/messages/:id', controller.messagesDelete);

  router.get('/stats', controller.stats);
  router.put('/password', controller.password);
  router.get('/meta', controller.meta);
  return router;
}

module.exports = { createAdminApiRouter };
