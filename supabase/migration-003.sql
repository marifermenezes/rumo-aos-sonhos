-- Migração 003: coluna JSONB para salvar o tema customizado de cada usuária
alter table public.profiles add column if not exists theme jsonb;
