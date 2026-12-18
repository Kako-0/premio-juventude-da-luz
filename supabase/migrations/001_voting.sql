-- =====================================================================
-- Votação Juventude Espírita da Luz
-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run.
--
-- Regras garantidas pelo banco (não dá para burlar pelo navegador):
--   1. Ninguém lê nem grava a tabela de votos diretamente.
--   2. Voto só entra pela função cast_ballot: antes do prazo, completo,
--      e uma única vez por usuário (anônimo) do Supabase Auth.
--   3. O resultado só sai por get_results, e só depois do prazo.
-- =====================================================================

-- ---------- Configuração ----------
-- Prazo: 19/12/2026 às 19h30 em Brasília (UTC-3).
create or replace function public.voting_deadline()
returns timestamptz
language sql
immutable
as $$ select timestamptz '2026-12-19 19:30:00-03' $$;

-- Quantidade de categorias da cédula (deve bater com src/config/awards.ts).
create or replace function public.expected_categories()
returns int
language sql
immutable
as $$ select 12 $$;

-- ---------- Tabela ----------
create table if not exists public.votes (
  voter_id    uuid        not null references auth.users (id) on delete cascade,
  category_id text        not null check (char_length(category_id) between 1 and 64),
  nominee_id  text        not null check (char_length(nominee_id) between 1 and 64),
  created_at  timestamptz not null default now(),
  primary key (voter_id, category_id)
);

alter table public.votes enable row level security;
-- Nenhuma policy de propósito: acesso direto fica bloqueado para todos os clientes.
revoke all on public.votes from anon, authenticated;

-- ---------- Votar ----------
create or replace function public.cast_ballot(p_votes jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_count int;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if now() >= public.voting_deadline() then
    raise exception 'VOTING_CLOSED';
  end if;

  if jsonb_typeof(p_votes) is distinct from 'object' then
    raise exception 'INCOMPLETE_BALLOT';
  end if;

  select count(*) into v_count from jsonb_object_keys(p_votes);
  if v_count <> public.expected_categories() then
    raise exception 'INCOMPLETE_BALLOT';
  end if;

  if exists (select 1 from public.votes where voter_id = v_uid) then
    raise exception 'ALREADY_VOTED';
  end if;

  insert into public.votes (voter_id, category_id, nominee_id)
  select v_uid, key, value from jsonb_each_text(p_votes);
exception
  when unique_violation then
    raise exception 'ALREADY_VOTED';
end;
$$;

-- ---------- Já votou? ----------
create or replace function public.has_voted()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.votes where voter_id = auth.uid());
$$;

-- ---------- Resultado (só depois do prazo) ----------
create or replace function public.get_results()
returns table (category_id text, nominee_id text, votes bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if now() < public.voting_deadline() then
    raise exception 'RESULTS_LOCKED';
  end if;

  return query
    select v.category_id, v.nominee_id, count(*)::bigint
    from public.votes v
    group by v.category_id, v.nominee_id;
end;
$$;

-- ---------- Permissões ----------
revoke execute on function public.cast_ballot(jsonb) from public, anon;
revoke execute on function public.has_voted()        from public, anon;
revoke execute on function public.get_results()      from public;

-- Usuários anônimos do Supabase Auth usam o papel "authenticated".
grant execute on function public.cast_ballot(jsonb) to authenticated;
grant execute on function public.has_voted()        to authenticated;
-- O resultado pode ser lido sem sessão (a própria função bloqueia antes do prazo).
grant execute on function public.get_results()      to anon, authenticated;
