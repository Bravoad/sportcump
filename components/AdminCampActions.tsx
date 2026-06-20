'use client';

import { useState } from 'react';

export function AdminCampActions({ campId }: { campId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  async function deactivate() {
    const shouldDelete = window.confirm('Скрыть лагерь из каталога?');
    if (!shouldDelete) {
      return;
    }

    setIsLoading(true);
    await fetch(`/api/camps/${campId}`, { method: 'DELETE' });
    window.location.reload();
  }

  return (
    <button className="button danger" type="button" onClick={deactivate} disabled={isLoading}>
      {isLoading ? 'Скрываем...' : 'Скрыть'}
    </button>
  );
}
