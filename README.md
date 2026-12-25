<div align="center">

<img src="src/assets/logo-juventude-da-luz.webp" alt="Logo Juventude da Luz" width="120">

# Prêmio Juventude Espírita da Luz 2026

Site de votação animado, inspirado em programas de premiação e reality shows.<br>
Qualquer pessoa vota sem login, uma vez por categoria, até o prazo. Depois, o resultado é revelado
numa apresentação, no celular ou no telão.

[**Ver o site**](https://kako-0.github.io/premio-juventude-da-luz/) ·
[Documentação](docs/README.md)

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-222?logo=github)

</div>

## Telas

<table>
  <tr>
    <td align="center"><img src="docs/img/01-inicio.webp" alt="Tela inicial com contagem regressiva" width="220"><br><sub><b>Início</b><br>contagem até o fim da votação</sub></td>
    <td align="center"><img src="docs/img/02-votacao.webp" alt="Escolha de um indicado na categoria" width="220"><br><sub><b>Votação</b><br>uma categoria por vez</sub></td>
    <td align="center"><img src="docs/img/03-revisao.webp" alt="Revisão da cédula antes de enviar" width="220"><br><sub><b>Revisão</b><br>confere e troca antes de enviar</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/04-obrigado.webp" alt="Confirmação do voto com confete" width="220"><br><sub><b>Obrigado</b><br>confete e contagem para a revelação</sub></td>
    <td align="center"><img src="docs/img/06-vencedores-revelacao.webp" alt="Revelação do vencedor de uma categoria" width="220"><br><sub><b>Revelação</b><br>suspense e vencedor por categoria</sub></td>
    <td align="center"><img src="docs/img/07-vencedores-resumo.webp" alt="Resumo com todos os vencedores" width="220"><br><sub><b>Resumo</b><br>todos os vencedores</sub></td>
  </tr>
</table>

### Modo telão

<img src="docs/img/08-telao.webp" alt="Modo telão revelando o vencedor de uma categoria" width="100%">

Versão para projetar no encontro, controlada pelo teclado ou por um passador de slides.
Veja os atalhos em [Apresentação dos vencedores](docs/apresentacao.md).

> Os prints usam votos fictícios e mostram as iniciais no lugar das fotos.

## Destaques

- **Sem login e sem atrito:** cada navegador recebe um usuário anônimo do Supabase Auth.
- **Regras no servidor:** prazo, voto único e sigilo do resultado são garantidos por funções SQL e
  RLS, não pelo navegador. [Detalhes](docs/seguranca.md).
- **Backend desacoplado:** as telas só conhecem a interface `VotingRepository`. Trocar o Supabase é
  criar outra implementação. [Arquitetura](docs/arquitetura.md).
- **Painel de testes:** em `yarn dev`, um banco local, votos falsos e "viagem no tempo" para testar
  antes e depois do prazo. [Desenvolvimento](docs/desenvolvimento.md).
- **Animações:** Motion para as transições e canvas-confetti nas comemorações. Respeita
  `prefers-reduced-motion`.

## Como rodar

```bash
yarn install
yarn dev
```

Sem `.env.local`, o app roda em **modo local de teste**: os votos ficam só no navegador.
Para usar o Supabase, copie `.env.example` para `.env.local` e preencha as duas variáveis.

## Documentação

| | |
| --- | --- |
| [Arquitetura](docs/arquitetura.md) | Pastas, camadas, rotas e como trocar o backend |
| [Segurança e regras de voto](docs/seguranca.md) | O que o banco garante e os limites conhecidos |
| [Configurar o Supabase](docs/supabase.md) | Passo a passo para criar o banco |
| [Publicar no GitHub Pages](docs/deploy.md) | Deploy automático a cada push na `main` |
| [Editar conteúdo](docs/conteudo.md) | Indicados, fotos, categorias, prazo, cores e logo |
| [Desenvolvimento e testes](docs/desenvolvimento.md) | Modo local e painel de testes |
| [Apresentação dos vencedores](docs/apresentacao.md) | Modo celular, modo telão e atalhos |
