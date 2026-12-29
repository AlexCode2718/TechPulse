'use strict';

const { ah } = require('./async-handler');
const { HUBS } = require('../../domain/dictionaries/hubs');
const { AUTHORS } = require('../../domain/dictionaries/authors');
const { uploadMedia } = require('../middleware/upload');
const {
  validate,
  articleSchema,
  commentStatusSchema,
  messageStatusSchema,
  passwordSchema,
} = require('../validators/schemas');

function createAdminApiController({ useCases }) {
  const id = (value) => Number(value);

  return {
    articlesList: ah(async (req, res) => res.json(await useCases.listArticles.execute({ page: req.query.page }))),
    articlesOne: ah(async (req, res) => res.json(await useCases.getArticleById.execute(id(req.params.id)))),
    articlesCreate: ah(async (req, res) => res.status(201).json(await useCases.createArticle.execute(validate(articleSchema, req.body)))),
    articlesUpdate: ah(async (req, res) => res.json(await useCases.updateArticle.execute(id(req.params.id), validate(articleSchema, req.body)))),
    articlesDelete: ah(async (req, res) => {
      await useCases.deleteArticle.execute(id(req.params.id));
      res.status(204).end();
    }),
    articlesToggle: ah(async (req, res) => res.json(await useCases.togglePublication.execute(id(req.params.id)))),

    mediaList: ah(async (req, res) => res.json(await useCases.media.list({ page: req.query.page }))),
    mediaCreate: [
      uploadMedia,
      ah(async (req, res) => res.status(201).json(await useCases.media.create({ title: req.body.title, description: req.body.description, file: req.file }))),
    ],
    mediaUpdate: [
      uploadMedia,
      ah(async (req, res) => res.json(await useCases.media.update(id(req.params.id), { title: req.body.title, description: req.body.description, file: req.file }))),
    ],
    mediaDelete: ah(async (req, res) => {
      await useCases.media.delete(id(req.params.id));
      res.status(204).end();
    }),

    commentsList: ah(async (req, res) => res.json(await useCases.listComments.execute({ status: req.query.status, page: req.query.page }))),
    commentsSetStatus: ah(async (req, res) => res.json(await useCases.moderateComment.execute(id(req.params.id), validate(commentStatusSchema, req.body).status))),
    commentsDelete: ah(async (req, res) => {
      await useCases.deleteComment.execute(id(req.params.id));
      res.status(204).end();
    }),

    messagesList: ah(async (req, res) => res.json(await useCases.listMessages.execute({ status: req.query.status, page: req.query.page }))),
    messagesSetStatus: ah(async (req, res) => res.json(await useCases.setMessageStatus.execute(id(req.params.id), validate(messageStatusSchema, req.body).status))),
    messagesDelete: ah(async (req, res) => {
      await useCases.deleteMessage.execute(id(req.params.id));
      res.status(204).end();
    }),

    stats: ah(async (req, res) => res.json(await useCases.getStats.execute())),
    password: ah(async (req, res) => {
      const data = validate(passwordSchema, req.body);
      await useCases.changePassword.execute({ adminId: req.session.adminId, currentPassword: data.currentPassword, newPassword: data.newPassword });
      res.json({ ok: true });
    }),

    meta: (req, res) => res.json({ hubs: HUBS, authors: AUTHORS }),
  };
}

module.exports = { createAdminApiController };
