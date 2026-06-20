import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CampCard } from './CampCard';
import type { Camp } from '@/types/camp';

const camp: Camp = {
  id: 'camp-1',
  title: 'Test Camp',
  slug: 'test-camp',
  city: 'Москва',
  direction: 'football',
  shortDescription: 'Описание лагеря для теста',
  fullDescription: 'Полное описание лагеря для теста',
  price: 60000,
  ageFrom: 8,
  ageTo: 14,
  dates: '1–14 июля 2026',
  address: 'Москва',
  imageUrl: '/images/camp-football.svg',
  gallery: [],
  paymentUrl: null,
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

describe('CampCard', () => {
  it('renders camp title, city and details link', () => {
    render(<CampCard camp={camp} />);

    expect(screen.getByText('Test Camp')).toBeInTheDocument();
    expect(screen.getByText('Москва')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Подробнее' })).toHaveAttribute('href', '/camps/test-camp');
  });
});
