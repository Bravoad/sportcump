'use client';

import { directions } from '@/data/directions';
import { createSlug } from '@/lib/format';
import type { Camp } from '@/types/camp';
import { useState } from 'react';

type AdminCampFormProps = {
  camp?: Camp;
  onSaved?: () => void;
};

async function uploadImage(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) {
    return null;
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/uploads', {
    method: 'POST',
    body: formData
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.error ?? 'Не удалось загрузить изображение');
  }

  return result.url;
}

export function AdminCampForm({ camp, onSaved }: AdminCampFormProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const isEditing = Boolean(camp);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');
    setMessage('');

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get('title') ?? '');
    let imageUrl = String(formData.get('imageUrl') ?? '').trim();
    const gallery = String(formData.get('gallery') ?? '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      const uploadedImageUrl = await uploadImage(formData.get('imageFile') as File | null);

      if (uploadedImageUrl) {
        imageUrl = uploadedImageUrl;
      }

      const uploadedGalleryUrls = await Promise.all(
        formData
          .getAll('galleryFiles')
          .filter((file): file is File => file instanceof File && file.size > 0)
          .map((file) => uploadImage(file))
      );

      gallery.push(...uploadedGalleryUrls.filter((url): url is string => Boolean(url)));
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Не удалось загрузить изображение');
      return;
    }

    if (!imageUrl) {
      setStatus('error');
      setMessage('Укажите URL изображения или загрузите файл');
      return;
    }

    const payload = {
      title,
      slug: String(formData.get('slug') || createSlug(title)),
      city: String(formData.get('city') ?? ''),
      direction: String(formData.get('direction') ?? ''),
      shortDescription: String(formData.get('shortDescription') ?? ''),
      fullDescription: String(formData.get('fullDescription') ?? ''),
      price: Number(formData.get('price') ?? 0),
      ageFrom: Number(formData.get('ageFrom') ?? 0),
      ageTo: Number(formData.get('ageTo') ?? 0),
      dates: String(formData.get('dates') ?? ''),
      address: String(formData.get('address') ?? ''),
      imageUrl,
      gallery,
      paymentUrl: String(formData.get('paymentUrl') ?? ''),
      isActive: formData.get('isActive') === 'on'
    };

    const response = await fetch(isEditing ? `/api/camps/${camp!.id}` : '/api/camps', {
      method: isEditing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);
      setStatus('error');
      setMessage(result?.error ?? 'Не удалось сохранить лагерь');
      return;
    }

    if (!isEditing) {
      form.reset();
    }

    setStatus('success');
    setMessage(isEditing ? 'Лагерь обновлён.' : 'Лагерь добавлен.');
    onSaved?.();
  }

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <h2 className="section-title">{isEditing ? 'Редактировать лагерь' : 'Добавить лагерь'}</h2>
      <input className="input" name="title" placeholder="Название" defaultValue={camp?.title ?? ''} required />
      <input className="input" name="slug" placeholder="Slug, можно оставить пустым" defaultValue={camp?.slug ?? ''} />
      <input className="input" name="city" placeholder="Город" defaultValue={camp?.city ?? ''} required />
      <select className="select" name="direction" required defaultValue={camp?.direction ?? ''}>
        <option value="" disabled>
          Направление
        </option>
        {directions.map((direction) => (
          <option key={direction.value} value={direction.value}>
            {direction.label}
          </option>
        ))}
      </select>
      <textarea
        className="textarea"
        name="shortDescription"
        placeholder="Краткое описание"
        defaultValue={camp?.shortDescription ?? ''}
        required
      />
      <textarea
        className="textarea"
        name="fullDescription"
        placeholder="Полное описание"
        defaultValue={camp?.fullDescription ?? ''}
        required
      />
      <input className="input" name="price" type="number" min="1" placeholder="Цена" defaultValue={camp?.price ?? ''} required />
      <input
        className="input"
        name="ageFrom"
        type="number"
        min="3"
        max="21"
        placeholder="Возраст от"
        defaultValue={camp?.ageFrom ?? ''}
        required
      />
      <input
        className="input"
        name="ageTo"
        type="number"
        min="3"
        max="21"
        placeholder="Возраст до"
        defaultValue={camp?.ageTo ?? ''}
        required
      />
      <input className="input" name="dates" placeholder="Даты смены" defaultValue={camp?.dates ?? ''} required />
      <input className="input" name="address" placeholder="Адрес" defaultValue={camp?.address ?? ''} required />
      <input
        className="input"
        name="imageUrl"
        placeholder="URL изображения"
        defaultValue={camp?.imageUrl ?? '/images/camp-fitness.svg'}
      />
      <input className="input" name="imageFile" type="file" accept="image/*" />
      <textarea
        className="textarea"
        name="gallery"
        placeholder="Галерея: по одному URL на строку"
        defaultValue={camp?.gallery.join('\n') ?? ''}
      />
      <input className="input" name="galleryFiles" type="file" accept="image/*" multiple />
      <input className="input" name="paymentUrl" placeholder="Платёжная ссылка, если есть" defaultValue={camp?.paymentUrl ?? ''} />
      <label className="checkbox-row">
        <input name="isActive" type="checkbox" defaultChecked={camp?.isActive ?? true} />
        Показывать в каталоге
      </label>
      <button className="button" type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Сохраняем...' : isEditing ? 'Сохранить' : 'Добавить'}
      </button>
      {message && <div className={`status ${status === 'success' ? 'success' : 'error'}`}>{message}</div>}
    </form>
  );
}
