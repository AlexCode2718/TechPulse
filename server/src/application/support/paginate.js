'use strict';

function pageParams(page, pageSize, defaultPageSize) {
  const p = Math.max(1, Number.parseInt(page, 10) || 1);
  const size = Math.max(1, Number.parseInt(pageSize, 10) || defaultPageSize);
  return { page: p, pageSize: size, offset: (p - 1) * size };
}

module.exports = { pageParams };
