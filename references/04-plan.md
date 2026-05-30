# Phase 4 · Plan the artifact

Shape the design system to the user's intent. Keep this short and mostly silent; the user wants a fast first artifact, not a planning doc.

## Pick the target (only from probed-available options)
- **Single self-contained HTML** (default): briefs, landing pages, one-pagers, portfolios. Shareable, portable.
- **React/Vue or multi-file site:** only when asked and the build skills exist. Hand structure to `frontend-developer`/`nextjs-best-practices`/`tailwind-design-system`/`shadcn`.
- **Deck:** when intent is a presentation → `python-pptx-generator` or `frontend-slides`.

## Offline vs CDN
- Single-file HTML default: **inline** fonts/libs/assets for true portability (base64 the product image; inline anime.js if motion needed). 
- CDN allowed only if the user says online-load is fine; then Google Fonts + lib CDNs are OK, note the internet dependency + graceful degradation.

## Map intent → section archetypes
Reuse the reference's layout archetypes (from tokens) shaped to the content:
- **brief/report:** hero + verdict + KPI/stat band + exhibits (charts) + tables + footer.
- **landing:** hero + marquee + value props + social proof + CTA + footer.
- **portfolio:** hero + work grid + about + contact.
- **deck:** title + agenda + content slides + closer.
Pick the charts/components the content needs; use `chart-engine.js` (waterfall/line/range/heat) for any data.

## Anti-slop guardrails (bake in now)
From `impeccable`/`huashu-design`: no side-stripe borders, no hero-metric cliché, no identical card grids, no em dashes in copy, OKLCH not raw hex, real/placeholder assets over CSS silhouettes. Vary card sizes; one element at 120%, others at 80%.

## Output of this phase
A short internal section list + chosen target + offline/CDN decision. Proceed to build; do not seek approval unless a blocking ambiguity remains.
