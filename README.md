# vibe-clone

A Claude Code skill that turns a design reference into a new, verified artifact in that design language.

Point it at a live URL, screenshots, a mood board / brand docs, or a written brief. It extracts the reference's design DNA (palette, type, spacing, motion, layout) and either **clones** it faithfully (your own property) or **adapts** the vibe onto your own content, then builds and visually verifies the result.

## What it produces
- A single self-contained HTML artifact by default (inline CSS, inline-SVG charts, embedded assets, optional anime.js motion). Optionally React/Vue components or a deck.
- A reusable, confidence-tagged `design-tokens.json` (the design contract).
- An honest delivery report: sources, extraction confidence, placeholders, and a non-suppressible "motion not visually verified" note.

## Install
Clone into your Claude skills directory:
```
git clone <this-repo> ~/.claude/skills/vibe-clone
```
Requires Node 18+. A system Chrome/Edge/Chromium enables the screenshot + verify loop (the skill degrades gracefully without it).

## Use
Invoke from any prompt:
- "make this look like https://example.com"
- "clone this design" (your own property; gated by an ownership attestation)
- "build it in the style of <reference>, using our content"
- "use this mood board / match this brand"

## How it works (7 phases)
intake + capability probe → acquire (tiered: computed styles > static scrape > vision) → extract `design-tokens.json` → plan for intent → build → static render-verify loop → deliver. See `SKILL.md` and `references/`.

## Design principles (baked in)
- **Legal:** replicate generalizable design language, never verbatim logos/photos/trademarked layout. Fresh in-style placeholder assets. Clone mode requires recorded ownership attestation.
- **Honest verification:** the render loop checks static layout/contrast/overflow/responsive/a11y only. Headless capture cannot play JS animation, so motion ships marked UNVERIFIED with a safety-net that guarantees content is never stuck hidden.
- **Anti-slop:** OKLCH color, no side-stripe borders, no hero-metric cliché, no identical card grids, no em dashes, real assets over CSS silhouettes.
- **Untrusted input:** fetched HTML is parsed for styles only, never executed, never persisted; respects robots.txt, refuses auth-gated targets.

## Layout
```
SKILL.md              entry point: modes, hard rules, pipeline, orchestration map
references/01-07.md    per-phase detail (intake, acquire, extract, plan, build, verify, deliver)
scripts/render.mjs     cross-platform headless screenshot (+ settled-capture)
scripts/scrape.mjs     static CSS/font/color scrape with SPA low-confidence flagging
assets/chart-engine.js reusable inline-SVG charts (waterfall/line/range/heat/count-up/reveal)
```

## License
MIT. See `LICENSE`.
