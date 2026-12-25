# Editar conteúdo

Quase tudo fica em `src/config/awards.ts`.

## Indicados e categorias

```ts
const people: Person[] = [
  { id: 'joana', name: 'Joana', photo: photoOf('joana') },
]

const categories: Category[] = [
  { id: 'revelacao-do-ano', title: 'Revelação do ano', nomineeIds: ['joana', 'pedro'] },
]
```

- Os `id` são o que fica gravado no banco. **Não mude um `id` depois que a votação abrir.**
- Em `yarn dev`, o app falha cedo se houver categoria repetida ou indicado inexistente.
- Se mudar a quantidade de categorias, atualize `expected_categories()` no SQL
  (veja [Supabase](supabase.md)).

## Fotos

As fotos **não são versionadas**: a pasta `src/assets/people/` está no `.gitignore`.

- Coloque uma imagem quadrada (1:1, ex.: 256×256) em `src/assets/people/<id>.png`.
- Ela é carregada sozinha pelo id (`import.meta.glob`), sem precisar de import manual.
- Sem foto, o card mostra as iniciais num círculo colorido.
- `src/assets/people-original/` (também ignorada) serve para guardar os arquivos originais.

Como a pasta não vai para o git, o build do GitHub Actions sai sem fotos e o site publicado mostra
as iniciais. As fotos aparecem só em quem tem a pasta na própria máquina.

## Prazo

Fica em dois lugares:

- `deadline` em `src/config/awards.ts`: controla a contagem regressiva e as telas.
- `voting_deadline()` no SQL: é o que vale de verdade para aceitar votos e liberar o resultado.

## Cores, fontes e logo

- **Cores e fontes:** `src/styles/theme.css`.
- **Logo:** coloque o arquivo em `src/assets/` e aponte o import `logo` em `src/config/awards.ts`.
- **Ícones do site e prévia social:** `public/`.
