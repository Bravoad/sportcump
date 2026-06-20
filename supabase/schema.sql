create extension if not exists "pgcrypto";

create type camp_direction as enum (
  'football',
  'hockey',
  'tennis',
  'swimming',
  'martial-arts',
  'dance',
  'fitness'
);

create type lead_status as enum ('new', 'contacted', 'paid', 'closed');

create table if not exists camps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  city text not null,
  direction camp_direction not null,
  short_description text not null,
  full_description text not null,
  price integer not null check (price > 0),
  age_from integer not null check (age_from between 3 and 21),
  age_to integer not null check (age_to between 3 and 21),
  dates text not null,
  address text not null,
  image_url text not null,
  gallery text[] not null default '{}',
  payment_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint camps_age_range_check check (age_from <= age_to)
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  camp_id uuid not null references camps(id) on delete restrict,
  comment text,
  status lead_status not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists camps_city_idx on camps (city);
create index if not exists camps_direction_idx on camps (direction);
create index if not exists camps_active_idx on camps (is_active);
create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_camp_id_idx on leads (camp_id);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists camps_set_updated_at on camps;
create trigger camps_set_updated_at
before update on camps
for each row
execute function set_updated_at();

alter table camps enable row level security;
alter table leads enable row level security;

-- Для MVP сервер использует SUPABASE_SERVICE_ROLE_KEY, поэтому RLS не мешает API.
-- Публичный доступ напрямую из браузера не выдаётся: все операции идут через Next.js route handlers.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'camp-images',
  'camp-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
