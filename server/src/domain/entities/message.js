'use strict';

const { ValidationError } = require('../errors');
const { Email } = require('../value-objects/email');

const SUBJECTS = ['topic', 'erratum', 'cooperation', 'other'];
const STATUSES = ['new', 'in_progress', 'done'];

class Message {
  constructor({ id = null, name, email, phone = null, subject, body, consent, status = 'new', ipAddress = null, createdAt = null }) {
    const nm = String(name ?? '').trim();
    if (nm.length < 2 || nm.length > 100) {
      throw new ValidationError('Некорректное имя', [{ field: 'name', message: 'Имя должно быть от 2 до 100 символов' }]);
    }
    const mail = new Email(email);
    const ph = phone ? String(phone).trim() : null;
    if (ph && ph.length > 50) {
      throw new ValidationError('Некорректный телефон', [{ field: 'phone', message: 'Телефон не длиннее 50 символов' }]);
    }
    if (!SUBJECTS.includes(subject)) {
      throw new ValidationError('Некорректная тема обращения');
    }
    const text = String(body ?? '').trim();
    if (text.length < 10 || text.length > 2000) {
      throw new ValidationError('Некорректное сообщение', [{ field: 'body', message: 'Сообщение должно быть от 10 до 2000 символов' }]);
    }
    if (consent !== true) {
      throw new ValidationError('Требуется согласие на обработку персональных данных', [
        { field: 'consent', message: 'Согласие обязательно (152-ФЗ)' },
      ]);
    }
    if (!STATUSES.includes(status)) {
      throw new ValidationError('Некорректный статус обращения');
    }
    this.id = id;
    this.name = nm;
    this.email = mail.value;
    this.phone = ph;
    this.subject = subject;
    this.body = text;
    this.consent = true;
    this.status = status;
    this.ipAddress = ipAddress;
    this.createdAt = createdAt;
  }

  static fromRow(row) {
    if (!row) return null;
    return new Message({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      subject: row.subject,
      body: row.body,
      consent: row.consent,
      status: row.status,
      ipAddress: row.ip_address,
      createdAt: row.created_at,
    });
  }

  toRow() {
    return {
      name: this.name,
      email: this.email,
      phone: this.phone,
      subject: this.subject,
      body: this.body,
      consent: this.consent,
      status: this.status,
      ip_address: this.ipAddress,
    };
  }
}

module.exports = { Message, MESSAGE_SUBJECTS: SUBJECTS, MESSAGE_STATUSES: STATUSES };
