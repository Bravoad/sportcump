'use client';

import type { LeadStatus } from '@/types/lead';
import { useState } from 'react';

const statusLabels: Record<LeadStatus, string> = {
  new: 'Новая',
  contacted: 'Связались',
  paid: 'Оплачена',
  closed: 'Закрыта'
};

const statuses = Object.entries(statusLabels) as [LeadStatus, string][];

export function AdminLeadStatusSelect({ leadId, status }: { leadId: string; status: LeadStatus }) {
  const [value, setValue] = useState(status);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleChange(nextStatus: LeadStatus) {
    const previousStatus = value;
    setValue(nextStatus);
    setError('');
    setIsLoading(true);

    const response = await fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });

    setIsLoading(false);

    if (!response.ok) {
      setValue(previousStatus);
      setError('Не сохранено');
    }
  }

  return (
    <div className="status-control">
      <select
        className="select compact"
        value={value}
        onChange={(event) => handleChange(event.target.value as LeadStatus)}
        disabled={isLoading}
        aria-label="Статус заявки"
      >
        {statuses.map(([statusValue, label]) => (
          <option key={statusValue} value={statusValue}>
            {label}
          </option>
        ))}
      </select>
      {error && <span className="inline-error">{error}</span>}
    </div>
  );
}
