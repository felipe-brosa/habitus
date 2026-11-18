# Habitus

Landing page em Astro, TypeScript e CSS, com GSAP/ScrollTrigger e Lenis.

## Desenvolvimento

Requer Node.js 24 e pnpm 11.

```sh
pnpm install
pnpm dev
pnpm check
pnpm build
```

Acesse http://127.0.0.1:4321/. O build estático é gerado em dist/.

## Organização

- src/components: seções e componentes.
- src/data/site.ts: conteúdo, WhatsApp, localização e imagens.
- src/data/testimonials.ts: relatos transcritos do site anterior e fotos provisórias.
- src/styles/global.css: paleta azul, Plus Jakarta Sans e responsividade.
- src/scripts/main.ts: animações, carrosséis, abas, FAQ e navegação.
- public/media/estrutura: fotografias reais da Habitus em WebP, 640 e 1200 px.
- public/media: demais imagens e vídeos provisórios do Serenovas.

## Publicação

O GitHub Actions compila e publica o site no GitHub Pages a cada envio para main.

O projeto contém fotos e vídeos provisórios do Serenovas. Endereço exibido conforme o mapa: Rua Floriano Peixoto, 3000, Santos Dumont, São José do Rio Preto, SP, CEP 15020-010.

A implementação anterior permanece no histórico Git.
