'use client';

import { useState } from 'react';

export function LeadForm({ campId }: { campId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');
    setMessage('');

    const formData = new FormData(event.currentTarget);
    const payload = {
      campId,
      name: String(formData.get('name') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      email: String(formData.get('email') ?? ''),
      comment: String(formData.get('comment') ?? ''),
      captchaAnswer: String(formData.get('captchaAnswer') ?? ''),
      website: String(formData.get('website') ?? '')
    };

    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);
      setStatus('error');
      setMessage(result?.error ?? 'Не удалось отправить заявку');
      return;
    }

    event.currentTarget.reset();
    setStatus('success');
    setMessage('Заявка отправлена. Мы свяжемся с вами для подтверждения.');
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <input className="input" name="name" placeholder="Имя" minLength={2} required />
      <input className="input" name="phone" placeholder="Телефон" required />
      <input className="input" name="email" type="email" placeholder="Email, если удобно" />
      <textarea className="textarea" name="comment" placeholder="Комментарий" maxLength={1000} />
      <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <input className="input" name="captchaAnswer" inputMode="numeric" placeholder="Проверка: 4 + 5" required />
      <button className="button" type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Отправляем...' : 'Оставить заявку'}
      </button>
      {message && <div className={`status ${status === 'success' ? 'success' : 'error'}`}>{message}</div>}
    </form>
  );
}
