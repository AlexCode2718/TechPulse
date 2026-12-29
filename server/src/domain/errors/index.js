'use strict';


class DomainError extends Error {
  constructor(message, code = 'domain_error', status = 400) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.status = status;
  }
}

class ValidationError extends DomainError {
  constructor(message, details = []) {
    super(message, 'validation_error', 400);
    this.details = details;
  }
}

class NotFoundError extends DomainError {
  constructor(message, code = 'not_found') {
    super(message, code, 404);
  }
}

class ArticleNotFoundError extends NotFoundError {
  constructor() {
    super('Статья не найдена', 'article_not_found');
  }
}

class HubNotFoundError extends NotFoundError {
  constructor() {
    super('Хаб не найден', 'hub_not_found');
  }
}

class AuthorNotFoundError extends NotFoundError {
  constructor() {
    super('Автор не найден', 'author_not_found');
  }
}

class DuplicateVoteError extends DomainError {
  constructor() {
    super('Ваш голос уже учитывался', 'duplicate_vote', 409);
  }
}

class DuplicateSlugError extends DomainError {
  constructor() {
    super('Slug уже используется другой статьёй', 'duplicate_slug', 409);
  }
}

class UnauthorizedError extends DomainError {
  constructor(message = 'Требуется авторизация') {
    super(message, 'unauthorized', 401);
  }
}

class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super('Неверный логин или пароль');
    this.code = 'invalid_credentials';
  }
}

class AccountLockedError extends DomainError {
  constructor(lockedUntil) {
    super('Слишком много неудачных попыток. Вход заблокирован на 15 минут', 'account_locked', 423);
    this.lockedUntil = lockedUntil;
  }
}

module.exports = {
  DomainError,
  ValidationError,
  NotFoundError,
  ArticleNotFoundError,
  HubNotFoundError,
  AuthorNotFoundError,
  DuplicateVoteError,
  DuplicateSlugError,
  UnauthorizedError,
  InvalidCredentialsError,
  AccountLockedError,
};
