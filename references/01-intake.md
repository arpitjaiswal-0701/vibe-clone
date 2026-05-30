# Phase 0-1 · Probe + Intake

## Capability probe (run BEFORE the first question)
Detect, then DECLARE to the user in one line so offered options match reality:
- **Node:** `node --version` (needed for scripts).
- **Browser:** does `scripts/render.mjs` find Chrome/Edge/Chromium? (verify loop + screenshots)
- **Network:** can you fetch a URL? (live scrape)
- **Optional skills:** only claim a target (React/deck) if its skill path is available.

Map to a named mode and say it plainly:
- **full** — browser + network: scrape, screenshot, render-verify all on.
- **vision-only** — no browser/scrape: work from pasted screenshots/docs; no live scrape; deliver with a "not visually verified" note.
- **no-render** — no browser: build from tokens, **skip the verify loop**, ship with an explicit "not visually verified" banner.

Never silently run degraded. Tell the user which mode and what it costs them.

## Mode (clone vs adapt)
- Default **adapt**. Use clone ONLY if the user explicitly wants a faithful reproduction.
- **Clone gate (hard):** confirm the user owns / is licensed for the reference, then record `<output-dir>/.vibe-clone-attestation.txt` (ISO timestamp + reference + "attested-by: <user>"). No attestation → proceed in adapt and say so.

## Input triage
Classify what you got: live URL · screenshots/images · mood board / brand or Figma docs · text-only brief. Multiple allowed (URL + brand doc). Route each in Phase 2.

## Clarifiers (≤1 blocking)
Infer aggressively. Ask at most ONE question, and only if it blocks the build. Bundle into it: **intent/output type** and **target format** (only list targets the probe confirmed). Example: "Landing page or one-page brief, and single HTML file or React?" Everything else (palette nuance, sections) you decide and note.

## Secrets (state the posture)
- Tell the user once: keep API tokens in env / `.env`, never paste them.
- If input contains a secret-looking string (e.g. `sk-`, `apify_api_`, long hex/JWT), STOP, warn, instruct rotation. Do not echo it back.
- Never write secrets or fetched content into `design-tokens.json` or any file.
- Be honest: a skill cannot scrub the chat transcript. This is mitigation, not a guarantee.

## Optional skills here
`ask-questions-if-underspecified` (only if truly ambiguous after inference), `antigravity-skill-orchestrator` (availability map).
