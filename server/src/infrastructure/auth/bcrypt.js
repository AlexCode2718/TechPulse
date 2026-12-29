'use strict';

const bcrypt = require('bcrypt');

const hasher = {
  hash: (password, cost = 10) => bcrypt.hash(password, cost),
  compare: (password, hash) => bcrypt.compare(password, hash),
};

module.exports = { hasher };
