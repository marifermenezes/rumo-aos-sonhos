-- Rumo aos Sonhos: schema do Supabase
-- Cole tudo no Supabase > SQL Editor > New query > Run.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_minutes int not null default 60,
  display_name text,
  avatar text,
  theme jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.dreams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default 'target',
  why text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default 'book',
  minutes int not null default 15,
  dream_id uuid references public.dreams(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  day date not null,
  minutes int,
  created_at timestamptz not null default now(),
  unique (habit_id, day)
);
create index if not exists habit_logs_user_day on public.habit_logs (user_id, day);

create table if not exists public.moods (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  value int not null check (value between 1 and 10),
  primary key (user_id, day)
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  habit_id uuid references public.habits(id) on delete cascade,
  day date not null,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  icon text not null default 'wallet',
  target numeric(14,2) not null check (target > 0),
  dream_id uuid references public.dreams(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  day date not null,
  created_at timestamptz not null default now()
);

-- SeguranÃ§a: cada usuÃ¡ria sÃ³ enxerga e altera os prÃ³prios dados.
do $$
declare t text;
begin
  foreach t in array array['profiles','dreams','habits','habit_logs','moods','notes','goals','deposits']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

