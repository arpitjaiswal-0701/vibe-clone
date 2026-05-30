# Phase 6 · Verify (STATIC only)

The render-verify loop validates **static layout**, not motion. Headless capture cannot play requestAnimationFrame / anime.js timelines under virtual-time, captures show mid-animation or stuck states. Never "fix" a perceived animation bug from a screenshot; never strip working animation chasing a capture artifact.

## Loop (max 2 fix passes, then ship)
1. **Syntax gate:** extract inline `<script>` blocks, `node --check`. Fix parse errors.
2. **External-ref gate (offline targets):** grep for `http(s)://` refs (ignore SVG namespace); confirm none, or that CDN use was authorized.
3. **Render:** `node scripts/render.mjs <file> shot.png --full` (and `--settle` to neutralize infinite loops + force reveals so the settled state is captured). For tall pages, render in bands and inspect each.
4. **View the screenshot** and check the STATIC checklist:
   - text bleed / overflow past containers or viewBox
   - label/element alignment, clipped chart labels (place value labels safely in-bounds)
   - color contrast (AA) on accent/background pairings
   - responsive reflow at a narrow width (no horizontal scroll)
   - print preview clean (nav/marquee hidden, no clipped charts)
   - a11y: semantic headings, `aria-label` on chart SVGs, reduced-motion honored
5. **Fix** static issues, re-render. After 2 passes, deliver with a "remaining issues" list rather than looping.

## Motion handling (never "passed")
- Confirm the **safety-net commit** exists (content visible at final state even if anime stalls) by rendering the `--settle` preview: all hero/section content must be visible.
- Mark animation + interaction **UNVERIFIED** in the report; instruct opening in a real browser.

## Degraded modes
- **no-render:** skip steps 3-5; ship with the non-suppressible "not visually verified" banner and the static checklist as a manual to-do for the user.

## Optional skills
`ui-visual-validator`, `ui-review`, `impeccable` (critique/polish pass), `ui-a11y`, `wcag-audit-patterns`, `web-performance-optimization`, `lint-and-validate`, `verification-before-completion`.
