# Wedding invitation

A responsive, GitHub Pages-ready invitation prototype with a botanical Art Nouveau × 1960s print direction. Its garden is generated in Three.js from a seeded branching-growth system: stems split recursively, paired leaves sprout along branches, blossoms open at branch tips, and small pollinators drift through the frame. The artwork is procedural rather than a static illustration, so it remains crisp across screen sizes.

## Run locally

```sh
npm install
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

## Project map

- `index.html` — semantic invitation content and placeholders
- `src/main.js` — seeded Three.js garden, blossoms, pollinators, pointer-responsive breeze, and reduced-motion behavior
- `src/style.css` — paper texture, ornamental framing, typography, and responsive layout
- `.github/workflows/pages.yml` — automated GitHub Pages build/deploy
- `public/assets/` — place supplied artwork, renders, and optimized media here

## Personalize next

Replace the placeholder invitation copy and RSVP email in `index.html`. Supplied artwork and renders can be added under `public/assets/` and woven into the composition once available.

The WebGL illustration gracefully falls back to the paper-and-ink design when WebGL is unavailable. The page observes `prefers-reduced-motion`, reduces the botanical branching depth on narrow screens, and caps device pixel ratio for performance. Vite 6 supports Node 18+ for local development; the deployment workflow builds on Node 22.
