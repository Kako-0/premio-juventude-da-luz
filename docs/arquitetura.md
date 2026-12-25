# Arquitetura

O app é uma SPA em React 19 + TypeScript, empacotada com Vite e servida como arquivos estáticos no
GitHub Pages. Toda regra que importa (prazo, um voto por pessoa, sigilo do resultado) mora no banco,
não no navegador.

```mermaid
flowchart LR
  subgraph Navegador
    P[pages/] --> S[state/<br/>cédula em andamento]
    P --> R{{VotingRepository}}
    S --> R
  end
  R -->|produção| SB[SupabaseVotingRepository]
  R -->|dev / sem .env| LO[LocalVotingRepository<br/>localStorage]
  SB -->|RPC| DB[(Supabase<br/>cast_ballot · has_voted · get_results)]
```

## Pastas

```
src/
  config/awards.ts        categorias, indicados, prazo  ← o que mais se edita
  domain/                 tipos e apuração (sem dependência de framework/backend)
  data/
    VotingRepository.ts   interface (porta) usada pelas telas
    SupabaseVotingRepository.ts   implementação real
    LocalVotingRepository.ts      implementação de teste (localStorage)
    index.ts              único lugar que escolhe o backend
  state/                  cédula em andamento + "já votou" (React Context)
  pages/                  telas: início, votação, revisão, obrigado, vencedores
  components/             peças visuais reutilizáveis
  hooks/                  contagem regressiva e carregamento do resultado
  lib/                    relógio (com viagem no tempo em dev), confete, formatação
  dev/                    painel de testes (só entra no bundle em `yarn dev`)
  styles/                 tema (cores, fontes) e estilos globais
supabase/migrations/      SQL com as regras do servidor
```

## Trocar de backend

As telas só conhecem a interface `VotingRepository`:

```ts
interface VotingRepository {
  hasVoted(): Promise<boolean>
  submitBallot(ballot: Ballot): Promise<void>
  getResults(): Promise<VoteTally[]>
  resetVoter(): Promise<void> // só para o painel de testes
}
```

Para usar outro serviço, crie uma nova implementação e escolha-a em `src/data/index.ts`. Nenhuma
tela precisa mudar. Erros conhecidos são lançados como `VotingError` com um código
(`ALREADY_VOTED`, `VOTING_CLOSED`, `RESULTS_LOCKED`...), e as telas traduzem esse código em mensagem.

## Rotas

O app usa `HashRouter`, então as rotas funcionam no GitHub Pages sem configuração de servidor.

| Rota | Tela |
| --- | --- |
| `#/` | Início, com contagem regressiva |
| `#/votar/:passo` | Uma categoria por vez |
| `#/revisao` | Conferência da cédula antes de enviar |
| `#/obrigado` | Confirmação do voto |
| `#/vencedores` | Apresentação dos vencedores (celular) |
| `#/vencedores?modo=telao` | Apresentação para projetar |
