'use strict';

const { createPool } = require('../infrastructure/db/postgres-client');
const { PgArticleRepository } = require('../infrastructure/db/repositories/pg-article-repository');
const { PgCommentRepository } = require('../infrastructure/db/repositories/pg-comment-repository');
const { PgMediaRepository } = require('../infrastructure/db/repositories/pg-media-repository');
const { PgMessageRepository } = require('../infrastructure/db/repositories/pg-message-repository');
const { PgVoteRepository } = require('../infrastructure/db/repositories/pg-vote-repository');
const { PgAdminRepository } = require('../infrastructure/db/repositories/pg-admin-repository');
const { JsonFileArticleRepository } = require('../infrastructure/file-storage/json-file-article-repository');
const { JsonFileMediaRepository } = require('../infrastructure/file-storage/json-file-media-repository');
const { LocalImageStorage } = require('../infrastructure/file-storage/local-image-storage');
const { hasher } = require('../infrastructure/auth/bcrypt');

const { GetFeed } = require('../application/articles/GetFeed');
const { GetArticleBySlug } = require('../application/articles/GetArticleBySlug');
const { GetSimilar } = require('../application/articles/GetSimilar');
const { CreateArticle, UpdateArticle, DeleteArticle, TogglePublication, ListArticles, GetArticleById } = require('../application/articles/admin');
const { AddComment, GetPublishedComments, ListComments, ModerateComment, DeleteComment } = require('../application/comments');
const { CastVote } = require('../application/votes/CastVote');
const { MediaUseCases } = require('../application/media');
const { SearchArticles } = require('../application/search/SearchArticles');
const { SubmitContactMessage, ListMessages, SetMessageStatus, DeleteMessage } = require('../application/messages');
const { LoginAdmin, ChangePassword, GetStats } = require('../application/auth');
const { GetHubs, GetHub, GetAuthors, GetAuthor } = require('../application/dictionaries');

function buildContainer({ env, overrides = {} }) {
  const pool = createPool(env); 

  const repos = {
    articleRepository: env.CONTENT_SOURCE === 'postgres' ? new PgArticleRepository(pool) : new JsonFileArticleRepository(`${env.paths.data}/articles.json`),
    mediaRepository: env.CONTENT_SOURCE === 'postgres' ? new PgMediaRepository(pool) : new JsonFileMediaRepository(`${env.paths.data}/media.json`),
    commentRepository: new PgCommentRepository(pool),
    messageRepository: new PgMessageRepository(pool),
    voteRepository: new PgVoteRepository(pool),
    adminRepository: new PgAdminRepository(pool),
    imageStorage: new LocalImageStorage(env.paths.uploads),
    ...overrides,
  };

  const useCases = {
    getFeed: new GetFeed(repos.articleRepository),
    getArticleBySlug: new GetArticleBySlug(repos.articleRepository),
    getSimilar: new GetSimilar(repos.articleRepository),
    listArticles: new ListArticles(repos.articleRepository),
    getArticleById: new GetArticleById(repos.articleRepository),
    createArticle: new CreateArticle(repos.articleRepository),
    updateArticle: new UpdateArticle(repos.articleRepository),
    deleteArticle: new DeleteArticle(repos.articleRepository),
    togglePublication: new TogglePublication(repos.articleRepository),
    searchArticles: new SearchArticles(repos.articleRepository),
    getHubs: new GetHubs(repos.articleRepository),
    getHub: new GetHub(repos.articleRepository),
    getAuthors: new GetAuthors(),
    getAuthor: new GetAuthor(repos.articleRepository),
    addComment: new AddComment(repos.commentRepository, repos.articleRepository),
    getPublishedComments: new GetPublishedComments(repos.commentRepository, repos.articleRepository),
    listComments: new ListComments(repos.commentRepository),
    moderateComment: new ModerateComment(repos.commentRepository),
    deleteComment: new DeleteComment(repos.commentRepository),
    castVote: new CastVote(repos.voteRepository, repos.articleRepository, env.VOTE_IP_SALT),
    media: new MediaUseCases(repos.mediaRepository, repos.imageStorage),
    submitContactMessage: new SubmitContactMessage(repos.messageRepository),
    listMessages: new ListMessages(repos.messageRepository),
    setMessageStatus: new SetMessageStatus(repos.messageRepository),
    deleteMessage: new DeleteMessage(repos.messageRepository),
    loginAdmin: new LoginAdmin(repos.adminRepository, hasher),
    changePassword: new ChangePassword(repos.adminRepository, hasher),
    getStats: new GetStats(repos.articleRepository, repos.commentRepository, repos.messageRepository, repos.mediaRepository),
  };

  return { env, pool, repos, useCases };
}

module.exports = { buildContainer };
