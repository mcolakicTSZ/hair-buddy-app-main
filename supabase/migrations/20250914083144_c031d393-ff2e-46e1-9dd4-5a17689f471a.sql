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

-- Allow public read access to services
create policy if not exists "Public can read services"
  on public.services for select using (true);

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

-- Allow public read access to stylists
create policy if not exists "Public can read stylists"
  on public.stylists for select using (true);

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
  on public.appointments(appointment_date, appointment_time, stylist_id);

alter table public.appointments enable row level security;

-- Allow public to view appointments (needed for availability and admin preview in prototype)
create policy if not exists "Public can read appointments"
  on public.appointments for select using (true);

-- Allow public to create appointments
create policy if not exists "Public can create appointments"
  on public.appointments for insert with check (true);

-- Allow public to update status (prototype; in production restrict to authenticated roles)
create policy if not exists "Public can update appointments"
  on public.appointments for update using (true);

-- Seed minimal data if empty
insert into public.services (id, name, description, duration, price, category, popular, active)
select gen_random_uuid(), 'Muško šišanje', 'Klasik šišanje i styling', 30, 15.00, 'Šišanje', true, true
where not exists (select 1 from public.services);

insert into public.services (id, name, description, duration, price, category, popular, active)
select gen_random_uuid(), 'Brijanje brade', 'Klasično brijanje vrućim ručnikom', 20, 10.00, 'Brijanje', false, true
where (select count(*) from public.services) < 2;

insert into public.services (id, name, description, duration, price, category, popular, active)
select gen_random_uuid(), 'Styling', 'Pranje i oblikovanje', 25, 12.00, 'Styling', false, true
where (select count(*) from public.services) < 3;

insert into public.stylists (id, name, title, avatar_url, rating, specialties, active)
select gen_random_uuid(), 'Marko Kovač', 'Senior Barber', null, 4.8, array['Šišanje','Brijanje'], true
where not exists (select 1 from public.stylists);

insert into public.stylists (id, name, title, avatar_url, rating, specialties, active)
select gen_random_uuid(), 'Ivan Horvat', 'Barber', null, 4.6, array['Styling','Fade'], true
where (select count(*) from public.stylists) < 2;