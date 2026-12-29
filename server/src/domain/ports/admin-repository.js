'use strict';

class AdminRepository {
  async findByUsername() {
    throw new Error('AdminRepository.findByUsername не реализован');
  }

  async findById() {
    throw new Error('AdminRepository.findById не реализован');
  }

  async create() {
    throw new Error('AdminRepository.create не реализован');
  }

  async registerFailure() {
    throw new Error('AdminRepository.registerFailure не реализован');
  }

  async resetFailures() {
    throw new Error('AdminRepository.resetFailures не реализован');
  }

  async recordLogin() {
    throw new Error('AdminRepository.recordLogin не реализован');
  }

  async updatePassword() {
    throw new Error('AdminRepository.updatePassword не реализован');
  }
}

module.exports = { AdminRepository };
