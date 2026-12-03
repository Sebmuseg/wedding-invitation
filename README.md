# Wedding invitation — starter

A responsive, GitHub Pages-ready invitation prototype built with Vite, Three.js and GSAP. Event details and artwork are intentionally placeholders until the couple’s wording and assets are supplied.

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

- `index.html` — semantic page structure and placeholder invitation copy
- `src/main.js` — Three.js ambient particle scene, reduced-motion handling, and interaction
- `src/style.css` — responsive visual system and device breakpoints
- `.github/workflows/pages.yml` — automated GitHub Pages build/deploy
- `public/assets/` — place supplied artwork, renders, and optimized media here

## Personalize next

Replace the placeholder copy and mailto RSVP in `index.html`; add the provided designs/renders under `public/assets/`; then update the project to use those assets. For a full browser preview, run `npm install` once and `npm run dev`.

The WebGL layer is decorative and gracefully disappears if WebGL is unavailable. The page observes `prefers-reduced-motion` and caps device pixel ratio for performance.
