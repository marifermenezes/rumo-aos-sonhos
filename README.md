# Rumo aos Sonhos

Habit tracker com hábitos diários, sonhos, metas de economia e histórico de evolução (Supabase).

## Configurar o Supabase (uma vez, ~5 min)
1. Crie uma conta e um projeto grátis em https://supabase.com.
2. **SQL Editor > New query**: cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. **Project Settings > API**: copie a *Project URL* e a *anon public key* para `config.js`.
4. (Opcional, mais rápido para testar) **Authentication > Providers > Email**: desative "Confirm email".
5. Abra `index.html`, clique em **Criar conta** e comece.

## Segurança
- A `anon key` é pública; o que protege seus dados é o RLS (cada linha só é acessível pelo próprio `user_id`).
- Nunca use a `service_role key` neste app.

## Sem Supabase
Se `config.js` estiver vazio, o app roda em modo local (localStorage) com backup por exportação JSON.
