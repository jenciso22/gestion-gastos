-- Moki: pagos fijos, ingresos y categorías aprendidas
-- Córrelo una vez en Supabase → SQL Editor. Se puede volver a correr sin problema.

-- 1. Pagos e ingresos fijos (renta, Netflix, sueldo…)
create table if not exists recurring (
  id           uuid primary key default gen_random_uuid(),
  couple_id    uuid not null references couples(id) on delete cascade,
  user_id      uuid not null default auth.uid(),
  kind         text not null default 'expense' check (kind in ('expense', 'income')),
  description  text not null,
  amount       numeric(12,2) not null check (amount > 0),
  category     text,
  day_of_month int not null check (day_of_month between 1 and 31),
  last_done    text,          -- 'YYYY-MM' del último mes registrado u omitido
  created_at   timestamptz not null default now()
);

-- 2. Ingresos
create table if not exists incomes (
  id          uuid primary key default gen_random_uuid(),
  couple_id   uuid not null references couples(id) on delete cascade,
  user_id     uuid not null default auth.uid(),
  description text not null,
  amount      numeric(12,2) not null check (amount > 0),
  income_date date not null default current_date,
  created_at  timestamptz not null default now()
);

-- 3. Lo que Moki aprende: palabra → categoría, por usuario
create table if not exists category_rules (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid(),
  keyword    text not null,
  category   text not null,
  created_at timestamptz not null default now(),
  unique (user_id, keyword)
);

create index if not exists recurring_couple_idx on recurring (couple_id);
create index if not exists incomes_couple_date_idx on incomes (couple_id, income_date desc);

-- Seguridad: cada quien solo ve lo de su pareja (o lo suyo)
alter table recurring      enable row level security;
alter table incomes        enable row level security;
alter table category_rules enable row level security;

drop policy if exists "recurring de mi pareja" on recurring;
create policy "recurring de mi pareja" on recurring for all
  using (exists (select 1 from couples c where c.id = couple_id and auth.uid() in (c.user_a, c.user_b)))
  with check (exists (select 1 from couples c where c.id = couple_id and auth.uid() in (c.user_a, c.user_b)));

drop policy if exists "ingresos de mi pareja" on incomes;
create policy "ingresos de mi pareja" on incomes for all
  using (exists (select 1 from couples c where c.id = couple_id and auth.uid() in (c.user_a, c.user_b)))
  with check (exists (select 1 from couples c where c.id = couple_id and auth.uid() in (c.user_a, c.user_b)));

drop policy if exists "mis reglas" on category_rules;
create policy "mis reglas" on category_rules for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
