export type CampDirection =
  | 'football'
  | 'hockey'
  | 'tennis'
  | 'swimming'
  | 'martial-arts'
  | 'dance'
  | 'fitness';

export type Camp = {
  id: string;
  title: string;
  slug: string;
  city: string;
  direction: CampDirection;
  shortDescription: string;
  fullDescription: string;
  price: number;
  ageFrom: number;
  ageTo: number;
  dates: string;
  address: string;
  imageUrl: string;
  gallery: string[];
  paymentUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CampFilters = {
  query?: string;
  city?: string;
  direction?: CampDirection | 'all';
};

export type CampFormInput = Omit<Camp, 'id' | 'createdAt' | 'updatedAt'>;
