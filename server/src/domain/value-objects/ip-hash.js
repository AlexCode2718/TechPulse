'use strict';

const crypto = require('node:crypto');

class IpHash {
  static hash(ip, salt) {
    return crypto.createHash('sha256').update(`${ip}|${salt ?? ''}`).digest('hex');
  }
}

module.exports = { IpHash };
