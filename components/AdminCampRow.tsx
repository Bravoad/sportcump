'use client';

import { directionLabels } from '@/data/directions';
import { formatPrice } from '@/lib/format';
import type { Camp } from '@/types/camp';
import { useState } from 'react';
import { AdminCampForm } from './AdminCampForm';

export function AdminCampRow({ camp }: { camp: Camp }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function setVisibility(isActive: boolean) {
    const label = isActive ? 'вернуть лагерь в каталог' : 'скрыть лагерь из каталога';
    const shouldContinue = window.confirm(`Вы уверены, что хотите ${label}?`);

    if (!shouldContinue) {
      return;
    }

    setIsLoading(true);

    const response = await fetch(`/api/camps/${camp.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive })
    });

    setIsLoading(false);

    if (response.ok) {
      window.location.reload();
    }
  }

  return (
    <>
      <tr>
        <td>{camp.title}</td>
        <td>{camp.city}</td>
        <td>{directionLabels[camp.direction]}</td>
        <td>{formatPrice(camp.price)}</td>
        <td>{camp.isActive ? 'Активен' : 'Скрыт'}</td>
        <td>
          <div className="admin-actions">
            <button className="button secondary" type="button" onClick={() => setIsEditing((value) => !value)}>
              {isEditing ? 'Закрыть' : 'Редактировать'}
            </button>
            <button
              className={camp.isActive ? 'button danger' : 'button secondary'}
              type="button"
              onClick={() => setVisibility(!camp.isActive)}
              disabled={isLoading}
            >
              {isLoading ? 'Сохраняем...' : camp.isActive ? 'Скрыть' : 'Вернуть'}
            </button>
          </div>
        </td>
      </tr>
      {isEditing && (
        <tr>
          <td colSpan={6}>
            <AdminCampForm camp={camp} onSaved={() => window.location.reload()} />
          </td>
        </tr>
      )}
    </>
  );
}
