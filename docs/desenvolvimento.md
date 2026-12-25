# Desenvolvimento e testes

```bash
yarn install
yarn dev       # servidor de desenvolvimento
yarn build     # checagem de tipos + build de produção em dist/
yarn lint      # oxlint
yarn preview   # serve o build localmente
```

## Modo local

Em `yarn dev`, o app usa por padrão o `LocalVotingRepository`: as cédulas ficam no `localStorage`
deste navegador. Nada vai para o banco real, mesmo com o `.env.local` preenchido.

## Painel de testes

<img src="img/09-painel-de-testes.webp" alt="Painel de testes aberto ao lado da tela inicial" width="720">

O botão no canto inferior esquerdo abre o painel. Ele só existe em `yarn dev`: em produção, o import
é removido do bundle.

| Seção | O que faz |
| --- | --- |
| Banco de dados | Alterna entre o banco local e o Supabase real |
| Viajar no tempo | Simula "2 min antes do fim", "10 s antes do fim" ou "votação encerrada" |
| Meu voto | Preenche uma cédula aleatória ou esquece o voto deste navegador |
| Votos falsos | Cria 10 ou 40 cédulas aleatórias, mostra a apuração ou zera o banco local |
| Ir para a tela | Atalhos para cada tela, inclusive o telão |

A viagem no tempo muda só a interface. O Supabase sempre usa o horário real do servidor.

## Prints da documentação

Os prints em `docs/img/` foram tirados com o banco local, votos fictícios e sem fotos.
