import { useState } from 'react';
import { api } from '../api/client.js';

const SUBJECTS = [
  { value: 'topic', label: 'Предложение темы' },
  { value: 'erratum', label: 'Эрратум' },
  { value: 'cooperation', label: 'Сотрудничество' },
  { value: 'other', label: 'Другое' },
];

function maskPhone(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  const d = digits[0] === '7' || digits[0] === '8' ? digits.slice(1) : digits;
  let out = '+7';
  if (d.slice(0, 3)) out += ` (${d.slice(0, 3)}`;
  if (d.length >= 3) out += ')';
  if (d.slice(3, 6)) out += ` ${d.slice(3, 6)}`;
  if (d.slice(6, 8)) out += `-${d.slice(6, 8)}`;
  if (d.slice(8, 10)) out += `-${d.slice(8, 10)}`;
  return out;
}

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'topic', body: '' });
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState(''); 
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (form.name.trim().length < 2 || form.name.trim().length > 100) {
      setError('Имя должно быть от 2 до 100 символов');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError('Укажите корректный e-mail');
      return;
    }
    if (form.body.trim().length < 10 || form.body.trim().length > 2000) {
      setError('Сообщение должно быть от 10 до 2000 символов');
      return;
    }
    if (!consent) {
      setError('Необходимо согласие на обработку персональных данных');
      return;
    }
    setBusy(true);
    try {
      const res = await api('/api/contact', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          subject: form.subject,
          body: form.body.trim(),
          consent: true,
          honeypot,
        },
      });
      setSuccess(res.message || 'Спасибо, ваше обращение принято');
      setForm({ name: '', email: '', phone: '', subject: 'topic', body: '' });
      setConsent(false);
    } catch (err) {
      setError(err.details?.[0]?.message || err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      {success && <p className="form-success" role="status">{success}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="row">
        <label className="form-field">
          Имя
          <input type="text" value={form.name} maxLength={100} onChange={set('name')} placeholder="Иван" autoComplete="name" />
        </label>
        <label className="form-field">
          E-mail
          <input type="email" value={form.email} maxLength={254} onChange={set('email')} placeholder="ivan@example.com" autoComplete="email" />
        </label>
      </div>
      <div className="row">
        <label className="form-field">
          Телефон <span className="hint">(необязательно)</span>
          <input type="tel" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: maskPhone(e.target.value) }))} placeholder="+7 (___) ___-__-__" autoComplete="tel" />
        </label>
        <label className="form-field">
          Тема
          <select value={form.subject} onChange={set('subject')}>
            {SUBJECTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>
      <label className="form-field">
        Сообщение
        <textarea rows={6} value={form.body} maxLength={2000} onChange={set('body')} placeholder="Расскажите подробнее…" />
      </label>
      <input className="hp-field" type="text" name="company_website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>Согласен на обработку персональных данных (152-ФЗ)</span>
      </label>
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Отправка…' : 'Отправить'}</button>
    </form>
  );
}
