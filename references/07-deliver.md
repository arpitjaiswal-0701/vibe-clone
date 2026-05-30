# Phase 7 · Deliver

## Outputs
1. The artifact: `YYYY-MM-DD_<slug>.<ext>` (single `.html` default).
2. `design-tokens.json` (confidence-tagged) next to it, the reusable contract.
3. A short delivery report (below).

## Delivery report (template)
- **Mode:** adapt | clone (+ attestation recorded? for clone).
- **Sources:** what was used (URL/screenshots/docs/brief) and the acquire tier (computed/scrape/vision).
- **Extraction confidence:** which tokens are `exact` vs `approx` vs `inferred`. Call out anything approximated so it is not mistaken for authored truth.
- **Placeholders:** which assets are fresh stand-ins (no trademarked logos/photos used).
- **MOTION BANNER (non-suppressible, include verbatim whenever the artifact has motion):**
  > Motion is not visually verified. Headless rendering cannot play JS animations. Open the file in a browser to confirm the entrance, scroll, and hover behaviour.
- **Remaining static issues:** anything left after the 2-pass cap.
- **Offline note:** fully offline, or "needs internet on first open (CDN fonts/libs); degrades gracefully."

## Cleanup
Delete temp artifacts created during the run: `.vibe-clone-preview.html`, screenshot PNGs, any scraped intermediate. Never leave raw fetched HTML on disk. Keep only the artifact + tokens.json (+ `.vibe-clone-attestation.txt` for clone mode).

## Then
Offer one refinement pass ("want it bolder / quieter / a different section?"), do not loop autonomously. Default to stopping with a clean first artifact the user can eyeball.

## Optional skills
`verification-before-completion`, `impeccable` (final polish if asked), `pr-writer`/`readme` (if the artifact is committed to a repo).
