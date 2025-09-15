-- Enable required extension for UUID generation
create extension if not exists pgcrypto;

-- SERVICES TABLE
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration integer not null,
  price numeric(10,2) not null,
  category text not null,
  popular boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.services enable row level security;

-- Check and create policies
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'services' and policyname = 'Public can read services') then
    create policy "Public can read services" on public.services for select using (true);
  end if;
end $$;

-- STYLISTS TABLE
create table if not exists public.stylists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  avatar_url text,
  rating numeric(3,1),
  specialties text[] default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.stylists enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'stylists' and policyname = 'Public can read stylists') then
    create policy "Public can read stylists" on public.stylists for select using (true);
  end if;
end $$;

-- APPOINTMENTS TABLE
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  service_id uuid not null references public.services(id) on delete restrict,
  stylist_id uuid references public.stylists(id) on delete set null,
  appointment_date date not null,
  appointment_time text not null,
  duration integer not null,
  price numeric(10,2) not null,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);

-- Prevent double booking for the same stylist, date and time
create unique index if not exists uniq_appointments_stylist_datetime
  on public.appointments(appointment_date, appointment_time, stylist_id)
  where stylist_id is not null;

alter table public.appointments enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'appointments' and policyname = 'Public can read appointments') then
    create policy "Public can read appointments" on public.appointments for select using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'appointments' and policyname = 'Public can create appointments') then
    create policy "Public can create appointments" on public.appointments for insert with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'appointments' and policyname = 'Public can update appointments') then
    create policy "Public can update appointments" on public.appointments for update using (true);
  end if;
end $$;

-- Seed minimal data if empty
insert into public.services (name, description, duration, price, category, popular, active)
select 'Muško šišanje', 'Klasik šišanje i styling', 30, 15.00, 'Šišanje', true, true
where not exists (select 1 from public.services where name = 'Muško šišanje');

insert into public.services (name, description, duration, price, category, popular, active)
select 'Brijanje brade', 'Klasično brijanje vrućim ručnikom', 20, 10.00, 'Brijanje', false, true
where not exists (select 1 from public.services where name = 'Brijanje brade');

insert into public.services (name, description, duration, price, category, popular, active)
select 'Styling', 'Pranje i oblikovanje', 25, 12.00, 'Styling', false, true
where not exists (select 1 from public.services where name = 'Styling');

insert into public.stylists (name, title, avatar_url, rating, specialties, active)
select 'Marko Kovač', 'Senior Barber', null, 4.8, array['Šišanje','Brijanje'], true
where not exists (select 1 from public.stylists where name = 'Marko Kovač');

insert into public.stylists (name, title, avatar_url, rating, specialties, active)
select 'Ivan Horvat', 'Barber', null, 4.6, array['Styling','Fade'], true
where not exists (select 1 from public.stylists where name = 'Ivan Horvat');