# Phase 3 · Extract → design-tokens.json

Synthesize one reusable contract. Every value carries a `confidence` (`exact|approx|inferred`). This file is the stable handoff between reference and artifact, and is re-runnable.

## Schema
```json
{
  "source": { "ref": "<url/desc>", "mode": "adapt|clone", "acquiredVia": "computed|scrape|vision|doc|brief" },
  "color": {
    "strategy": "restrained|committed|full-palette|drenched",
    "bg": "oklch(...)", "surface": "oklch(...)", "ink": "oklch(...)", "muted": "oklch(...)",
    "accent": "oklch(...)", "accentDeep": "oklch(...)",
    "pops": ["oklch(...)"], "confidence": "exact|approx|inferred"
  },
  "type": { "displayFont": "...", "bodyFont": "...", "scaleRatio": 1.25,
            "weights": [300,600,900], "case": "normal|upper", "confidence": "..." },
  "space": { "unit": 8, "radius": "...", "shadow": "...", "maxWidth": 1120 },
  "motion": { "signature": ["entrance-stagger","smooth-scroll","marquee","magnetic","scroll-reveal","rotating-motif"],
              "easing": "easeOutExpo|spring", "note": "category inferred, not captured", "confidence": "inferred" },
  "layout": { "archetypes": ["drenched-hero","asymmetric-grid","floating-blocks","big-negative-space"],
              "nav": "...", "components": ["card","pill","stat-block","ticker"] }
}
```

## Rules
- **Color → OKLCH.** Convert sampled/authored colors to OKLCH; reduce chroma near L 0/100; tint neutrals toward the brand hue (never pure `#000`/`#fff`). Pick the color *strategy* the reference actually uses, do not collapse a drenched/committed ref to restrained.
- **Type.** Capture display + body pairing and a scale ratio (>=1.25). If web fonts: note the family + source (Google/Adobe). Offline target → plan to inline or fall back to a characterful system stack; never silently substitute Inter for a distinctive face.
- **Motion = category, not curve.** You cannot recover exact easing from frames. Record the *kind* of motion observed (stagger entrance, smooth-scroll, marquee, magnetic, parallax, rotating motif) and reconstruct with sensible anime.js defaults in build. Label as interpretation.
- **Honesty.** If acquired via vision/brief, mark color/type `approx`/`inferred` and say so at delivery. Do not present approximations as authored truth.

## Optional skills
`theme-factory`, `ui-tokens`, `ui-ux-pro-max`, `frontend-design`, `design-taste-frontend`, `web-design-guidelines`, `huashu-design` (anti-slop + asset rules), `high-end-visual-design`, `antigravity-design-expert`.
