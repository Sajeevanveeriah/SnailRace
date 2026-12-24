# SnailRace handoff

Run the club fundraiser's projector race, volunteer controls and optional phone participation.

## 24 December 2026 | Update the build tooling to semver 6.3.2

The lockfile pins the patched semver 6.3.2 release for the build tools. Use npm ci to reproduce the build. No race rules, donation handling or audio files changed. The updated npm lockfiles returned no known vulnerabilities in the 24 December audit.

## Dependency maintenance, 12 December 2026

Baseline: [main at 902a2542](https://github.com/Sajeevanveeriah/SnailRace/commit/902a2542e396e043fa4b603feed96b3814bf794b). Branch: `fix/patch-snailrace-dependencies`.

- Updated Next.js and its ESLint configuration to 16.5.1. Updated Tailwind CSS and its PostCSS plugin together to 4.3.5, removing `tar` from the lockfile. Updated the affected cross-spawn and minimatch transitive dependencies.
- All 26 open GitHub advisory ranges matched the baseline. None matched the installed candidate, and the npm audit found no vulnerabilities. Race and donation logic, club data and release workflows are unchanged.
- The countdown keeps its text and backing opaque while it scales. Chromium measured 5.91:1 white-on-green contrast across seven `GO!` animation frames and no countdown animation with reduced motion enabled.

## Resume here

Check the operator and projector views together. Use test mode for donations and an isolated race when checking replay and audit behaviour.

Review the patch and verify the hosted check belongs to the revision under review. No hosted checks or deployment were run for this candidate.

## Files and checks

[README.md](README.md), [docs/20261026-Club-Setup-Guide-Rev00.md](docs/20261026-Club-Setup-Guide-Rev00.md), [docs/20260830-Operator-Runbook-Rev01.md](docs/20260830-Operator-Runbook-Rev01.md), [cloudflare/README.md](cloudflare/README.md).

On Windows with Node.js 24.22.3, the clean install, type-check, lint, all 310 unit tests, the in-memory Cloudflare contract probe and the production server build passed. The isolated Pages export produced eight HTML pages and 15 referenced home-page assets under `/SnailRace/`, with no API routes or localhost metadata. No live donations or club orders were used for testing.

The final production browser run used one worker: 61 passed and seven project-specific cases were skipped as configured. The initial projector click timeout did not recur, and the mobile axe check passed after the countdown contrast fix. Live Stripe, hosted CI and deployed sites were not exercised.

## Next handoff

When pausing, replace the dated snapshot with the active branch or revision, what changed, the checks actually run and their results, and the first unfinished action. Record any blocker or decision the next person needs. Keep private data and credentials out of this file.
