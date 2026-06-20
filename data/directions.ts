import type { CampDirection } from '@/types/camp';

export const directionLabels: Record<CampDirection, string> = {
  football: 'Футбол',
  hockey: 'Хоккей',
  tennis: 'Теннис',
  swimming: 'Плавание',
  'martial-arts': 'Единоборства',
  dance: 'Танцы',
  fitness: 'Фитнес'
};

export const directions = Object.entries(directionLabels).map(([value, label]) => ({
  value: value as CampDirection,
  label
}));
