-- Migração: tempo por dia e perfil (rode no SQL Editor do Supabase)
alter table public.habit_logs add column if not exists minutes int;
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists avatar text;
