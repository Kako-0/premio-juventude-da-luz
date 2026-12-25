# Apresentação dos vencedores

Depois do prazo, `#/vencedores` busca a apuração e revela categoria por categoria: suspense, vencedor
com confete e, no fim, o resumo com todos. Empates mostram todos os vencedores da categoria.

Antes do prazo, a mesma tela mostra "Ainda é segredo!" e uma contagem regressiva.

## Celular (`#/vencedores`)

O suspense de cada categoria se resolve sozinho em alguns segundos. A pessoa avança para a próxima
categoria ou pula direto para o resumo.

## Telão (`#/vencedores?modo=telao`)

<img src="img/08-telao.webp" alt="Modo telão revelando o vencedor de uma categoria" width="720">

Versão em tamanho grande para projetar, controlada pelo apresentador. Nada avança sozinho.

| Tecla | Ação |
| --- | --- |
| `→` `↓` `PageDown` `Espaço` `Enter` | Avança |
| `←` `↑` `PageUp` `Backspace` | Volta |
| `F` | Tela cheia |
| `Home` | Volta ao início |
| `End` | Vai para o resumo |

Passadores de slides funcionam, porque enviam setas ou PageUp/PageDown. O passo atual fica salvo na
aba, então um F5 no meio da apresentação não recomeça do zero.
