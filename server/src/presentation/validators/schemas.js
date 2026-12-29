'use strict';

const { z } = require('zod');
const { ValidationError } = require('../../domain/errors');

function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ValidationError(
      'Ошибка валидации данных',
      result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    );
  }
  return result.data;
}

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Имя от 2 до 100 символов').max(100),
  email: z.string().trim().email('Некорректный e-mail').max(254),
  phone: z.string().trim().max(50).optional().or(z.literal('')),
  subject: z.enum(['topic', 'erratum', 'cooperation', 'other'], { errorMap: () => ({ message: 'Выберите тему обращения' }) }),
  body: z.string().trim().min(10, 'Сообщение от 10 до 2000 символов').max(2000),
  consent: z.union([z.literal(true), z.literal('true'), z.literal('on')]).refine((v) => v === true || v === 'true' || v === 'on', { message: 'Согласие обязательно (152-ФЗ)' }),
  honeypot: z.string().max(0).optional().or(z.literal('')),
});

const commentSchema = z.object({
  nickname: z.string().trim().min(2, 'Ник от 2 до 50 символов').max(50),
  body: z.string().trim().min(2, 'Комментарий от 2 до 2000 символов').max(2000),
});

const voteSchema = z.object({
  kind: z.enum(['up', 'down'], { errorMap: () => ({ message: 'Голос: up или down' }) }),
});

const articleSchema = z.object({
  title: z.string().trim().min(2, 'Заголовок от 2 до 255 символов').max(255),
  slug: z.string().trim().min(1, 'Slug обязателен').max(255),
  excerpt: z.string().trim().max(500, 'Excerpt не длиннее 500 символов').optional().or(z.literal('')),
  content: z.string().min(1, 'Текст статьи обязателен'),
  coverImage: z.string().trim().max(500).optional().or(z.literal('')).or(z.null()),
  hubs: z.array(z.string().trim().min(1)).max(4).optional().default([]),
  authorName: z.string().trim().min(1, 'Имя автора обязательно').max(100),
  authorSlug: z.string().trim().min(1, 'Slug автора обязателен').max(100),
  isPublished: z.boolean().optional().default(false),
});

const mediaMetaSchema = z.object({
  title: z.string().trim().min(1, 'Название обязательно').max(255),
  description: z.string().trim().max(1000).optional().or(z.literal('')),
});

const commentStatusSchema = z.object({
  status: z.enum(['published', 'rejected'], { errorMap: () => ({ message: 'Статус: published или rejected' }) }),
});

const messageStatusSchema = z.object({
  status: z.enum(['new', 'in_progress', 'done'], { errorMap: () => ({ message: 'Статус: new, in_progress или done' }) }),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Введите текущий пароль'),
  newPassword: z.string().min(1, 'Введите новый пароль'),
});

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Введите логин').max(50),
  password: z.string().min(1, 'Введите пароль').max(200),
});

module.exports = {
  validate,
  contactSchema,
  commentSchema,
  voteSchema,
  articleSchema,
  mediaMetaSchema,
  commentStatusSchema,
  messageStatusSchema,
  passwordSchema,
  loginSchema,
};
