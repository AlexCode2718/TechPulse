'use strict';

const { GetFeed } = require('../src/application/articles/GetFeed');
const { CreateArticle, TogglePublication } = require('../src/application/articles/admin');
const { AddComment, ModerateComment } = require('../src/application/comments');
const { CastVote } = require('../src/application/votes/CastVote');
const { SearchArticles } = require('../src/application/search/SearchArticles');
const { SubmitContactMessage } = require('../src/application/messages');
const { LoginAdmin, ChangePassword } = require('../src/application/auth');
const { FakeArticleRepository, FakeCommentRepository, FakeMessageRepository, FakeVoteRepository, FakeAdminRepository, fakeHasher } = require('./fakes');
const { ValidationError, DuplicateVoteError, DuplicateSlugError, AccountLockedError, InvalidCredentialsError, UnauthorizedError } = require('../src/domain/errors');

const row = (over = {}) => ({
  id: 1, title: 'Статья', slug: 'statya', excerpt: 'ex', content: 'text',
  cover_image: null, hubs: ['development'], author_name: 'Автор', author_slug: 'author',
  is_published: true, published_at: '2026-12-01T00:00:00Z', views: 1,
  rating_up: 0, rating_down: 0, created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z',
  ...over,
});

describe('GetFeed', () => {
  test('сортировка rating упорядочивает по убыванию счёта', async () => {
    const repo = new FakeArticleRepository([
      row({ id: 1, slug: 'a', rating_up: 1, rating_down: 5, published_at: '2026-12-03T00:00:00Z' }),
      row({ id: 2, slug: 'b', rating_up: 10, rating_down: 0, published_at: '2026-12-02T00:00:00Z' }),
      row({ id: 3, slug: 'c', rating_up: 3, rating_down: 3, published_at: '2026-12-04T00:00:00Z' }),
    ]);
    const feed = await new GetFeed(repo).execute({ sort: 'rating', page: 1 });
    expect(feed.items.map((i) => i.slug)).toEqual(['b', 'c', 'a']);
  });

  test('пагинация: 12 статей → 2 страницы по 10', async () => {
    const rows = Array.from({ length: 12 }, (_, i) => row({ id: i + 1, slug: `s${i}`, published_at: `2026-12-${String(20 - i).padStart(2, '0')}T00:00:00Z` }));
    const feed = await new GetFeed(new FakeArticleRepository(rows)).execute({ page: 2 });
    expect(feed.total).toBe(12);
    expect(feed.totalPages).toBe(2);
    expect(feed.items).toHaveLength(2);
  });
});

describe('CastVote', () => {
  test('один голос с IP: повторный бросает DuplicateVoteError', async () => {
    const articles = new FakeArticleRepository([row({ id: 7, slug: 'vote-me' })]);
    const votes = new FakeVoteRepository();
    const useCase = new CastVote(votes, articles, 'salt');
    await useCase.execute({ slug: 'vote-me', kind: 'up', ip: '1.2.3.4' });
    await expect(useCase.execute({ slug: 'vote-me', kind: 'down', ip: '1.2.3.4' })).rejects.toThrow(DuplicateVoteError);
    expect(votes.counts.get(7)).toEqual({ up: 1, down: 0 });
  });

  test('другой IP голосует успешно', async () => {
    const articles = new FakeArticleRepository([row({ id: 7, slug: 'vote-me' })]);
    const votes = new FakeVoteRepository();
    const useCase = new CastVote(votes, articles, 'salt');
    await useCase.execute({ slug: 'vote-me', kind: 'up', ip: '1.2.3.4' });
    const second = await useCase.execute({ slug: 'vote-me', kind: 'down', ip: '5.6.7.8' });
    expect(second).toEqual({ up: 1, down: 1 });
  });
});

describe('AddComment', () => {
  test('новый комментарий уходит на модерацию (pending)', async () => {
    const articles = new FakeArticleRepository([row({ id: 3, slug: 'c' })]);
    const comments = new FakeCommentRepository();
    const created = await new AddComment(comments, articles).execute({ slug: 'c', nickname: 'reader', body: 'Текст комментария', ip: '1.1.1.1' });
    expect(created.status).toBe('pending');
    expect(created.article_id).toBe(3);
  });

  test('короткий ник → ValidationError', async () => {
    const articles = new FakeArticleRepository([row({ id: 3, slug: 'c' })]);
    await expect(new AddComment(new FakeCommentRepository(), articles).execute({ slug: 'c', nickname: 'a', body: 'длинный текст' }))
      .rejects.toThrow(ValidationError);
  });
});

describe('SubmitContactMessage', () => {
  test('валидное обращение сохраняется со статусом new', async () => {
    const messages = new FakeMessageRepository();
    const saved = await new SubmitContactMessage(messages).execute({
      name: 'Читатель', email: 'reader@example.com', subject: 'topic',
      body: 'Очень интересное сообщение про тему', consent: true,
    });
    expect(saved.status).toBe('new');
    expect(saved.email).toBe('reader@example.com');
  });

  test('некорректный e-mail → ValidationError', async () => {
    await expect(new SubmitContactMessage(new FakeMessageRepository()).execute({
      name: 'Читатель', email: 'not-an-email', subject: 'topic', body: 'Сообщение достаточной длины', consent: true,
    })).rejects.toThrow(ValidationError);
  });
});

describe('LoginAdmin', () => {
  test('после 5 неудачных попыток аккаунт блокируется', async () => {
    const repo = new FakeAdminRepository();
    const useCase = new LoginAdmin(repo, fakeHasher);
    for (let i = 0; i < 4; i += 1) {
      await expect(useCase.execute({ username: 'admin', password: 'wrong' })).rejects.toThrow(InvalidCredentialsError);
    }
    await expect(useCase.execute({ username: 'admin', password: 'wrong' })).rejects.toThrow(AccountLockedError);
    await expect(useCase.execute({ username: 'admin', password: 'secret123' })).rejects.toThrow(AccountLockedError);
  });

  test('успешный вход сбрасывает счётчик неудач', async () => {
    const repo = new FakeAdminRepository();
    const useCase = new LoginAdmin(repo, fakeHasher);
    await useCase.execute({ username: 'admin', password: 'secret123' });
    expect(repo.resetCount).toBe(1);
    expect(repo.users[0].failed_attempts).toBe(0);
  });
});

describe('ChangePassword', () => {
  test('ограничения на сложность сняты: простой пароль принимается', async () => {
    const repo = new FakeAdminRepository();
    await new ChangePassword(repo, fakeHasher).execute({ adminId: 1, currentPassword: 'secret123', newPassword: 'abc' });
    expect(repo.passwordUpdates).toHaveLength(1);
    expect(repo.passwordUpdates[0].passwordHash).toBe('hashed:abc');
  });

  test('неверный текущий пароль → UnauthorizedError', async () => {
    const repo = new FakeAdminRepository();
    await expect(new ChangePassword(repo, fakeHasher).execute({ adminId: 1, currentPassword: 'nope', newPassword: 'NewPass123' }))
      .rejects.toThrow(UnauthorizedError);
  });

  test('валидная смена обновляет хеш и сбрасывает блокировку', async () => {
    const repo = new FakeAdminRepository();
    await new ChangePassword(repo, fakeHasher).execute({ adminId: 1, currentPassword: 'secret123', newPassword: 'NewPass123' });
    expect(repo.passwordUpdates).toHaveLength(1);
    expect(repo.passwordUpdates[0].passwordHash).toBe('hashed:NewPass123');
    expect(repo.resetCount).toBe(1);
  });
});

describe('CreateArticle', () => {
  test('slug транслитерируется, дубликат → DuplicateSlugError', async () => {
    const repo = new FakeArticleRepository([row({ id: 1, slug: 'privet-mir' })]);
    const useCase = new CreateArticle(repo);
    await expect(useCase.execute({
      title: 'Привет мир', slug: 'Привет мир', excerpt: '', content: 'текст',
      hubs: [], authorName: 'Автор', authorSlug: 'author', isPublished: false,
    })).rejects.toThrow(DuplicateSlugError);
    const created = await useCase.execute({
      title: 'Новая статья', slug: 'Новая статья', excerpt: '', content: 'текст',
      hubs: ['development'], authorName: 'Автор', authorSlug: 'author', isPublished: true,
    });
    expect(created.slug).toBe('novaya-statya');
    expect(created.published_at).toBeTruthy();
  });
});

describe('ModerateComment', () => {
  test('недопустимый статус → ValidationError; published применяется', async () => {
    const comments = new FakeCommentRepository([
      { id: 1, article_id: 1, nickname: 'n', body: 'b', status: 'pending', created_at: new Date().toISOString() },
    ]);
    const useCase = new ModerateComment(comments);
    await expect(useCase.execute(1, 'deleted')).rejects.toThrow(ValidationError);
    const moderated = await useCase.execute(1, 'published');
    expect(moderated.status).toBe('published');
  });
});

describe('SearchArticles', () => {
  test('пустой запрос → пустая выдача; регистр не важен', async () => {
    const repo = new FakeArticleRepository([row({ id: 1, slug: 'pg', title: 'JSONB vs PostgreSQL' })]);
    const useCase = new SearchArticles(repo);
    const empty = await useCase.execute({ q: '   ' });
    expect(empty.items).toEqual([]);
    const found = await useCase.execute({ q: 'postgresql' });
    expect(found.total).toBe(1);
  });
});

describe('TogglePublication', () => {
  test('публикация проставляет published_at, снятие обнуляет', async () => {
    const repo = new FakeArticleRepository([row({ id: 5, slug: 't', is_published: false, published_at: null })]);
    const useCase = new TogglePublication(repo);
    const published = await useCase.execute(5);
    expect(published.is_published).toBe(true);
    expect(published.published_at).toBeTruthy();
    const unpublished = await useCase.execute(5);
    expect(unpublished.is_published).toBe(false);
    expect(unpublished.published_at).toBeNull();
  });
});
