# Phase 5 · Build

Generate the artifact from `design-tokens.json` + the planned structure. Apply orchestrated taste/motion skills. Keep mechanics silent in chat.

## Single-file HTML (default recipe)
1. `<head>`: meta, title (no em dash), fonts (inline `@font-face` base64 for offline, or Google Fonts `<link>` if CDN allowed), `:root` CSS vars from tokens (OKLCH).
2. CSS: layout archetypes from tokens; full hairline borders (never side-stripe accents); soft shadow var; print stylesheet (`@media print` collapses motion, hides nav/marquee, page-break-inside:avoid).
3. Sections per plan. Vary spacing and card sizes (no identical grids). One element at 120%, rest at 80%.
4. Data → inline SVG via `assets/chart-engine.js` (`VC.waterfall/line/rangeBars/heatBars`); charts read `var(--accent)` etc so they inherit tokens.
5. Assets: embed real placeholder imagery in-style (base64). Never paste trademarked logos/photos. Abstract motifs (CSS/SVG) are fine; prefer real placeholder photos over CSS silhouettes per `huashu-design`.

## Motion (if the reference has it)
- Use **anime.js** (inline the minified source for offline; CDN if allowed). Build the entrance timeline matching the tokens' motion signature (stagger, mask-reveal, scale-in), plus magnetic hover / parallax / marquee / Lenis smooth-scroll as observed.
- **Mandatory safety-net:** elements animated from hidden MUST be force-committed to their final visible state by a `setTimeout(commit, 2800)` (and on `prefers-reduced-motion`), so content is never stuck hidden if anime stalls or fails to load. Do not pre-hide content with CSS that only anime can undo; let anime set the from-state at runtime.
- Gate all motion behind `prefers-reduced-motion`.

## Other targets
- **React/Vue/site:** hand the tokens + structure to `frontend-developer` / `nextjs-best-practices` / `tailwind-design-system` / `shadcn`. Map CSS vars to a theme/Tailwind config.
- **Deck:** `python-pptx-generator` or `frontend-slides`, themed from tokens.

## Copy
Final-draft quality, no placeholders, no em dashes (use commas/colons/periods). Run `unslop` / `avoid-ai-writing` mindset.

## Optional skills
Build: `web-artifacts-builder`, `frontend-developer`, `nextjs-best-practices`, `tailwind-design-system`, `shadcn`, `python-pptx-generator`, `frontend-slides`.
Motion: `animejs-animation`, `magic-animator`, `scroll-experience`, `fixing-motion-performance`, `3d-web-experience`, `spline-3d-integration`.
Diagrams: `mermaid-expert`, `canvas-design`. Assets: `image-studio`, `ai-studio-image`, `seo-image-gen`, `iconsax-library`, `unsplash-integration`, `favicon`.
