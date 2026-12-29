'use strict';

const express = require('express');

function createApiRouter(controller) {
  const router = express.Router();
  router.get('/health', controller.health);
  router.get('/meta', controller.meta);
  router.get('/articles', controller.feed);
  router.get('/articles/:slug', controller.article);
  router.get('/articles/:slug/similar', controller.articleSimilar);
  router.get('/articles/:slug/comments', controller.articleComments);
  router.get('/hubs', controller.hubs);
  router.get('/hubs/:slug', controller.hub);
  router.get('/authors', controller.authors);
  router.get('/authors/:slug', controller.author);
  router.get('/search', controller.search);
  router.post('/articles/:slug/vote', controller.vote);
  router.post('/articles/:slug/comments', controller.comments);
  router.post('/contact', controller.contact);
  return router;
}

module.exports = { createApiRouter };
