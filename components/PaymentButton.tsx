'use client';

import { useState } from 'react';

export function PaymentButton({ campId }: { campId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleClick() {
    setIsLoading(true);
    setError('');

    const response = await fetch('/api/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campId })
    });

    if (!response.ok) {
      setIsLoading(false);
      setError('Не удалось открыть оплату');
      return;
    }

    const result = (await response.json()) as { paymentUrl: string };
    window.location.href = result.paymentUrl;
  }

  return (
    <div className="stack">
      <button className="button" type="button" onClick={handleClick} disabled={isLoading}>
        {isLoading ? 'Открываем оплату...' : 'Оплатить'}
      </button>
      {error && <div className="status error">{error}</div>}
    </div>
  );
}
