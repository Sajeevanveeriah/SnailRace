# Snail Race

A club-branded, 8-to-20-runner snail-race fundraiser night. It combines a
projector telecast, free fun-chip picks, optional Phone Play, separate Stripe
or cash donations, audit and replay tools, and a one-volunteer run of show.

It was built for, and first run by, Newcomb & District Cricket Club on 24
October 2026. Its runner art, copy, commentary and surprises are original.

## One codebase, one profile per club (5.7)

Everything that belongs to one club lives in `clubs/<id>/`: its name, crest,
colours, sponsors and their logos, poster, event defaults, the place the
commentator names, and optionally the card it has already sold. A build is
for one club and carries only that club's files.

```
npm run club -- list                       the clubs
npm run club -- new <id> "Club name" "SC"  start a new club from the template
CLUB=<id> npm run dev                      run it
CLUB=<id> WORKER_NAME=<id>-snailrace bash scripts/deploy-cloudflare.sh
```

`CLUB` defaults to `ndcc`. The full walkthrough is
`docs/20261026-Club-Setup-Guide-Rev00.md`; every profile field is described
in `clubs/types.ts`.

## Current release - the final card, race sponsors before every race (5.6)

For the night of 24 October 2026, checked against the club website's order
records at 07:20 AEDT on 24 October:

1. **Eleven races of eight.** The card is the one ndcc.com.au sold: snails 1
   to 8 in race 1, 9 to 16 in race 2, through 81 to 88 in race 11. All 88
   numbers are sold; the two late sales are 76 "NDCC Juniors" and 80 "NDCC
   Seniors" (`lib/ndcc-night.ts`). A laptop that saved the earlier eight
   races of eleven, with nothing run or sold against a lane, moves to the
   new card on its next load and keeps any names typed since.
2. **Six race sponsors.** Race 1 Grey Dinos (The Grey Dinos Hcap Stakes),
   race 5 NDCC Womens team (The Dino-Mite Drag Race Stakes), race 6 John
   Elliott (The 2-Cent-Jack Stakes), race 7 Troy Whitworth (The Phoenix Gold
   Cup Stakes), race 9 Laura Hudson (The Drunken Stagger Stakes) and race 11
   Elyod Roof Tiling (The Shiv's Bouffant Stakes). A laptop that loaded an
   earlier list picks up any sold race it is missing on its next load.
3. **The sponsor comes up before each race.** As a race goes from the
   racecard to the gate, a full-screen slate names the race and its sponsor
   for seven seconds, or until Start is pressed (`components/RaceSponsorSlate.tsx`).
   A race nobody sponsored thanks one of the club's sponsors instead, a
   different one each race.
4. **The club crest beside every sponsor.** The club teams (Grey Dinos, NDCC
   Womens team) show the crest and the team's name. Elyod Roof Tiling shows
   its own logo next to the crest. A sponsor without a logo shows its name
   next to the crest; no artwork is made up for a name. Race 7 (Troy
   Whitworth's Phoenix Gold Cup) shows the Phoenix Truck Bodies logo. The same mark is on
   the racecard, the fence boards, the banner over the line and the winner
   card. Admin, Setup, Sponsored races has a logo picker per race.
5. **Safer reset.** "Start a brand new event" saves the night to the
   on-device archive before clearing it.

## Previous release - the club's night card, smooth camera, chaos to the line (5.5)

For the night of 24 October 2026:

1. **The sold card is loaded.** A fresh night (or Admin, Setup, **Load the
   NDCC orders (23 Oct)**) takes the 86 snails sold on ndcc.com.au, numbers 1
   to 88 with their names and owners, in eight races of eleven
   (`lib/ndcc-night.ts`; contact details are not copied). Numbers 76 and 80
   were not sold and run as "Snail 76" and "Snail 80". A saved night with
   nothing typed or run takes the card on its next load.
2. **Race sponsors.** Race 1 Grey Dinos (The Grey Dinos Hcap Stakes), race 5
   NDCC Womens (The Dino-Mite Drag Race Stakes), race 6 John Elliott (The
   2-Cent-Jack Stakes) and race 7 Troy Whitworth (The Phoenix Gold Cup
   Stakes). A sponsored race shows its sponsor on the racecard, on boards
   along the fence, on a banner over the winning post and on the winner card.
   No sponsor sent artwork, so each gets a mark made from its name
   (`components/SponsorLogo.tsx`): the club crest for an NDCC team, a dino for
   the Dinos, a monogram shield otherwise. Admin, Setup, **Sponsored races**
   edits any race's sponsor and race name.
3. **Smooth camera.** The side-on camera no longer reads layout every frame,
   the runners and the props ride on their own compositor layers, a runner's
   slither is a bob in the same transform that moves it (only the runners a
   twist is acting on wiggle), and the progress line, clock and distance no
   longer restyle or relay out the bar around them. The circuits' timing
   tower refits when the field changes, not on every overtake.
4. **Chaos to the line.** At Big night, Chaos and Mayhem an ordinary twist can
   land in the last 12% of the race and the "at the post" card comes up in
   most races (Chaos 80%, Mayhem 95%), so a snail on the line can still be
   caught. A race longer than a minute keeps its level's twist rate.
5. **Race length and snail speed.** Race length is a time (7 s to 3 min) and
   **Snail speed** (half to triple pace) is separate. The straight is as long
   as the snails cover: thirty seconds at standard pace is 10 m, two minutes
   at double pace is 80 m, with a post every metre. On a circuit the speed
   puts more or fewer laps in the same race time.
6. **Out of the way.** The commentary is a small caption in the corner of the
   course, not a banner across it. The circuits' standings column and course
   map are narrower and the course gets the width.
7. **Moving props.** The magpie is an Australian magpie that flaps, swoops and
   snaps its beak; the roller's drum turns and throws clippings; the plague is
   a pulsing cloud with a swarm circling it; the sprinkler swings and sprays;
   the dog runs, the ball spins and bounces, rain and hail fall, the boot
   stomps with a dust ring. Every other prop has an idle bounce.
8. **Names.** With the card loaded every runner, flag, result and winner card
   carries the snail's name; the saddlecloth number stays on the snail.
9. **Commentary.** The caller's caption lines are rewritten to sound like a
   club race caller, with more of them. The recorded voice clips are
   unchanged.

## Previous release - one twist at a time, a quiet projector, a desk and an Admin (5.3)

From the owner's review of the telecast, the full field view, the controls
and the sound:

1. **One twist at a time.** The course names the twist in one place, the
   title card: INCOMING while the prop looms, then TWIST, BOOST or OUT when
   it lands. The bottom strip that used to disagree with the card is gone.
   The next twist cannot go on air until this one's card has parked, and
   deck cards are dealt further apart (`deckSpacingMs`, 5.5 s or 5% of the
   race; Mayhem keeps its count and sits at 80% of that).
2. **Props drawn flat.** The pitch roller, lettuce, plague cloud, cricket
   ball, sprinkler, dog, magpie, boot and bee are vector props in the same
   cartoon as the snails, one lane tall, placed just in front of the nose of
   the snail they hit so no saddlecloth number is covered. A field-wide
   twist drops a tinted band across every lane. The hit snail keeps its
   colour; the impact ring is gone.
3. **A quiet projector.** The race screen is the telecast's own title bar,
   the commentary strap, the course and the positions strip. The page
   header, the audio and theme chips and the leader caption are off the
   projector. The control strip never stays over the course after a click,
   and the projector tools hide while the race is on air (hover or press D
   for the desk, F for fullscreen, V to switch the camera). The result card
   shows places and owners, not times.
4. **Full field view** draws deeper lanes, so every snail is bigger and the
   track owns more of the frame when the whole field is in shot.
5. **Desk and Admin.** The popup is the desk: the live night. The drawer is
   Admin, in four tabs: Setup (event, race, card, sound), Money (cash tin,
   tote, ledger), Night (results, backups, exports, audit) and Advanced
   (Phone Play, race packs, preflight). One name for each thing: Telecast
   or Full field for the camera, Both for music with commentary. The retired
   market and intermission screens and the unused chase-camera setting are
   gone from the controls.
6. **Music** is a new arrangement in the same WebAudio engine: a 128 BPM
   four-chord race theme (Am, F, C, G) with a filtered bass, synthesised
   kick, snare and swung hats, a shared reverb and delay return and stereo
   spread, building through intro, groove, drive and the run home; a warm
   electric-piano groove between races; ducking that never cuts a caller
   short and never drops below 40%.
7. **Commentary** has a new race-call script (`lib/audio/voice-cues.ts`),
   three takes per cue, called only on real events (the off, a lead change,
   each twist, the quarter marks, the run home, a photo, the finish), with
   the filler timer gone and the same clip never repeated inside 25 s.
   Seven clips were re-recorded with the new voice before the free
   text-to-speech quota ran out; the remaining takes are recorded by
   `scripts/generate-commentary.mjs` when it is run again (see
   `public/audio/README.md`). Until then the older clips play for those cues.

## Previous release - smooth camera, both sounds, mayhem and card size (5.2)

1. **Smooth zoomed camera.** The chase camera no longer redraws the whole
   course every frame. The course is drawn once into a GPU layer and the
   camera moves that layer, with eased pan and zoom, so the zoomed shots run
   as smoothly as the full view. The side-on view moves each scenery layer
   the same way.
2. **Music and commentary together.** The Sound picker (and the moderator
   desk) has a Both option. Music ducks under the commentary while it speaks.
3. **Mayhem.** Controls, Surprises: Mayhem deals seven to nine twists a race,
   closer together, and anyone can be hit. New twists include the leaf
   blower, earth tremor, lucky dip, possum, runaway drone, slip 'n' slide,
   cheer squad and road works.
4. **Snails on sale.** The card section sets how many snails are on sale
   (8 to 200). They split into equal races of eight to ten whenever the
   count allows it, the largest size first: 64 snails make 8 races of 8, 90
   make 9 of 10, 72 make 8 of 9. A count no field size divides (73) falls
   back to the fewest races within one of each other: 1 of 10 and 7 of 9.
   The number locks once a race has run, and a night saved by an earlier
   build that has already raced keeps the races its snails were sold into.

## Previous release - simpler screens and sponsors (5.1)

From the club's feedback after the first rehearsal:

1. **No annotations on the snails.** The title card names the twist and
   nothing else: no list of numbers it hit, no seconds held or gained, and no
   STUCK or +4.2s tags over the shells. The saddlecloth number on each snail
   is all the room needs. The surprise strip shows the twist's name only.
2. **Commentary on top.** The commentary strap sits under the title bar,
   clear of the course, in bigger type; the surprise strip and the running
   order share the bottom.
3. **Track designs, ticked.** Admin, Race setup, Track designs: tick any of
   the side-on straight and the four top-down circuits and they take turns
   race by race. A night that never ticks anything keeps its old setting.
4. **More chaos.** Six new deck cards: Sausage Sizzle, Kookaburra Laugh, The
   Trampoline, Wombat Crossing, Ride-on Mower and Hailstorm (once a night).
   Chaos now deals five or six cards in a two-minute race (one per fifteen
   seconds at most), Big night four or five, Standard three or four.
5. **Magpies, not seagulls.** The old Seagull Raid is a Magpie Raid, so the
   words match the magpie on screen.
6. **Officer Jacks Speed Camera.** The speed camera is the club
   president's.
7. **Sponsors.** The club's sixteen sponsor logos (from ndcc.com.au, in
   `public/sponsors/`, listed in `lib/club-sponsors.ts`) roll one at a time
   beside the winner after every race, and two of them ride on the fence
   boards each race.

## The card night (5.0)

The night is a **card of one hundred snails**: ten races of ten. A supporter
buys a numbered snail for $4, names it, and that number fixes its race (1 to
10 in race 1, 11 to 20 in race 2, and so on). The projector shows five screens
and nothing else; the desk has three panels; the phone does one thing.

What changed from 4.2, point by point from the room's feedback:

1. **Simpler.** Projector screens: Welcome, Racecard, Race, Result, Quaddie
   (only while one runs), Thank you. The market, championship and intermission
   screens, the ticker, timing splits, start-list slate, on-air bug, goal ring,
   confetti, pit board and standings are gone. The desk is run of show, roster
   and audio/camera; everything else is behind **Admin**.
2. **No slithering.** The synthesised crowd bed and the noise-based crowd
   reactions are removed outright. Audio is one choice: **Music**,
   **Commentary** or **Off** (`A` cycles, `S` silences). Supplied
   `crowd-cheer.mp3`/`crowd-gasp.mp3` files still play if a club drops them in.
3. **Snails 1 to 100, ten a race.** `lib/card.ts` holds the card. Race N's
   field is always its ten numbers; an unsold snail still runs as "Snail N".
4. **Owners name their snails.** The roster (desk for the next race, Admin for
   all 100) edits name and owner per number, imports a pasted list, and copies
   a CSV. A paid Stripe snail names itself. Names for a race lock when it is
   armed and are recorded with the result.
5. **The side-on race, shot like a race night.** The race screen is a
   straight seen side on (`components/Sidescroller.tsx`), laid out the way
   horse racing and cartoon race-night films show it: one marked lane per
   snail in racecard order, every snail the same size, starting stalls that
   open at the off ("Under starter's orders", then "And they are away!"),
   distance posts counting down the metres to a straight winning post judged
   on the nose, and a live POSITIONS strip naming the running order leader
   first with the metres to go. The camera rides tight with the leading pack
   so the town, the fence signs and the crowd fly past; the lanes stack the
   way the cartoon films stack a field, with every saddlecloth number kept
   clear of the shell below it; **Full field view** on screen or on the desk
   takes in every runner. The field runs at pace from the gates and jockeys
   for position all the way (`motion: 'lively'` on the plan: a linear clock
   with a bounded, clock-driven wobble, so a held snail freezes and nobody
   can cross early or go backwards). Every twist is staged from the locked
   plan: a warning card and a looming prop, the prop landing on the snail or
   across the field and staying for as long as the consequence runs, a title
   card with the numbers it hit and the seconds it cost them, and a tag over
   every affected snail (STUCK 8.4s, +5.1s, OUT, WINNER!) while it shakes,
   squashes, tips over or streaks away with speed lines. The top-down oval
   remains in Admin under Track.
6. **A deck of surprises and twists.** On top of both existing books,
   `DECK_CARDS` in `lib/race-engine.ts` deals field-wide and late cards that
   reach the finish straight: Plague at the Line, Magpie at the Post, The Big
   Freeze, Headwind, Reverse Gear, Lucky Last, Groundskeeper Shuffle, Late
   Shell Swap, Sprinklers in the Straight, and the physical twists of the
   cartoon race-night films: The Big Boot (a giant boot stomps the leader
   flat), Snail Ale Happy Hour (the field pulls in for a drink and the
   designated driver flies), Watermelon at the Post (the leader stops for a
   feed with the line in sight), Boom Gate (the first one to three get
   through, everybody behind waits at the barrier), The Catapult (a back
   marker is flung up the course), The Big Bunch-Up (a magnet drags the
   leaders back and pulls the tail up for a nose-to-nose finish),
   Caterpillar Crossing (the middle of the field waits for every leg),
   Officer Jacks Speed Camera (the leader is pulled over), The Bat (a runner clubs the
   snail in front of it and slips through) and Contagious Plague (the
   leader catches it and it spreads to whoever is running near the front). Once-a-night cards are dealt
   without replacement across the ten races (`dealtCards`), so the boot and
   the plague at the line are moments of the night, not of every race.
   The Bat carries a `weight` of 5 and Contagious Plague 3, so the bat comes up
   in about half of two-minute Chaos races and a plague in two thirds of
   them. Cards keep at least `deckSpacingMs` apart and clear of the comeback
   beats, so one story is on air at a time. Every card is a bounded,
   persistent clock consequence inside the per-lane cap (`LANE_CLOCK_CAP`,
   30% of race time over the whole race, no single hold above 15%), drawn and hashed before countdown, and every announced
   surprise from the ordinary book is now at least a visible 2.5% of the
   race. Intensity: Calm deals none, Standard two or three, Big night three
   or four, Chaos (the default) four or five, scaled to race length (one card
   per twenty seconds).
7. **Fewer graphics.** See 1.
8. **Quaddie.** Four nominated races (default 3, 5, 7, 9), $10 a ticket,
   every four-leg winner shares the pool after the club's share, dividends
   rounded down to 10c, an unwon pool stays with the club and the screen says
   so. The board shows who is still alive after each leg. It is off until the
   operator switches it on in Admin; both changes are written to the audit
   trail. `lib/quaddie.ts` imports nothing from the race engine.
9. **$4 and a QR.** One Stripe Payment Link sells a snail at the card price
   and asks for the number, the snail's name and the owner's name on Stripe's
   own page. With a Stripe key on the server the link is minted automatically
   and paid snails fill the roster from the Checkout Session's custom fields.
   On the static GitHub Pages build, create the link in the Stripe dashboard,
   paste it into Admin, and fill the roster from the Stripe export with
   **Paste list**.

The live engine is still `consequential-eight-v1`: one seed draws the complete
immutable plan before countdown, the stage records a configuration commitment
and a plan hash, the first crossing freezes the field, and replays and audits
are unchanged.

## Money

A $4 snail is a purchase of a named entry on the card. The app records it, puts
the name on the board and never pays it out. Stripe donations through the older
`/donate` route remain gifts with no return. The quaddie and the cash tote are
the only products that pay money out. The cash tote sits behind the operator's
permit attestation; the quaddie is a plain switch in Admin, at the club's
request. The app does not claim legal clearance for any of it; the club obtains
the advice it needs for its own event.

## Projector experience

The stage is built as an NDCC cricket-night broadcast:

- the supplied transparent club crest and its maroon, gold and blue palette;
- eight approved runner silhouettes, with distinct colourways for larger fields, and a full-field timing tower;
- a side-on moving telecast, circuit or straight-lane presentation, race clock,
  lap/sector calls, commentary strap and optional spoken caller;
- deterministic weather, photo-finish treatment and authored surprise theatre;
- four-beat consequential moments - warning, reveal, effect and commentary -
  including field-wide incidents and rare family-safe retirement set-pieces;
- full-bleed show screens for lobby, racecard, market, race, result,
  championship, intermission and finale;
- broadcast furniture: a start-list slate with tonight's form and runner
  sponsors, timing splits, a ticker of recorded facts, an on-air bug with the
  clock and conditions, a photo-finish badge and an official-result lower third;
- reduced-motion support, keyboard operation and an operator preflight panel.

The crest is committed at
`public/brand/20260403-NDCC-Logo-Bg-Removed-Rev00.png`; runtime presentation art
is served from `public/art/` and does not need venue Wi-Fi.

### Surprise catalogue

The committed event book currently contains:

| Group | Authored moments |
| --- | --- |
| Advances | Turbo Slime, Second Wind, Slipstream, Downhill Run, Triple Espresso, Crowd Lift, Fresh Wax, Sightscreen Shortcut, Drinks Break Energy, Tailwind, Home Crowd Roar |
| Delays | Shell Slip, Micro-Nap, Lettuce Break, Gravel Patch, Cramp, Wrong Way, Snail Mail, Stage Fright, Bogged, Tea Interval, Selfie Stop, Dew on the Outfield, Sunscreen Stop, Covers Crew |
| Wild effects | Mystery Slime, Banana Peel, Snail Romance, Third Umpire, Sledged from Slips, Shell Swap, DRS Review, Mystery Spinner, Sightscreen Glare |
| Field incidents | The Plague, Magpie Swoop, Sprinklers On, Rogue Cricket Ball, Dog on the Track, Lettuce on the Track, False Start Panic, Pitch Roller Crossing, Rain Squall, Mexican Wave, Seagull Raid, Ice Cream Van, Pitch Invader |
| The deck | Plague at the Line, Magpie at the Post, The Big Freeze, Headwind, Reverse Gear, Lucky Last, Groundskeeper Shuffle, Late Shell Swap, Sprinklers in the Straight, The Big Boot, Snail Ale Happy Hour, Watermelon at the Post, Boom Gate, The Catapult, The Big Bunch-Up, Caterpillar Crossing, Speed Camera, The Bat, Contagious Plague |
| Rare safe retirements | Groundskeeper Boot Scare, Boundary Bee Scare, Roller Obstruction, Loose Cricket Ball, Sprinkler Stop, Seagull Scare, Covers Call, Drinks Cart Crossing |

Painted set pieces use the committed PNG props; everything else is drawn as a
vector prop in `components/race-broadcast/prop-glyphs.tsx`, so the course never
depends on the projector laptop's emoji font.

Intensity controls how much of the ordinary event book is dealt. A retirement
is instead a separate race-level rarity, is never multiplied by intensity and
can affect no more than one runner. Every dealt item and every audience cue is
inside the pre-countdown plan hash.

## Routes

| Route | Audience | Purpose |
| --- | --- | --- |
| `/` | Projector and operator | Run of show, race stage, roster, quaddie and Admin |
| `/play` | Audience phone | Legacy Phone Play room (off the projector in 5.0; kept for clubs that still use it) |
| `/donate` | Supporter phone | Make a separate club donation through Stripe Checkout when the Next server API is available |
| `/donate/thanks` | Donor | Confirm the Stripe donation returned by the server |
| `/archive` | Operator or audience | Review stored results, audit metadata and deterministic replays |

## Live lock, acknowledgement and recovery

Phone Play is authoritative for remote chip balances and uses an explicit race
lifecycle. The stage first obtains a `LOCKED` acknowledgement for the exact race
number, attempt and plan hash, then obtains `RUNNING`, before it begins countdown.
Operator mutations carry stable command IDs and expected revisions so a retry
can return the original receipt instead of applying twice.

If an acknowledgement is ambiguous, the stage enters `HELD`: selections remain
closed and the already-drawn plan remains in place. **Retry lock** reuses that
same plan and command identity. It does not silently re-roll the race.

A moderator void before the first finisher produces no result and no settlement.
Remote picks are refunded atomically, and the same race opens again only after
both void and rearm are acknowledged. If safe rearm cannot be confirmed, the
market stays closed for operator recovery.

## Deployment shapes

| Shape | Projector and local free chips | Phone Play | Card donations | Durable live state |
| --- | --- | --- | --- | --- |
| Next server (`next start`) | Yes | Co-located `/api/live/*` service | Yes, with Stripe keys | File-backed single-server store under `SNAILRACE_DATA_DIR` |
| GitHub Pages only | Yes | Unavailable; the client makes no live API calls | No; cash recording remains local | Browser event state only |
| GitHub Pages + Cloudflare Worker | Yes | Yes, through `NEXT_PUBLIC_LIVE_API_ORIGIN` | No; the Worker never handles donations | One SQLite-backed Durable Object per room |

The Pages workflow removes `app/api` before static export, applies the repository
base path, and optionally injects the exact HTTPS Cloudflare Worker origin. It
stamps the export with `deploy-sha.txt`, and after deploying,
`scripts/verify-pages.sh` fails the run unless the live URL serves the game
built from that exact commit (not a stale build, and not the README rendered by
Jekyll when the Pages source is left on branch serving). The
Worker mirrors the live route contract, enforces an exact CORS allowlist and keeps
operator capabilities out of URLs. See [the Cloudflare hand-off](cloudflare/README.md).

Cloudflare account changes and deployment are intentionally operator actions;
the repository contains the Worker source and configuration but does not imply
that a Worker has been deployed.

## Operator quick runbook

1. Choose the deployment shape and run preflight before doors open.
2. In Admin, set the snail price, paste the Stripe Payment Link (static build)
   or confirm it was minted (server build), and enable the quaddie if the club
   holds the authority for it.
3. Welcome screen up. People scan, pay $4, name their snail. Paid snails
   appear on the roster; cash sales are typed at the desk.
4. Racecard for race 1: read the ten snails and owners. **To the gate**, then
   **Start race**. The plan is drawn and hashed, then the countdown runs.
5. Let the finish play out. The result card names the winner, number and
   owner. **Next** goes to the quaddie board (if live) or the next racecard.
6. Audio and camera are on the desk: Music / Commentary / Both / Off,
   Telecast / Full field. The Holding screen checkbox parks the projector
   between races. Admin (the four-tab drawer) is for setup and records.
7. After race ten, the thank-you screen lists every winner. Export the audit
   and a backup from Admin, and reconcile Stripe separately.

The detailed volunteer script is
[docs/20260830-Operator-Runbook-Rev01.md](docs/20260830-Operator-Runbook-Rev01.md).

## Development and checks

Use the committed lockfile with Node.js 22, as in CI, or Node.js 24 LTS.

```bash
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run test:cloudflare
npm run build
npm run test:e2e
```

These are the release commands, not a claim that a particular checkout or
deployment has passed them. Run the full set, including browser tests at the
actual projector and phone sizes, before promoting a build for a club night.

Useful environment variables:

| Variable | Used by | Purpose |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Next server | Create and read donation-only Stripe Checkout sessions |
| `STRIPE_WEBHOOK_SECRET` | Next server | Verify Stripe webhooks and refresh donation data promptly |
| `NEXT_PUBLIC_SITE_URL` | Next server | Build absolute Stripe return URLs when the request has no usable origin |
| `SNAILRACE_DATA_DIR` | Next live service | Choose the file-backed Phone Play data directory |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE` | Browser tests | Point Playwright at a preinstalled Chromium when it cannot download its own |
| `NEXT_PUBLIC_LIVE_API_ORIGIN` | Static Pages build | Route Phone Play to the approved Cloudflare Worker origin |
| `ALLOWED_ORIGINS` | Cloudflare Worker | Exact comma-separated browser origins allowed to use the live service |

The Cloudflare dependency-free contract probe can also be run with Node 24:

```bash
node --experimental-strip-types cloudflare/test/contract-probe.ts
```

## Architecture notes

- Next.js App Router, React and strict TypeScript provide the stage and the
  co-located API shape.
- `lib/race-engine.ts` owns both the historical all-finisher path and the
  current locked consequential engine. `lib/audit.ts` versions configuration,
  plan and result hashes.
- `lib/tote.ts` receives bets, names and a race number - never donations - and
  assigns the same fixed price to all eight equal-chance runners.
- `lib/live/store.ts` is the single-Node fallback; `cloudflare/src/index.ts`
  provides the Durable Object deployment option for static Pages.
- Stripe remains the card-donation ledger. Local event history, cash entries,
  backups and archived nights remain on the operator device.
- All operator and audience flows are designed to fail closed: an unknown
  lock, settlement or rearm state does not reopen selections or invent a new
  result.

Historical acceptance, readiness, threat-model and broadcast-release files in
`docs/` are retained as snapshots of earlier builds. Their superseded banners
identify them; their old test counts and behaviour claims are not evidence for
this release.

## Project handoff

Read the [project handoff](HANDOFF.md) for current work, checks and the next step.

## Dependency maintenance, 24 December 2026

The lockfile pins the patched semver 6.3.2 release for the build tools. Use npm ci to reproduce the build. No race rules, donation handling or audio files changed.
