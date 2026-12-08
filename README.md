# The Sports Ecosystem — Interactive Presentation

A cinematic, browser-based presentation prototype using Reveal.js, D3.js, Three.js and GSAP.

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

For a production build:

```bash
npm run build
npm run preview
```

## Navigation
- Arrow keys: previous / next chapter
- Space: next chapter
- Esc: overview
- In the CLD chapter: select a loop to isolate its causal links; select it again or use Reset View to return to all links.

## Content note
This is a presentation-level reconstruction of the supplied sports ecosystem CLD screenshots, not an exact editable copy of the original FigJam. R4 is marked “Reinforcing · verify” because the supplied loop key describes a chain but does not show a closed feedback path. Validate the causal structure before presenting it as a completed reinforcing loop.

## Customisation
- Loop labels, descriptions, nodes and links: `src/main.js`
- Visual design: `src/style.css`
- Story sequence and slide text: `index.html`
