# Sports Ecosystem — Causal Loop Explorer

A standalone interactive causal-loop map for the Indian sports ecosystem, built with D3.js and Vite.

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Interactions
- Select R1–R4 or B1–B4 to isolate a feedback mechanism.
- Select **Integrated-school gap** to inspect the additional structural problem connected to the proposed intervention.
- Drag to pan and scroll to zoom.
- Use Fit, + and − controls to adjust the view.
- Export the diagram as SVG.
- Toggle proposed causal hypotheses on and off.

## Model integrity notes
- R4 is deliberately labelled **Open causal chain**, not a completed reinforcing loop. The currently described PE-teacher → NGO reliance → family cost mechanism has no supported return path.
- The additional integrated-school gap is a structural problem relevant to the proposed new sports-and-academics school model. Its amber dashed causal links are hypotheses to validate, not established findings.
- Loop descriptions and signs are a qualitative research model, not a quantitatively validated forecast.

## Files
- `src/main.js`: variables, loop definitions, causal links and interactions.
- `src/style.css`: visual system and responsive layout.
- `index.html`: standalone explorer interface.
