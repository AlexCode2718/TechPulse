'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { hubBySlug } = require('../../domain/dictionaries/hubs');
const { authorBySlug } = require('../../domain/dictionaries/authors');

const SITE_DESCRIPTION = 'Техноблог: разработка, инфраструктура, карьера, наука.';

const FALLBACK_SHELL =
  '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8">' +
  '<title>TechPulse</title>' +
  '<meta name="description" content="">' +
  '<meta property="og:site_name" content="TechPulse">' +
  '<meta property="og:title" content="">' +
  '<meta property="og:description" content="">' +
  '<meta property="og:image" content="">' +
  '</head><body><div id="root"></div></body></html>';

function attr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function createSpaShell({ env, vite, articleRepository }) {
  const clientDir = path.join(env.paths.root, 'client');
  const distDir = path.join(env.paths.public, 'dist');
  const distCache = new Map();
  let fallbackWarned = false;

  const readHtml = (name) => {
    if (!distCache.has(name)) {
      const file = path.join(distDir, name);
      distCache.set(name, fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);
    }
    return distCache.get(name);
  };

  async function metaFor(pathname) {
    const notFound = { title: 'Страница не найдена', description: SITE_DESCRIPTION, ogImage: null, status: 404 };
    if (pathname === '/' || pathname === '') {
      return { title: 'Лента статей', description: SITE_DESCRIPTION, ogImage: null, status: 200 };
    }
    const segments = pathname.split('/').filter(Boolean);
    if (segments[0] === 'articles' && segments[1]) {
      const article = await articleRepository.findBySlug(segments[1]);
      if (!article) return notFound;
      return { title: article.title, description: article.excerpt, ogImage: article.cover_image, status: 200 };
    }
    if (segments[0] === 'hubs') {
      if (!segments[1]) return { title: 'Хабы', description: 'Каталог тематических хабов TechPulse', ogImage: null, status: 200 };
      const hub = hubBySlug(segments[1]);
      if (!hub) return notFound;
      return { title: `Хаб: ${hub.title}`, description: hub.description, ogImage: null, status: 200 };
    }
    if (segments[0] === 'authors') {
      if (!segments[1]) return { title: 'Авторы', description: 'Авторы блога TechPulse', ogImage: null, status: 200 };
      const author = authorBySlug(segments[1]);
      if (!author) return notFound;
      return { title: `Автор: ${author.name}`, description: author.bio, ogImage: null, status: 200 };
    }
    if (segments[0] === 'search') return { title: 'Поиск', description: 'Поиск по статьям TechPulse', ogImage: null, status: 200 };
    if (segments[0] === 'contacts') return { title: 'Контакты', description: 'Связаться с редакцией TechPulse', ogImage: null, status: 200 };
    if (segments[0] === 'about') return { title: 'О проекте', description: 'О техноблоге TechPulse', ogImage: null, status: 200 };
    return notFound;
  }

  function injectMeta(html, meta) {
    return html
      .replace(/<title>[^<]*<\/title>/, `<title>${attr(meta.title)} — TechPulse</title>`)
      .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${attr(meta.description)}"`)
      .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${attr(meta.title)}"`)
      .replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${attr(meta.description)}"`)
      .replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${attr(meta.ogImage ? encodeURI(meta.ogImage) : '')}"`);
  }

  return async function spaShell(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    const isAdmin = req.path === '/admin' || req.path.startsWith('/admin/');
    try {
      let html;
      if (vite) {
        const name = isAdmin ? 'admin.html' : 'index.html';
        html = await vite.transformIndexHtml(`/${name}`, fs.readFileSync(path.join(clientDir, name), 'utf8'));
      } else {
        html = readHtml(isAdmin ? 'admin.html' : 'index.html');
        if (!html) {
          if (!fallbackWarned) {
            console.warn('[techpulse] public/dist отсутствует — выполните npm run build; отдаётся минимальная оболочка');
            fallbackWarned = true;
          }
          html = FALLBACK_SHELL;
        }
      }
      if (!isAdmin) {
        const meta = await metaFor(req.path);
        res.status(meta.status).type('html').send(injectMeta(html, meta));
        return;
      }
      res.type('html').send(html);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { createSpaShell };
