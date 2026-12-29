'use strict';

const { AdminUser, LOCK_THRESHOLD, LOCK_DURATION_MS } = require('../../domain/entities/admin-user');
const { InvalidCredentialsError, AccountLockedError, UnauthorizedError, ValidationError } = require('../../domain/errors');

const DUMMY_HASH = '$2b$10$C6UzMDM.H6dfI/f/IKcEeO7ZBpDLhQFbR07r1.2j3Vv0C5Zq5quTu';

class LoginAdmin {
  constructor(adminRepository, hasher) {
    this.adminRepository = adminRepository;
    this.hasher = hasher;
  }

  async execute({ username, password }) {
    const admin = await this.adminRepository.findByUsername(username);
    if (!admin) {
      await this.hasher.compare(password, DUMMY_HASH); 
      throw new InvalidCredentialsError();
    }
    if (admin.isLocked()) {
      throw new AccountLockedError(admin.lockedUntil);
    }
    const ok = await this.hasher.compare(password, admin.passwordHash);
    if (!ok) {
      const updated = await this.adminRepository.registerFailure(admin.id, LOCK_THRESHOLD, LOCK_DURATION_MS);
      if (updated && updated.isLocked()) {
        throw new AccountLockedError(updated.lockedUntil);
      }
      throw new InvalidCredentialsError();
    }
    await this.adminRepository.resetFailures(admin.id);
    await this.adminRepository.recordLogin(admin.id);
    return admin;
  }
}

class ChangePassword {
  constructor(adminRepository, hasher) {
    this.adminRepository = adminRepository;
    this.hasher = hasher;
  }

  async execute({ adminId, currentPassword, newPassword }) {
    const admin = await this.adminRepository.findById(adminId);
    if (!admin) {
      throw new UnauthorizedError();
    }
    const ok = await this.hasher.compare(currentPassword, admin.passwordHash);
    if (!ok) {
      throw new UnauthorizedError('Неверный текущий пароль');
    }
    const passwordHash = await this.hasher.hash(String(newPassword ?? ''), 10);
    await this.adminRepository.updatePassword(adminId, passwordHash);
    await this.adminRepository.resetFailures(adminId); 
  }
}

class GetStats {
  constructor(articleRepository, commentRepository, messageRepository, mediaRepository) {
    this.articleRepository = articleRepository;
    this.commentRepository = commentRepository;
    this.messageRepository = messageRepository;
    this.mediaRepository = mediaRepository;
  }

  async execute() {
    const [articleCounts, commentsPending, messagesNew, mediaCount, recentComments, recentMessages] = await Promise.all([
      this.articleRepository.counts(),
      this.commentRepository.countPending(),
      this.messageRepository.countNew(),
      this.mediaRepository.count(),
      this.commentRepository.listRecentPending(5),
      this.messageRepository.listRecentNew(5),
    ]);
    return {
      articles: articleCounts,
      commentsPending,
      messagesNew,
      mediaCount,
      recentComments,
      recentMessages,
    };
  }
}

module.exports = { LoginAdmin, ChangePassword, GetStats };
