# SnailRace handoff

Run the club fundraiser's projector race, volunteer controls and optional phone participation.

## 26 December 2026 | Fix welcome poster clipping and operator bar clearance

- Scaled `.ss-poster` typography and vertical rhythm in `app/show-screens.css` (`justify-content: safe center`, `4.35u` display title, `2.2u` price flash, `nowrap` desktop price row) while keeping room-readable text at or above the `1.6u` projector floor and replacing `'Arial Black', Arial` with `var(--font-display)`.
- Prevented desktop button label wrapping in `.show-controls` (`white-space: nowrap`, compact single-row padding) in `app/broadcast-theatre.css` and `app/globals.css`, increased `.ss-screen.ss-has-controls` bottom clearance from `84px` to `96px` (`164px` on narrow viewports), and replaced `transition: all` on `.chip-toggle` with explicit properties.
- Verified clean `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` (310/310 passed), `npm run build`, and headless Chrome geometry checks at `1440x900`, `1280x720` and `390x844` confirming zero horizontal overflow, zero poster clipping and 31px clearance between `.ss-strap` and `.show-controls`.

## 24 December 2026 | Update the build tooling to semver 6.3.2

The lockfile pins the patched semver 6.3.2 release for the build tools. Use npm ci to reproduce the build. No race rules, donation handling or audio files changed. The updated npm lockfiles returned no known vulnerabilities in the 24 December audit.

## Resume here

Check the operator and projector views together. Use test mode for donations and an isolated race when checking replay and audit behaviour.

## Files and checks

[README.md](README.md), [docs/20261026-Club-Setup-Guide-Rev00.md](docs/20261026-Club-Setup-Guide-Rev00.md), [docs/20260830-Operator-Runbook-Rev01.md](docs/20260830-Operator-Runbook-Rev01.md), [cloudflare/README.md](cloudflare/README.md).

## Next handoff

When pausing, replace the dated snapshot with the active branch or revision, what changed, the checks actually run and their results, and the first unfinished action. Record any blocker or decision the next person needs. Keep private data and credentials out of this file.
