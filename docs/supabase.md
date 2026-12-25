# Configurar o Supabase

Faça isso uma vez, antes de abrir a votação.

1. Crie um projeto em https://supabase.com, na região mais próxima (São Paulo).
2. Abra **SQL Editor**, cole o conteúdo de `supabase/migrations/001_voting.sql` e clique em **Run**.
3. Em **Authentication > Sign In / Providers**, ative **Allow anonymous sign-ins**.
4. Em **Authentication > Rate Limits**, aumente o limite de **anonymous sign-ins**. O padrão é baixo
   por IP, e no encontro várias pessoas na mesma rede Wi-Fi contam como um só IP.
   Sugestão: 300 por hora.
5. Em **Project Settings > API**, copie a **URL** e a **publishable key** (ou a `anon` key).

## Rodar localmente contra o Supabase

```bash
cp .env.example .env.local
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
yarn dev
```

Mesmo com o `.env.local`, o `yarn dev` começa no banco **local**, para os testes não sujarem o banco
real. Troque para o Supabase pelo [painel de testes](desenvolvimento.md).

## Se mudar prazo ou categorias

- **Prazo:** atualize `voting_deadline()` no SQL. É o prazo que vale de verdade; o de
  `src/config/awards.ts` serve só para a interface.
- **Quantidade de categorias:** atualize `expected_categories()`.

Depois rode de novo o trecho alterado no SQL Editor.
