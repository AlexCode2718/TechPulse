'use strict';

const { ah } = require('./async-handler');
const { validate, voteSchema, commentSchema, contactSchema } = require('../validators/schemas');
const { HUBS } = require('../../domain/dictionaries/hubs');
const { AUTHORS } = require('../../domain/dictionaries/authors');

const OK_MESSAGE = 'Спасибо, ваше обращение принято';
const SITE_NAME = 'TechPulse';

function featureDisabled(res) {
  res.status(503).json({ error: { code: 'feature_disabled', message: 'Недоступно в демо-режиме (CONTENT_SOURCE=json)' } });
}

function createPublicApiController({ useCases, pool, dbMode, limiters }) {
  const publicArticle = (row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    coverImage: row.cover_image,
    hubs: row.hubs,
    authorName: row.author_name,
    authorSlug: row.author_slug,
    publishedAt: row.published_at,
    ratingUp: row.rating_up,
    ratingDown: row.rating_down,
    views: row.views,
    commentsCount: row.comments_count ?? 0,
  });

  const publicArticleFull = (row) => ({
    ...publicArticle(row),
    content: row.content,
    createdAt: row.created_at,
  });

  const publicComment = (row) => ({
    id: row.id,
    nickname: row.nickname,
    body: row.body,
    createdAt: row.created_at,
  });

  return {
    health: ah(async (req, res) => {
      if (!dbMode) {
        res.json({ status: 'ok', source: 'json', db: null });
        return;
      }
      try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', source: 'postgres', db: true });
      } catch (err) {
        res.status(503).json({ status: 'degraded', source: 'postgres', db: false });
      }
    }),

    meta: (req, res) => res.json({ siteName: SITE_NAME, dbMode, hubs: HUBS, authors: AUTHORS }),

    feed: ah(async (req, res) => {
      const feed = await useCases.getFeed.execute({ hub: req.query.hub, sort: req.query.sort, page: req.query.page });
      res.json({ items: feed.items.map(publicArticle), total: feed.total, page: feed.page, totalPages: feed.totalPages, sort: feed.sort, hub: feed.hub });
    }),

    article: ah(async (req, res) => {
      const article = await useCases.getArticleBySlug.execute(req.params.slug);
      res.json(publicArticleFull(article));
    }),

    articleSimilar: ah(async (req, res) => {
      const items = await useCases.getSimilar.execute(req.params.slug);
      res.json({ items: items.map(publicArticle) });
    }),

    articleComments: ah(async (req, res) => {
      if (!dbMode) return featureDisabled(res);
      const comments = await useCases.getPublishedComments.execute(req.params.slug);
      res.json({ items: comments.map(publicComment) });
    }),

    hubs: ah(async (req, res) => {
      const hubs = await useCases.getHubs.execute();
      res.json({ items: hubs });
    }),

    hub: ah(async (req, res) => {
      const data = await useCases.getHub.execute(req.params.slug, { page: req.query.page });
      res.json({
        hub: data.hub,
        articlesCount: data.articlesCount,
        items: data.items.map(publicArticle),
        page: data.page,
        totalPages: data.totalPages,
      });
    }),

    authors: ah(async (req, res) => {
      const authors = await useCases.getAuthors.execute();
      res.json({ items: authors });
    }),

    author: ah(async (req, res) => {
      const data = await useCases.getAuthor.execute(req.params.slug, { page: req.query.page });
      res.json({ author: data.author, items: data.items.map(publicArticle), page: data.page, totalPages: data.totalPages });
    }),

    search: ah(async (req, res) => {
      const result = await useCases.searchArticles.execute({ q: req.query.q, page: req.query.page });
      res.json({
        query: result.query,
        items: result.items.map(publicArticle),
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
      });
    }),

    vote: [
      limiters.voteLimiter,
      ah(async (req, res) => {
        if (!dbMode) return featureDisabled(res);
        const { kind } = validate(voteSchema, req.body);
        const counts = await useCases.castVote.execute({ slug: req.params.slug, kind, ip: req.ip });
        res.status(201).json(counts);
      }),
    ],

    comments: [
      limiters.commentLimiter,
      ah(async (req, res) => {
        if (!dbMode) return featureDisabled(res);
        const data = validate(commentSchema, req.body);
        await useCases.addComment.execute({ slug: req.params.slug, nickname: data.nickname, body: data.body, ip: req.ip });
        res.status(201).json({ message: 'Комментарий отправлен на модерацию' });
      }),
    ],

    contact: [
      limiters.contactLimiter,
      ah(async (req, res) => {
        const data = validate(contactSchema, req.body);
        if (data.honeypot) {
          res.status(201).json({ message: OK_MESSAGE });
          return;
        }
        await useCases.submitContactMessage.execute(
          {
            name: data.name,
            email: data.email,
            phone: data.phone || null,
            subject: data.subject,
            body: data.body,
            consent: true,
          },
          req.ip,
        );
        res.status(201).json({ message: OK_MESSAGE });
      }),
    ],
  };
}

module.exports = { createPublicApiController };
