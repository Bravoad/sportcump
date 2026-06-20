'use client';

import { useState } from 'react';

export function AdminLoginForm() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: String(formData.get('password') ?? '') })
    });

    setIsLoading(false);

    if (!response.ok) {
      setError('Неверный пароль');
      return;
    }

    window.location.reload();
  }

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <h1 className="section-title">Вход в админку</h1>
      <p className="muted">Введите пароль администратора, менеджера или владельца лагеря.</p>
      <input className="input" type="password" name="password" placeholder="Пароль" required />
      <button className="button" type="submit" disabled={isLoading}>
        {isLoading ? 'Проверяем...' : 'Войти'}
      </button>
      {error && <div className="status error">{error}</div>}
    </form>
  );
}
