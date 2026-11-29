# Delphylax site v2: build plan

Written in session 1 (Nov 29–30, 2026) from `BRIEF.md`. The build session reads, in this
order: `BRIEF.md`, `DECISIONS.md` (Eddie's answers and the chosen style frame), this file,
`facts-conflicts.md`, `fill-in.md`, and the `Corrections` section of `CLAUDE.md`.
Where this plan and `DECISIONS.md` disagree, `DECISIONS.md` wins.

Everything marked **(proposed)** is my reading of the facts and needs Eddie's yes or no.
Nothing in this file is a new fact.

---

## 1. Sitemap

| Tab | Address | Entry file | 3D? |
|---|---|---|---|
| Robot | `/` | `index.html` → `src/pages/robot/main.tsx` | Yes, loaded only when the viewer scrolls into view |
| Journey | `/journey/` | `journey/index.html` → `src/pages/journey/main.tsx` | No |
| Materials | `/materials/` | `materials/index.html` → `src/pages/materials/main.tsx` | No |
| Team | `/team/` | `team/index.html` → `src/pages/team/main.tsx` | No |

Not in the navigation and not edited: `/pitch/` and `public/cost-notes.html`. Materials
links to `cost-notes.html` once, as "the Nov 13 planning estimate".

All links are relative (`./`, `../`). `vite.config.ts` gets `journey` and `materials`
inputs next to `main`, `team` and `pitch`.

Deep links that other pages use:

- `/journey/#f-<failure id>`: one failure card. The proof board and Team link to these.
- `/journey/#v-<version id>`: one version.
- `/materials/#m-<part id>`: one receipt line.
- `/#proof`: the proof board. `/#pod`: the Pod.

---

## 2. The stamp system (one data file)

`src/data/status.ts` holds every status on the site. Changing one is a one-line edit.

**Proof stamps** (claims about the robot), always shown with a date:

| Stamp | Means |
|---|---|
| MEASURED | We have a number from a test |
| WORKS ON THE BENCH | Seen working, not in water |
| SIMULATED | Drawn or animated, not real |
| PLANNED | Not done yet |
| WAITING | The part is not here, or is here and not working yet |
| REMOVED | Was on the robot, taken off |

**Failure stamps**: FIXED, REPLACED, DROPPED, OPEN. **Cause tags**: wiring, wrong part,
fit, software, shipping, idea.

**Part statuses** (Materials): ON THE ROBOT, SPARE, DEAD, RETURNED, CANCELLED, WAITING.
**Price kinds**: estimate, receipt. A part with no price on file shows "no price yet",
never a guess.

One component, `<Stamp kind=… date=… />`, draws all of them in the chosen frame's style.
A stamp is never colour alone: the word is always printed.

---

## 3. Pages: sections in order, with the real headline for each

Headlines are final wording unless Eddie changes them. Numbers in braces are computed
from the data files, never typed.

### 3.1 Robot (`/`) — at most 6 screens at 1440×900

| # | Section | Headline | What is in it | About |
|---|---|---|---|---|
| 1 | Hero | **Second try works.** | One sentence: "Delphylax is a 94 cm robot boat we are building to search flooded streets, and almost every part of it failed once before it worked." The boat render (`public/boat.webp`, captioned "3D model, not a photo"). Three facts, each with a stamp and date: both thrusters spin from a phone page over WiFi (WORKS ON THE BENCH); the heat camera shows a live picture on the phone (WORKS ON THE BENCH); it has not been in the water, and nothing is measured (PLANNED). Under them, one line linking to Journey: "{N} things broke. {N} fixed. {N} still open." | 1.0 |
| 2 | The problem | **Flood water hides what is in it.** | Two sourced numbers that are already on the site (115 years; 3 lives, Seoul, Aug 2022), one paragraph, and the three floods as one line each with their source links. No comparison slider. | 0.6 |
| 3 | How it works | **{N} parts. What each one does, and where it stands today.** | Left: the boat viewer (drag to rotate; one "Take it apart" toggle). Right: the parts as a plain list, each with one line of what it does and its stamp. The list is complete without touching the viewer. | 1.3 |
| 4 | The Pod | **A float the robot can leave behind.** | Why: the fire station visit (existing interview wording). What it is: the real CAD model, 372 × 169 × 217 mm. What is done (glued and sealed) and what is not (release servo). The drop animation with one Replay button, labelled SIMULATION, plays once and stops. | 0.8 |
| 5 | Proof board | **What is proven. What is not.** | One row per feature: floats, drives, thrusters, heat camera, normal camera, LiDAR, sonar, GPS, leak sensor, tilt cut-off, Pod drop, lights, phone control, water test. Each row: stamp, date, one line of evidence, link to its failure story if there is one. First fill in section 5. | 1.3 |
| 6 | Cost | **One robot: {total} won. Every part is on the receipt.** | One line with the estimate/receipt split, and a link to Materials. Footer: first names, the two competitions, "Facts as of {date}". | 0.4 |

Phone order inside the hero: headline, sentence, the three facts, the counter line, then
the render. A booth visitor with 60 seconds gets the facts before any picture.

### 3.2 Journey (`/journey/`)

| # | Section | Headline | What is in it |
|---|---|---|---|
| 1 | Counter | **{N} things broke. {N} fixed. {N} still open.** | Computed from `failures.ts`. "Fixed" counts FIXED and REPLACED. "Still open" counts OPEN. One line under it: "Every version and every failure since October 19, 2026, oldest first." |
| 2 | Build dial | **Pick a day.** | One slider from Oct 19, 2026 to today. It shows the version alive that day and the failures that had happened by then. The only interactive element on the page. |
| 3 | Timeline | **Every version, oldest first.** | Plain top-to-bottom. Each version: name, dates, what it was, what ended it (at most 50 words), and its picture or a tidy "photo coming" slot. Its failures sit under it as cards. |
| 4 | Failure cards | (inside the timeline; anchor heading **Everything that broke on Delphylax**) | Four lines each: What we tried. What happened. The fix. The rule we follow now. At most 60 words. Stamp, cause tag, date. |
| 5 | Why Floodscout ended | **Why we stopped building Floodscout.** | "Its small body and toy motors were too weak for real flood water." Sits between the last Floodscout version and Mudsight. |

V3, V5 and V6 are not shown at all. A version with no picture never gets a drawing.

### 3.3 Materials (`/materials/`)

| # | Section | Headline | What is in it |
|---|---|---|---|
| 1 | Receipt head | **The receipt.** | "Every part we bought, what it does, and where it is now. Prices marked *estimate* are our shopping-list numbers; prices marked *receipt* are what we paid." Date printed like a till receipt. |
| 2 | Filter chips | (no headline) | ALL · ON THE ROBOT · SPARE · DEAD · RETURNED · CANCELLED · WAITING, each with its count. The only interaction. With no JavaScript every line shows. |
| 3 | Parts | **Parts** | One line per part: what it is, what it does on the robot in plain words, quantity, price with its kind, status stamp. Dead and replaced parts stay on the receipt, struck through, with a link to their failure card. |
| 4 | Printed parts | **Printed parts** | The plates and the reprint as their own block. |
| 5 | Totals | **What one robot costs.** and **What it cost us to learn.** | First total: parts ON THE ROBOT only. Second: dead, wrong and replaced parts, shown as money only if Eddie supplies real prices; otherwise "{N} parts". |
| 6 | Foot | (small print) | Link to `cost-notes.html` as the Nov 13 planning estimate, and one sentence saying why today's total differs. |

### 3.4 Team (`/team/`)

| # | Section | Headline | What is in it |
|---|---|---|---|
| 1 | Hero | **Three students. One boat.** | One line: who we are and what we are building it for (Conrad Challenge, KSEF 2027). |
| 2 | Members | **Eddie**, **Minnie**, **Luna** | For each: role; what they own; links to where their work shows on the site; **My second try** (one thing that went wrong in their part and what they changed); a hands-only work photo slot. No avatars. |
| 3 | How we work | **One loop, start to finish: the heat camera.** | One real loop from this project instead of a generic diagram **(proposed loop)**: wired it → it kept "disappearing" for days → found the cause on Nov 29 (loose wires in socket holes) → direct wiring, retry code, screw terminals → live picture on the phone. Five steps, each a dated fact. |
| 4 | Who we talked to | **A fire station visit is why the robot carries a float.** | Fire Department (Incheon Headquarters + Jemulpo Fire Station) and the Incheon Research Institute researcher (not named), with what we changed because of each. Existing interview wording only. |
| 5 | Luna's block | **Where to search first: the Flood Vulnerability Index.** | What the index is and how it would guide the robot, from the existing FVI text. Luna's answers in `fill-in.md` fill the rest. |
| 6 | Minnie's block | **Who would buy it, and how a pilot would run.** | Who buys rescue equipment in Korea (sourced) and the four-step pilot, stamped PLANNED ("No station has run it yet"). |

The version timeline leaves this page.

---

## 4. Interactions

**Removed everywhere**

| Removed | Why |
|---|---|
| HUD overlay: depth gauge, sensor monitor, lock reticle, Ping button | Simulated readouts dressed as real ones |
| Field Test sonar game (`Sandbox`) | Simulates a sonar the robot does not have |
| Hull lab sliders and buoyancy chart | Estimates, not teaching anything a line of text cannot |
| Mouse parallax | Decoration |
| Scroll-driven camera path | The reader could not stop it |
| Smooth-scroll hijacking (Lenis, GSAP ScrollTrigger) | Native scrolling only |
| Read mode switch | No longer needed: every page reads fully without 3D, and 3D loads only on Robot, only when its section is reached |
| Tabbed cards in Crisis, Engineering, Business | Those sections are gone or short enough not to need them |
| "How a rescue would work" animation and its step buttons | Animates a sonar sweep, a heat detection and a marker drop that do not exist. See idea 4 in `ideas-and-assumptions.md` for a still version |
| Camera-versus-sonar comparison slider | Simulated |
| Comparison table hover, FAQ accordions, photo lightbox | Their sections are not in the v2 Robot page |
| Count-up numbers, staggered reveal animations | Motion with no information |

**Kept (Robot page only, exactly three)**

1. Drag to rotate the boat.
2. One "Take it apart / Put it back" toggle for the exploded view.
3. One Replay button for the Pod drop (labelled SIMULATION; plays once, about 5 seconds, and stops).

**Kept elsewhere**: the build dial on Journey; the status filter chips on Materials. Team
has none. Navigation links and source links are links, not interactions.

Under `prefers-reduced-motion` the boat viewer and the Pod show still frames and nothing
moves.

---

## 5. Data files

All in `src/data/`. Every piece of reader-facing text is a `Text`:

```ts
// src/data/text.ts
export type Text = { en: string; ko?: string }   // ko is added later; pages call t(x)
export const t = (x: Text) => x.en
```

| File | What it holds | Fields |
|---|---|---|
| `site.ts` | Nav labels, footer, the facts date | `asOf: '2026-11-30'`, `tabs[]`, `team: ['Eddie','Minnie','Luna']`, `competitions[]` |
| `status.ts` | The proof board, and the label, colour role and meaning of every stamp | `PROOF[]: { id, feature: Text, stamp, date, evidence: Text, failureIds: string[] }`; `STAMPS`, `FAILURE_STAMPS`, `CAUSES`, `PART_STATUSES` dictionaries with `label: Text` and `meaning: Text` |
| `versions.ts` | Every version, oldest first | `{ id, name: Text, from: ISO date or null, to: ISO date or null, dateLabel: Text, was: Text, endedBy: Text, kind: 'built' \| 'idea' \| 'current', picture: { file, alt: Text, kind: 'photo' \| 'cad' } \| null, failureIds: string[] }` |
| `failures.ts` | Every failure | `{ id, versionId, date: ISO date or null, dateLabel: Text, title: Text, tried: Text, happened: Text, fix: Text, rule: Text \| null, stamp, cause, partIds: string[] }` |
| `materials.ts` | The receipt | `PARTS[]: { id, name: Text, does: Text, group, qty, unitWon: number \| null, priceKind: 'estimate' \| 'receipt' \| null, status, note: Text \| null, failureId: string \| null }`; `PRINTED[]: { id, plate, parts: Text, job: Text, won, priceKind, status }` |
| `robot.ts` | Robot page copy: hero sentence and three facts, the problem text, the "how it works" parts (each tied to a `PROOF` id for its stamp and to model part ids for the exploded view), the Pod text | as listed |
| `problem.ts` | The sourced flood numbers and the three incidents, moved unchanged from `research.ts` | existing shapes |
| `team.ts` | Members and the Team page blocks | `{ name, role: Text, owns: Text[], shows: { label: Text, href }[], secondTry: { wrong: Text, changed: Text } \| null, photo: { file, alt: Text } \| null }`; `LOOP[]`, `TALKED_TO[]`, `FVI`, `POLICY` |

Rules for the data: a `null` picture draws the "photo coming" slot; a `null` rule or
second try draws nothing (never placeholder text); a `null` price draws "no price yet".
Totals, counters and "{N} parts" are computed in one place (`src/data/derive.ts`).

### First fill of the proof board **(proposed, from section 8)**

| Feature | Stamp | Date | Evidence line | Failure story |
|---|---|---|---|---|
| Floats | PLANNED | Nov 30 | Hulls and deck are built. It has not been in water. | — |
| Drives | PLANNED | Nov 30 | No water test yet. | — |
| Thrusters | WORKS ON THE BENCH | Nov 30 | Both spin from a phone page over WiFi. | first test stopped; propellers did not spin; body cannot be clamped |
| Heat camera | WORKS ON THE BENCH | Nov 29 | Live picture on the phone. | kept "disappearing"; ESP32 number 1 |
| Normal camera | PLANNED | Nov 30 | Not started. | — |
| LiDAR | WAITING | Nov 30 | Arrived, not tested. | — |
| Sonar | WAITING | Nov 30 | No working unit. Three tries so far. | the three sonar tries |
| GPS | PLANNED | Nov 22 | Worked on the bench Nov 21–22. Disconnected now. | — |
| Leak sensor | PLANNED | Nov 21 | Wired. Its motor cut-off worked on an earlier program; not in the current one. | — |
| Tilt cut-off | REMOVED | Nov 28 | The tilt sensor died on Nov 27. There is no tip-over stop. | one wrong wire |
| Pod drop | PLANNED | Nov 30 | The Pod is glued and sealed. The release servo is not built. | — |
| Lights | WORKS ON THE BENCH | Nov 30 | Two searchlights, red and green light strips. | — |
| Phone control | WORKS ON THE BENCH | Nov 30 | A phone web page over WiFi runs the thrusters; code updates go over WiFi too. | — |
| Water test | PLANNED | Nov 30 | None yet. Nothing is measured in water. | — |

No row is MEASURED yet. That is the truth, and the board says so in its first line.

### First fill of versions (from section 8, oldest first)

Floodscout V1 · Floodscout V2 · Floodscout V4 · Floodscout V7 · Floodscout rebuild ·
Folding scout (idea) · Floodscout Kit · Mudsight · Delphylax. Nine entries. V1 and V2
have no exact dates and sit before Oct 19 on the timeline, at the dial's left edge.

### First fill of failures **(proposed split, stamps and tags; Eddie confirms)**

| id | Version | Date | Failure | Cause | Stamp |
|---|---|---|---|---|---|
| `v4-motors` | Floodscout V4 | about Oct 19 | Motors did not fit; the print was carved with a soldering iron | fit | FIXED |
| `v7-lid` | Floodscout V7 | Oct 20–25 | Lid screws would not go in; the lid was taped | fit | FIXED |
| `floodscout-weak` | Floodscout | early Nov | Small body and toy motors too weak for real flood water | idea | REPLACED |
| `saddle-supports` | Delphylax | ? | Saddles and thruster mounts arrived with support pillars in the slots; reprinted with supports off | fit | FIXED |
| `gland-holes` | Delphylax | ? | 12 mm cable gland holes too tight; widened to 14 mm | fit | FIXED |
| `finder-zipties` | Delphylax | ? | Zip ties did not hold the fish finder; glued | fit | FIXED |
| `glands-shell` | Delphylax | ? | Two side cable glands hit the cabin shell; the shell was notched | fit | FIXED |
| `esp32-1` | Delphylax | Nov 22 | ESP32 number 1 overheated and died with battery and USB both connected | wiring | REPLACED |
| `esp32-2` | Delphylax | Nov 27 | Ground wire pushed into the 12 V connector; ESP32 number 2 damaged | wiring | REPLACED ? |
| `tilt-sensor` | Delphylax | Nov 27–28 | The same mistake killed the tilt sensor; removed for good | wiring | DROPPED |
| `serial-newline` | Delphylax | ? | First thruster test stopped instantly; a stray newline counted as the stop key | software | FIXED |
| `lock-nuts` | Delphylax | ? | Motors spun, propellers did not; fixed with the lock nuts | fit | FIXED |
| `thruster-clamp` | Delphylax | ? | The thruster body spins, so it cannot be clamped; held by its base with metal brackets | fit | REPLACED |
| `heat-camera` | Delphylax | found Nov 29 | Heat camera kept "disappearing"; loose wires in socket holes | wiring | FIXED |
| `sonar-1` | Delphylax | ? | Lucky fish finder only shows depth on its own screen; kept as backup | wrong part | REPLACED |
| `sonar-2` | Delphylax | ? | DFRobot SEN0599 cancelled: shipping too slow | shipping | DROPPED |
| `sonar-3` | Delphylax | Nov 29 | Deeper CHIRP+ 3 arrived and would not charge | wrong part | OPEN |
| `compass` | Delphylax | ? | Compass arrived without pins; we do not solder | wrong part | DROPPED ? |
| `speaker-whine` | Delphylax | ? | Speaker whines with the battery connected | wiring ? | OPEN |

Nineteen cards if the three sonar tries are three cards (my choice, so each keeps its own
cause and stamp). "?" marks what `fill-in.md` asks Eddie. Only one failure has a rule in
the facts ("Battery out before touching any wire"); the other rules are asked for, and a
card with no rule shows three lines, not an invented fourth.

### First fill of the receipt

Starts from the 32 lines of `PARTS` and the 9 plates of `PRINTING` in `research.ts`
(all prices there are estimates except the reprint), then:

- Tilt sensor → DEAD. Compass → not on the robot (status asked). Fish finder → SPARE (backup), model name asked. Thruster hose clamps → not used (status asked).
- New lines with no price on file: ESP32 number 1 (DEAD), ESP32 number 2 (DEAD), the working controller, LiDAR (WAITING), Deeper CHIRP+ 3 (WAITING or RETURNED), DFRobot SEN0599 (CANCELLED), metal thruster brackets, red and green light strips, the Pod, microphone and GPS (SPARE, disconnected), speaker (WAITING: whine).
- Markers, sinkers, servo, marker rack and disc plates: status depends on Eddie's answer about glow markers.

---

## 6. Existing code: kept, changed, deleted

**The pitch is the constraint.** `/pitch/` must look and behave exactly as it does now,
and it imports shared files. These are **frozen**: nothing in them changes in a way the
pitch can see.

| Frozen for the pitch | Why |
|---|---|
| `src/index.css` | The pitch's base tokens and classes. v2 gets its own stylesheet instead |
| `src/components/canvas/DelphylaxModel.tsx`, `Pod.tsx`, `AbyssalEnvironment.tsx`, `Effects.tsx`, `sceneRefs.ts` | The pitch stage draws with them |
| `src/store/useSiteStore.ts` | The model reads lights and marker state from it |
| `src/data/research.ts` | The pitch reads `POD`; the model reads `PARTS_LEGEND` |
| `src/pitch/**`, `pitch/index.html`, `public/cost-notes.html`, `public/models/**`, `public/photos/**` | Not to be touched |

The 3D files may gain **opt-in** props whose defaults keep the pitch identical (for
example a list of sub-parts to hide). Before any change the build saves pitch screenshots
to `docs/site-v2/shots/pitch-baseline/` and compares after every round.

| File | v2 |
|---|---|
| `src/components/canvas/DelphylaxModel.tsx` | **Kept, opt-in changes.** v2 hides what the facts contradict (thruster hose clamps; the marker rack and camera if Eddie says so). Nothing new is modelled from a description: no brackets, no light strips, unless Eddie supplies CAD or photos |
| `src/components/canvas/Pod.tsx` | **Kept.** The real CAD model. v2 uses `usePodGeometry` and the drop |
| `AbyssalEnvironment.tsx`, `Effects.tsx` | **Kept for the pitch.** v2's small viewers use plain lights and no post-processing (faster) |
| `src/tools/render.tsx`, `tools/render.html` | **Kept.** Re-renders `boat.webp`, `pod.webp` after model changes |
| `src/components/ui/SiteTabs.tsx` | **Replaced** by `src/ui/SiteNav.tsx` with four tabs |
| `src/data/team.ts` | **Rewritten** to the new shape |
| `src/App.tsx`, `src/main.tsx`, `src/team/**` | **Deleted**, replaced by `src/pages/**` |
| `src/components/hud/**` (HudOverlay, SensorMonitor, Waveform, ThermalGrid) | **Deleted** |
| `src/components/sections/**` (Hero, Crisis, Engineering, PodSection, BuildPhotos, Sandbox, Matrix, Business, Faq, RescueConcept) | **Deleted.** Text that survives moves into data files first |
| `src/components/canvas/Scene.tsx`, `CameraRig.tsx`, `SonarField.tsx`, `SonarWaveShader.ts` | **Deleted** (the pitch does not import them) |
| `src/components/ui/Tabs.tsx`, `primitives.tsx`, `DelphylaxLogo.tsx` | **Deleted**, replaced by `src/ui/**` |
| `src/hooks/useScrollSync.ts` | **Deleted** (native scrolling) |
| `src/data/photos.ts`, `virtual:photos` plugin | **Deleted.** Pictures are named in `versions.ts` and `team.ts`; `public/photos/` itself is never deleted from |
| `index.html`, `team/index.html` | **Rewritten** (new description, new no-JavaScript summary that makes no false claim) |
| `README.md`, `delphylax-overview.md` | README rewritten at the end. The overview gets one line at the top: "Historical, Nov 13. See docs/site-v2/BRIEF.md section 8." |

**Dependencies.** None added. `gsap` and `lenis` are removed (nothing uses them after
v2). `framer-motion` stays in `package.json` for the pitch only; no v2 page imports it,
which is what keeps Journey, Materials and Team under 150 KB of JavaScript (React alone is
about 69 KB gzipped). Fonts for the chosen frame are self-hosted `woff2` files in
`public/fonts/` (open-licence fonts only), not a package and not a third-party request.

**New folders**

```
src/
  data/                 the data files in section 5      (shared, do not edit in page work)
  ui/                   tokens.css, Stamp, SiteNav, SiteFooter, Section, PhotoSlot, SourceLink
  three/                BoatViewer (rotate + take apart), PodDrop (replay)   Robot only
  pages/
    robot/              main.tsx, RobotPage.tsx, sections…
    journey/            main.tsx, JourneyPage.tsx, BuildDial.tsx, …
    materials/          main.tsx, MaterialsPage.tsx, …
    team/               main.tsx, TeamPage.tsx, …
```

---

## 7. How the work is split

**Phase 0, one builder, before any page work (shared files are written here and then locked)**

1. Save pitch baseline screenshots.
2. `src/ui/tokens.css` and the `ui/` components, matched to the chosen frame's HTML in `docs/site-v2/frames/`.
3. All data files, filled from section 8, `DECISIONS.md` and the answered `fill-in.md`.
4. The four HTML entries, `vite.config.ts`, the empty page shells with nav and footer.
5. `src/three/` viewers behind a lazy import.

**Phase 1, four page builders in parallel.** Each edits **only its own folder**:

| Builder | May edit | Must not edit |
|---|---|---|
| Robot | `src/pages/robot/**` | everything else |
| Journey | `src/pages/journey/**` | everything else |
| Materials | `src/pages/materials/**` | everything else |
| Team | `src/pages/team/**` | everything else |

**Do not edit in Phase 1** (ask the lead instead): `src/data/**`, `src/ui/**`,
`src/three/**`, `vite.config.ts`, the HTML entries, `package.json`, `CLAUDE.md`,
`docs/**`, and everything in the frozen list in section 6. A page that needs a new
shared piece or a data change reports it; the lead makes the change once for everyone.

**Phase 2, each round.** Full-page screenshots of all four pages at 1440×900 and 390×844
into `docs/site-v2/shots/round-N/`, then the four checks in section 11 of the brief, each
by a fresh subagent that did not build anything. The lead turns their findings into a
fix list per page folder and Phase 1 repeats. At least three rounds.

**Measured every round** (script, not opinion): screens per page at 1440×900; interactive
elements on Robot; gzipped JavaScript per page and whether any three.js is in Journey,
Materials or Team; smallest body text; contrast of every text colour pair in
`tokens.css`; smallest tap target; sideways scroll at 390; words per failure card and
version card; `npm run build` and `npm run lint` clean (lint has 67 warnings today,
0 errors; "clean" means 0 of both, so the frozen files get a lint override rather than
edits).

**Branch.** All work on `site-v2`. No push to `main`, no deploy, no force-push.
