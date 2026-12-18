# Prêmio Juventude Espírita da Luz 2026

Site de votação animado, inspirado em programas de premiação e reality shows. Qualquer pessoa vota
sem login, uma vez por categoria, até o prazo. Depois disso, o resultado é revelado numa
apresentação.

**Stack:** React 19, TypeScript, Vite, Motion (animações), canvas-confetti, Supabase, GitHub Pages.

## Como rodar

```bash
npm install
npm run dev
```

Sem `.env.local`, o app roda em **modo local de teste**: os votos ficam só no navegador.
Para usar o Supabase, copie `.env.example` para `.env.local` e preencha as duas variáveis.

## Arquitetura

```
src/
  config/awards.ts        categorias, indicados, prazo  ← o que mais se edita
  domain/types.ts         tipos do domínio (sem dependência de framework/backend)
  data/
    VotingRepository.ts   interface (porta) usada pelas telas
    SupabaseVotingRepository.ts   implementação real
    LocalVotingRepository.ts      implementação de teste (localStorage)
    index.ts              único lugar que escolhe o backend
  state/                  cédula em andamento + "já votou" (React Context)
  pages/                  telas: início, votação, revisão, obrigado, vencedores
  components/             peças visuais reutilizáveis
  styles/theme.css        cores do tema (troque pelas da logo)
supabase/migrations/      SQL com as regras do servidor
```

As telas só conhecem a interface `VotingRepository`. Para trocar o Supabase por outro backend, basta
criar outra implementação e escolhê-la em `src/data/index.ts`.

### Regras de segurança (garantidas pelo banco, não pelo navegador)

- A tabela `votes` não pode ser lida nem gravada diretamente: o RLS está ligado e não há policies.
- O voto entra só pela função `cast_ballot`. Ela recusa voto depois do prazo, cédula incompleta e
  um segundo voto do mesmo usuário.
- O resultado só sai por `get_results`, e só depois do prazo.
- Cada navegador recebe um usuário anônimo do Supabase Auth, sem nenhuma tela de login. Uma aba
  anônima ou outro aparelho conseguem votar de novo: é o limite de uma votação sem login.

## Configurar o Supabase (uma vez)

1. Crie um projeto em https://supabase.com e anote a região mais próxima (São Paulo).
2. Abra **SQL Editor**, cole o conteúdo de `supabase/migrations/001_voting.sql` e clique em **Run**.
3. Em **Authentication > Sign In / Providers**, ative **Allow anonymous sign-ins**.
4. Em **Authentication > Rate Limits**, aumente o limite de **anonymous sign-ins** (o padrão é baixo
   por IP; no encontro, várias pessoas na mesma rede Wi-Fi contam como um só IP). Sugestão: 300 por hora.
5. Em **Project Settings > API**, copie a **URL** e a **publishable key** (ou a `anon` key).
   As duas são públicas por natureza: a segurança está nas regras do item 2.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie o código para a branch `main`.
2. Em **Settings > Pages > Build and deployment**, escolha **Source: GitHub Actions**.
3. Em **Settings > Secrets and variables > Actions > Variables**, crie:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Cada push na `main` publica o site em `https://<usuario>.github.io/<repositorio>/`.

## Editar conteúdo

- **Indicados, fotos, categorias e prazo:** `src/config/awards.ts`. Não mude um `id` depois que a
  votação abrir. Se mudar a quantidade de categorias, atualize `expected_categories()` no SQL.
- **Prazo:** fica em dois lugares, `src/config/awards.ts` e `voting_deadline()` no SQL. O do SQL é o
  que vale de verdade.
- **Cores:** `src/styles/theme.css`.
- **Logo:** coloque o arquivo em `src/assets/` e siga o TODO em `src/config/awards.ts`.
