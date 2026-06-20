import { seedCamps } from '@/data/seed-camps';
import { normalizeSearch } from '@/lib/format';
import { getLocalCamps, setLocalCamps } from '@/lib/local-store';
import { getSupabaseAdminClient } from '@/lib/supabase/server';
import type { Camp, CampFilters, CampFormInput } from '@/types/camp';

type CampRow = {
  id: string;
  title: string;
  slug: string;
  city: string;
  direction: Camp['direction'];
  short_description: string;
  full_description: string;
  price: number;
  age_from: number;
  age_to: number;
  dates: string;
  address: string;
  image_url: string;
  gallery: string[] | null;
  payment_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

function mapCampRow(row: CampRow): Camp {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    city: row.city,
    direction: row.direction,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    price: row.price,
    ageFrom: row.age_from,
    ageTo: row.age_to,
    dates: row.dates,
    address: row.address,
    imageUrl: row.image_url,
    gallery: row.gallery ?? [],
    paymentUrl: row.payment_url,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapCampInput(input: Partial<CampFormInput>): Partial<CampRow> {
  return {
    title: input.title,
    slug: input.slug,
    city: input.city,
    direction: input.direction,
    short_description: input.shortDescription,
    full_description: input.fullDescription,
    price: input.price,
    age_from: input.ageFrom,
    age_to: input.ageTo,
    dates: input.dates,
    address: input.address,
    image_url: input.imageUrl,
    gallery: input.gallery,
    payment_url: input.paymentUrl ?? null,
    is_active: input.isActive
  };
}

function filterLocalCamps(camps: Camp[], filters: CampFilters, includeInactive: boolean): Camp[] {
  const query = normalizeSearch(filters.query);
  const city = normalizeSearch(filters.city);
  const direction = filters.direction && filters.direction !== 'all' ? filters.direction : undefined;

  return camps
    .filter((camp) => includeInactive || camp.isActive)
    .filter((camp) => !query || [camp.title, camp.shortDescription, camp.fullDescription].some((v) => normalizeSearch(v).includes(query)))
    .filter((camp) => !city || normalizeSearch(camp.city) === city)
    .filter((camp) => !direction || camp.direction === direction)
    .sort((a, b) => a.title.localeCompare(b.title, 'ru'));
}

function escapeSupabasePattern(value: string): string {
  return value.replace(/[%_]/g, (char) => `\\${char}`);
}

export async function listCamps(filters: CampFilters = {}, includeInactive = false): Promise<Camp[]> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return filterLocalCamps(getLocalCamps(), filters, includeInactive);
  }

  let query = supabase.from('camps').select('*');

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  if (filters.city) {
    query = query.ilike('city', filters.city.trim());
  }

  if (filters.direction && filters.direction !== 'all') {
    query = query.eq('direction', filters.direction);
  }

  if (filters.query) {
    const search = `%${escapeSupabasePattern(filters.query.trim())}%`;
    query = query.or(`title.ilike.${search},short_description.ilike.${search},full_description.ilike.${search}`);
  }

  const { data, error } = await query.order('title', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as CampRow[]).map(mapCampRow);
}

export async function getCampBySlug(slug: string, includeInactive = false): Promise<Camp | null> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return getLocalCamps().find((camp) => camp.slug === slug && (includeInactive || camp.isActive)) ?? null;
  }

  let query = supabase.from('camps').select('*').eq('slug', slug).limit(1);

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapCampRow(data as CampRow) : null;
}

export async function getCampById(id: string, includeInactive = false): Promise<Camp | null> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return getLocalCamps().find((camp) => camp.id === id && (includeInactive || camp.isActive)) ?? null;
  }

  let query = supabase.from('camps').select('*').eq('id', id).limit(1);

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapCampRow(data as CampRow) : null;
}

export async function createCamp(input: CampFormInput): Promise<Camp> {
  const supabase = getSupabaseAdminClient();
  const now = new Date().toISOString();

  if (!supabase) {
    const newCamp: Camp = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now
    };
    setLocalCamps([...getLocalCamps(), newCamp]);
    return newCamp;
  }

  const { data, error } = await supabase
    .from('camps')
    .insert(mapCampInput(input))
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapCampRow(data as CampRow);
}

export async function updateCamp(id: string, input: Partial<CampFormInput>): Promise<Camp> {
  const supabase = getSupabaseAdminClient();
  const now = new Date().toISOString();

  if (!supabase) {
    const camps = getLocalCamps();
    const target = camps.find((camp) => camp.id === id);

    if (!target) {
      throw new Error('Лагерь не найден');
    }

    const updated: Camp = { ...target, ...input, updatedAt: now };
    setLocalCamps(camps.map((camp) => (camp.id === id ? updated : camp)));
    return updated;
  }

  const { data, error } = await supabase
    .from('camps')
    .update(mapCampInput(input))
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapCampRow(data as CampRow);
}

export async function deactivateCamp(id: string): Promise<void> {
  await updateCamp(id, { isActive: false });
}

export async function listCities(): Promise<string[]> {
  const camps = await listCamps({}, false);
  return Array.from(new Set(camps.map((camp) => camp.city))).sort((a, b) => a.localeCompare(b, 'ru'));
}

export function getSeedCamps(): Camp[] {
  return seedCamps;
}
