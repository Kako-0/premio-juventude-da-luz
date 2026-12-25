# Segurança e regras de voto

As regras são garantidas pelo banco (`supabase/migrations/001_voting.sql`), não pelo navegador.
Mesmo alguém chamando a API direto, fora do site, esbarra nelas.

- A tabela `votes` não pode ser lida nem gravada diretamente: o RLS está ligado e não há policies.
- O voto entra só pela função `cast_ballot`. Ela recusa:
  - voto depois do prazo (`voting_deadline()`);
  - cédula incompleta (precisa ter `expected_categories()` escolhas);
  - um segundo voto do mesmo usuário.
- O resultado só sai por `get_results`, e só depois do prazo.
- Cada navegador recebe um usuário anônimo do Supabase Auth, sem nenhuma tela de login.

## Limite conhecido

Uma aba anônima ou outro aparelho conseguem votar de novo. É o limite de uma votação sem login e foi
uma escolha consciente: o projeto prioriza zero atrito para quem vota.

## Chaves públicas

A URL do projeto e a publishable key (ou `anon` key) do Supabase vão para o bundle e são públicas por
natureza. A segurança está nas permissões das funções SQL, não no segredo da chave.
