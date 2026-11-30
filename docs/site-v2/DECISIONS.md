# Decisions for site v2

Eddie's answers, written down as given. The build session reads this after `BRIEF.md`.
Where this file and `PLAN.md` disagree, this file wins.

Last updated: Nov 30, 2026 (counter wording and the EMILY price mark corrected by Eddie).

---

## The chosen style frame (SUPERSEDED on Nov 30, 2026)

> **Superseded.** Eddie withdrew Frame B on Nov 30, 2026. The look is the original navy and
> coral 3D design from `main`. See "Change of direction, Nov 30" at the end of this file.
> This section is kept only as a record of what was first chosen.

**Frame B, lab logbook.** Chosen by Eddie on Nov 30, 2026.

The build must match `docs/site-v2/frames/frame-b-logbook.html` (screenshots:
`frames/shots/b-logbook-1440x900-full.png` and `b-logbook-390x844-full.png`). That file
is the reference for:

- the paper and grid background, the red margin line and the punched holes;
- the binder tabs for Robot, Journey, Materials and Team;
- the headline treatment: "First" struck out in red pen with "Second" handwritten above it;
- inked, slightly rotated stamps with the word always printed and the date under it;
- the boat taped to a blueprint sheet with a dimension line and a title block;
- the failure card as a ruled index card: the first try struck through in red, the rule
  handwritten and circled in red pen, the cause on a black label-maker strip;
- the Materials receipt as a paper till receipt with a torn edge, dead and cancelled
  lines struck through with a red handwritten note.

Frames A and C are not used. Frame A stays in the folder as the example of what to avoid.

Notes for the build, from making the frame:

- The frame loads its three fonts (Courier Prime, Caveat, Archivo Narrow; all open
  licence) from Google Fonts because it is a static mock-up. The real pages self-host
  them as `woff2` files in `public/fonts/`.
- Handwriting (Caveat) is for corrections, rules and short notes only, never for body
  text. Body text is the typewriter face at 17 px or larger; if the judge test or the
  design critic finds long passages hard to read in it, raise the size before changing
  the face, and ask Eddie before changing the face.
- Rotations and the multiply blend on stamps are decoration: the page must read the
  same with them off, and nothing moves.
- Check contrast for every ink colour on the paper colours against the 4.5 to 1 rule;
  the grey stamp and the form-label grey are the closest to the limit.

## Still unanswered

Everything in `fill-in.md` (Eddie's 23 questions, the failure dates and rules, prices and
receipts, photos; Minnie's list; Luna's list). Anything still unanswered when the build
starts is left off the site, never guessed. The build can start without them.

---

## Decisions given on Nov 30, 2026

### 1. Yes to the money block (idea 3)

Conrad judges score finances and marketing, so the cost comparison, the competitor
comparison and the revenue estimates get a home: **one compact block, with every number
of ours stamped estimate or receipt** (a number someone else published is marked as
published, with its source; see "Marks on numbers" below).

How the build applies it (my reading; say if any of this is wrong):

- **Where:** on the Materials page, after the two totals, with the anchor
  `/materials/#money`. The Robot page's one-line cost section links to it. It is one
  block, not a page section per topic.
- **Headline:** "What it costs, what it replaces, what a station would pay."
- **Three short parts, in this order:**
  1. *Cost comparison.* One robot's build cost (the recounted "parts on the robot"
     total, stamped ESTIMATE or RECEIPT) beside EMILY, the robotic lifeguard, at about
     $10,000, marked **"published price, 2016"** with the Military.com source link.
     The sentence "this compares price, not ability" stays.
  2. *Competitor comparison.* Delphylax, EMILY and a tethered ROV, in words: what each
     is, how it is put in the water, what it costs. The old 1-to-5 score dots are
     **not** brought back: they were never measured and are not estimates or receipts.
     Delphylax's column says only what its proof stamps say (no "sonar finds objects",
     no "drops a glowing marker"). The tethered ROV keeps "price not sourced here".
  3. *Revenue estimates.* The three existing ideas (sell boats to fire stations at
     2 × build cost; a yearly parts and service plan at 20%; operator training at 50%),
     each computed from the recounted build cost and stamped ESTIMATE, with "not a
     quote" kept. Minnie may replace the three assumptions (`fill-in.md`, Minnie 6).
     The service-plan line mentions replacement glow markers; it follows Eddie's answer
     on whether markers are still part of the robot.
- **Marks on numbers:** our own numbers (build cost, totals, revenue figures) are
  stamped ESTIMATE or RECEIPT, and only those two. **EMILY's price is not our
  estimate:** it is marked "published price, 2016" with the source link beside it, and
  never carries the ESTIMATE stamp. The same rule holds for any other number we did not
  produce: it shows who published it and when, with a link. No number in the block
  appears without a mark.
- **Data:** a new file `src/data/money.ts` (comparison rows, revenue assumptions, the
  SDG line). Every figure is computed from `materials.ts`; none is typed in twice.
- **Size limit:** the block is at most about one screen at 1440×900 and has no
  interaction.

### 2. SDGs: one short line inside that block

Not a section. One line at the foot of the money block naming the three targets already
on the site, each linked to its page at sdgs.un.org: SDG 11 (target 11.5), SDG 13
(target 13.1), SDG 9 (target 9.1). The longer "the target / how Delphylax helps" text is
dropped.

### 3. The FAQ stays out

No FAQ section anywhere. Any answer that is still true moves into the page it belongs to:

| Old question | What is still true | Where it goes |
|---|---|---|
| How fast is it? | About 1.2 m/s at most is an estimate from the hull length, not a measurement. | Robot, proof board, "Drives" row (evidence line) |
| How long does the battery last? | Not known. Run time has not been measured. | Robot, "How it works", battery line |
| What if the water is too fast? | It is built for slow street floods and cannot work against a fast river current; the current it can hold against is untested. | Robot, "The problem" or the "Drives" row. **The sentence about cutting the motors if the boat tips or leaks is false and is dropped.** |
| How does it find a person in muddy water? | Only this: the heat camera shows a live picture on the phone, on the bench, and a heat camera cannot see under water. | Robot, "How it works", heat camera line. The sonar, LiDAR and marker sentences are dropped. |
| What does it cost? | The recounted total, with the estimate/receipt split. | Materials totals and the money block |
| What has been tested so far? | Replaced entirely by the proof board. | Robot, proof board |
| Does it drive itself? | No. Control is a phone web page; autonomy is PLANNED. | Robot, proof board, "Phone control" row |
| What are its limits? | Speed is capped by the hull shape (estimate); the heat camera sees the surface only; costs are estimates. | Robot proof board and Materials |

### 4. Boat picture

Keep the current 3D model picture (`public/boat.webp`) with the caption **"3D model, not
a photo"**. It is replaced by a real photo once the robot is assembled. The build keeps
the picture's place in `robot.ts` as one field, so the swap is a one-line edit:
`picture: { file, alt, kind: 'model' | 'photo' }`.

### 5. The failure counter is fine as counted

- The three sonar tries are **three** failure cards.
- The header shows **four** numbers so that they add up for the reader:
  **"{N} things broke. {N} fixed. {N} dropped. {N} still open."**
  "Fixed" counts FIXED plus REPLACED. "Dropped" counts DROPPED. "Still open" counts OPEN.
  Fixed + dropped + still open always equals the number that broke; the build checks
  this sum in `src/data/derive.ts` and fails loudly if it does not hold.
- This replaces the three-number wording ("N things broke. N fixed. N still open.") in
  `BRIEF.md` section 4 and in `PLAN.md` sections 3.1 and 3.2, everywhere the counter
  appears (the Journey header and the line under the Robot hero's three facts).
- The stamps proposed in `PLAN.md` section 5 stand as the first fill, including the two
  that had a question mark (ESP32 number 2: REPLACED; compass: DROPPED).

With that first fill the header reads
**"19 things broke. 14 fixed. 3 dropped. 2 still open."** (14 + 3 + 2 = 19.)

- 14 fixed: 9 FIXED + 5 REPLACED.
- 3 dropped: the tilt sensor, the SEN0599 and the compass.
- 2 still open: the Deeper CHIRP+ 3 and the speaker whine.

Every number in the sentence is computed from `failures.ts`, never typed, so it changes
by itself when a stamp changes.

---

## Ideas

- **Picked:** idea 3, the money block (decision 1).
- **Not picked:** stamp history, booth sheet, rescue storyboard, "what changed" line.
  None of these is built. One more may still be picked (the limit was two).

---

## What these decisions change in `PLAN.md`

- Section 3.3 (Materials): add part 7, the money block, after the totals; the foot note
  becomes part 8.
- Section 3.1 (Robot), row 6: the cost line links to `/materials/#money` as well as to
  the receipt.
- Sections 3.1 (Robot hero) and 3.2 (Journey header): the counter is the four-number
  sentence in decision 5, not the three-number one.
- Section 5 (data files): add `money.ts`.
- Section 4 (interactions): unchanged. The money block has none, and the FAQ accordions
  stay removed.
- `ideas-and-assumptions.md`, assumption 9: superseded. The revenue estimates and the
  SDGs now live in the money block; the FAQ's true answers move as listed above.

---

## Change of direction, Nov 30

Eddie, on Nov 30, 2026, after seeing the Frame B build of all four pages: "I picked Frame B,
but that was the wrong call. I like the ORIGINAL site better: the navy and coral look, the
live 3D boat, the interactive parts. Keep the new content and structure, and put it back
inside the original design."

This section wins over anything above it or in `BRIEF.md` and `PLAN.md` that it contradicts.

### What stays from v2

- The four tabs: Robot, Journey, Materials, Team.
- All the data files (`versions`, `failures`, `status`, `materials`, `team`, `money` and the
  rest of `src/data/`).
- The proof stamps and the proof board.
- The Journey page with every version, every failure and the four-number counter.
- The Materials content and the money block.
- The Team page content.
- Every truth fix (for example, no tilt cut-off claim anywhere).
- All rules in `BRIEF.md` section 9 and all checks in section 11.

### What changes

1. **Visual design.** The reference is the live site on the `main` branch: its design
   system in `src/index.css` (navy base, coral accent, Space Grotesk, Inter, JetBrains Mono,
   its cards and buttons). Frame B is no longer the reference. Every new page must look
   like it belongs to the original site.
2. **Robot page.** The original 3D experience from `main` is restored: the live scene, the
   scroll camera, the exploded view, searchlights, callouts, the HUD, the Field Test sandbox
   and the Pod section. `BRIEF.md` section 5 ("less interactive") is cancelled. Three things
   still hold: anything simulated carries a visible SIMULATION label; Read mode and
   reduced-motion support stay; text paints before the 3D loads. The truth fixes stay
   inside the restored sections, and the proof board is added.
3. **Journey page.** 3D and interactive in the same style. The build dial is kept. The live
   3D boat sits beside the failure list: choosing a failure card highlights the part of the
   boat it happened to, reusing the part ids and the halo highlight the model and the pitch
   stage already have. Failures with no part on the boat (shipping, dropped ideas)
   highlight nothing. Old versions still show only real photos or real CAD, never an
   invented shape.
4. **Materials and Team.** The same navy and coral style. Calm pages, no 3D. The receipt can
   stay as a styled card in the dark theme.
5. **Numbers in `BRIEF.md` section 10.** Cancelled: the 6-screen cap and the 3-interaction
   cap on the Robot page, and "no three.js" for Journey (it may lazy-load the scene after
   the text paints). Still in force: Materials and Team load no three.js, and every other
   number in that section.

### The quality bar (Eddie, same day)

Restoring the original is the floor, not the goal. The site has to end up clearly better
than the one on `main`, in the same style.

- Before any polish, three stills of the Robot hero and one Journey screen, all in the
  navy and coral 3D style: **A** exactly as `main` looks today (the baseline to beat);
  **B** the same design pushed further (bigger and better-lit boat, stronger headline,
  tighter text, cleaner spacing); **C** the same design made more cinematic (more depth,
  one low light and light haze on the water, the boat as the clear hero). Eddie picks one
  and it becomes the reference. The build stops after the stills until he picks.
- In the old-against-new check the new page must win on every page, and the reviewer must
  be able to say why in one sentence.
- The 3D must look better than `main`, not just the same: lighting first, then materials,
  then motion.
- Every interactive part responds instantly and never blocks reading.
- Nothing may look like a template. A section that could belong to any other project is
  redone.

### Still fixed

- Work stays on `site-v2`. Stop before any merge or deploy.
- `/pitch/` and `public/cost-notes.html` are not edited. The shared 3D files the pitch
  imports may only gain opt-in options whose defaults leave the pitch unchanged.
- Decisions 1 to 5 of Nov 30 above (the money block, the one-line SDGs, no FAQ, the boat
  picture caption wherever a still picture is used, the counter that adds up) stay.

### What this does to the work already done

- **Kept:** the data files, the four page entries and their folders, the shared stamp,
  link and page components, the check tools, and the round-1 fact-check corrections.
- **Redone:** the style step. The logbook stylesheet (`src/ui/logbook.css`), the three
  self-hosted logbook fonts and each page's Frame B styling are replaced by the original
  design system. The Robot page is rebuilt on the original 3D sections, not the calm
  layout. Journey gains the 3D stage.
- The chosen still (A, B or C) is recorded here once Eddie picks it.

---

## Still C and the dial dates (Eddie, Nov 30)

### The Robot hero is Still C

Eddie picked **Still C** (`docs/site-v2/shots/stills/c-cinematic.png`). It is the
reference for the Robot hero: low camera, warm low light behind the boat, haze and the
light path on the water, searchlights on, headline top left, facts strip along the bottom.
"Keep its colour as it is." The rest of the site stays in main's navy and coral design
system. The scene values live in `src/three/look.ts` (the look `c`).

Two fixes on the hero:

1. The "3D model, not a photo" tag moves out of the counter card and sits next to the
   boat, near its lower edge.
2. The paragraph and the facts strip are checked against the brightest part of the water
   at 1440x900, 1280x800 and 390x844. Text contrast stays at least 4.5 to 1. If it does
   not, the scene behind the text is darkened, never the text.

### The build dial uses only recorded dates

"Never place an undated failure on a guessed day." These dates come from the build
records. A date marked "by" is the latest day it could have happened, and the card shows
it as "by Nov 21", not as an exact day.

| Failure | Date |
|---|---|
| Saddles and thruster mounts printed with supports stuck in the slots | Nov 9 |
| Fish finder only shows depth on its own screen (sonar try 1) | Nov 19 |
| Compass arrived without its pins | Nov 20 |
| Zip ties did not hold the fish finder | Nov 21 |
| Cable gland holes too tight at 12 mm | by Nov 22 |
| ESP32 number 1 overheated | Nov 22 |
| Side cable glands hit the cabin shell | Nov 23 |
| Thruster test stopped instantly (serial newline) | by Nov 25 |
| Propellers did not turn with the motor (lock nuts) | by Nov 26 |
| ESP32 number 2 damaged (ground wire into 12 V) | Nov 27 |
| SEN0599 sonar cancelled for slow shipping (sonar try 2) | Nov 27 |
| Speaker whine with the battery in | by Nov 28 |
| Tilt sensor removed for good | Nov 28 |
| Heat camera kept disappearing (loose socket holes) | Nov 29 |
| Thruster body spins, so it is held by its base with brackets | Nov 29 |
| Deeper CHIRP+ 3 would not charge (sonar try 3) | Nov 29 |

A failure in `failures.ts` that is not on this list is shown as "date not recorded" and
left out of the dial count, and the dial text says how many are left out. Today that is
three: the two Floodscout failures (V4 motors, V7 lid) and "too small and too weak".

### Then

Restyle all four pages in main's design system, wire the dial and the card-to-boat
highlight, run the full check loop, and stop before any merge or deploy.

---

## The headline is "Delphylax" (Eddie, Nov 30)

"Change the second try works to delphylax too." The Robot hero's headline is now the
robot's name, **Delphylax**, in place of "Second try works.". The one sentence under it is
unchanged ("... almost every part of it failed once before it worked"), so the idea of the
backbone stays on the page. The page title and the no-JavaScript summary follow. Other uses
of the words "second try" (the sonar's second try, "My second try" on Team, the last step
of the heat-camera loop) are different things and stay.

