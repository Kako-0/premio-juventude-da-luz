# Publicar no GitHub Pages

O workflow `.github/workflows/deploy.yml` faz o build e publica a cada push na `main`.

1. Envie o código para a branch `main` de um repositório no GitHub.
2. Em **Settings > Pages > Build and deployment**, escolha **Source: GitHub Actions**.
3. Em **Settings > Secrets and variables > Actions > Variables**, crie:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Cada push na `main` publica o site em `https://<usuario>.github.io/<repositorio>/`.

O Vite usa `base: './'` e o app usa `HashRouter`, então o site funciona em qualquer subcaminho sem
configuração extra.

Sem as variáveis, o build sai com o banco local: os votos ficam só no navegador de cada pessoa e um
erro aparece no console. Confira as variáveis antes de divulgar o link.

## Prévia social

As metatags de Open Graph estão em `index.html`, e a imagem em `public/og-image.jpg` (1200×630).
