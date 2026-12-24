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



## Look 2 and motion (Eddie, Dec 4, 2026)

Eddie said the site "looks too AI". Asked which part, he picked the overall look (dark navy
page, one glowing coral colour, rounded pills, the Space Grotesk + Inter + JetBrains Mono
fonts) and allowed the fonts to change. The navy, the coral and the 3D boat stay.

He then gave three references and a brief:

- garden-skills (github.com/ConardLi/garden-skills): its design rules were read and followed;
  the skill itself was not installed.
- Kiss Branding (kissbranding.co.uk): flat full-bleed colour, one large serif, one thing per
  screen, a full-screen wheel menu, real physical pictures.
- Lusion: the 3D is the page, and it answers the pointer.
- His brief: one damped motion loop for the page and the 3D, the name split so it parts on
  scroll, parallax, a ribbon that runs with the scroll, a cursor ring and magnetic links.
  The brief's "iridescent" surface was left out: the boat is PVC pipe and printed plastic,
  and the model must not show it as something else.

What was built from that (on `site-v2`, not yet live when this was written):

- Fonts: Gloock for headlines, Atkinson Hyperlegible Next for text, Atkinson Hyperlegible
  Mono for figures in columns. The pitch keeps its own.
- Robot hero: the name very large, no pills and no cards, the facts as ruled lines on the
  darkened water. Contrast is still at least 4.5 to 1 at the three sizes (lowest 5.24).
- Motion: `src/motion/engine.ts` (the one loop), an opening coral sheet once per visit, the
  camera gliding in, searchlights that follow the pointer and light the water, the name
  parting on scroll, a coral ribbon, headline reveals, a cursor ring, magnetic links, a coral
  wipe between pages, and the wheel menu.
- A bug found on the way: the sky, the mist and the floating specks never received time or
  depth, so they stood still. Fixed in `src/three/Sea.tsx`.

Later the same day Eddie said: faces are allowed on the Team page, and "do all the stuff,
then I will decide, just like Kiss". Built from that:

- The wheel menu (`src/ui/Menu.tsx`) replaces the row of tabs.
- Team is a run of full-window scenes on navy, coral and paper: one scene per member with
  the name very large and a photo frame, the heat-camera loop as a sideways scroll, what the
  fire station told us as one large statement, and Luna's and Minnie's blocks with their
  explanations folded away.
- Robot: the three floods and the proof rows are folded under one line each, and a part's
  row is its name and stamp until it is chosen. Materials: every receipt group is folded to
  its heading row. Nothing was cut: `src/ui/Fold.tsx` keeps the same words inside.

Still missing: real photos. Every member's frame says "Photo coming".

Later again, after looking at it, Eddie said Team is good but Materials and Robot should
feel "like an animation almost, not a website", asked for real pictures of the materials,
and asked for the name to show as a guardian of the water: a shield and a sword. Built:

- Materials: the receipt prints itself. The parts list is a strip of till paper; a print
  head inks each line as the page scrolls, with a line counter, a barcode of the build (one
  cell per line, coloured by status as it prints) and tallies that count up to the site's
  own numbers. The running figure is a count of lines, not money, because the planning
  estimate is not the sum of the lines. Materials still loads no three.js.
- Photos of parts: none exist yet. A photo placed in `public/photos/materials/<id>.jpg`
  appears, taped beside its line (`virtual:photos` in vite.config.ts). The list of file
  names is in fill-in.md.
- Robot: on a wide screen "How it works" is a film. The boat comes apart as the section
  scrolls and one part at a time is ringed, with its name, stamp and evidence beside it;
  the full list is folded underneath. The Problem headline comes out of blur as a light
  sweeps it. The cost is one coral band.
- The name: a shield crest with the Pod's fin (menu, opening sheet), slow rings on the
  water around the boat, and the searchlight's path drawn as a blade of light. Nothing is
  printed about what the name means: Eddie has not given that wording.

Then Eddie pointed at kissbranding.co.uk/works/ and a screen recording of its cupid mark
shooting an arrow that floods the screen red: "the first blinding lights change to the flood
raining, then the menu like a dolphin". He also asked whether photos could be searched for
online, then said to leave pictures empty for now and do the animations first. Built:

- The opening is rain and a rising flood (`Intro.tsx`, `src/motion/Rain.tsx`); light rain
  keeps falling over the hero.
- The dolphin logo sits at the window's edge on wide screens. Clicking it (or Menu) plays the
  shot: the dolphin lunges, a coral streak crosses the window and opens into a coral flood,
  which clears to show the menu.
- The menu has a picture of each page behind the wheel (captured from the pages themselves,
  `public/menu/`, redo them with the capture script when a page changes a lot) and one figure
  from the data beside it.
- No stock or web photos were added.

Eddie then said he could not tell what had changed on coming into the site, and gave the
order: "rain, seoul, then menu". He asked for the Robot page to be "a constant animation
with concise texts", and asked where the crest had gone. Built:

- The entrance: rain with the crest and the name, then "115" and its sentence about
  Seoul's record rain of August 2022 (the Problem section's own words and source), then the
  flood rises and uncovers the menu. It plays on every entry and reload; a click, a key or a
  scroll skips to the flood.
- The crest now carries the dolphin logo, and is the mark at the window's edge, in the menu
  and in the opening.
- Robot: rain falls over the whole page (not under water), the team's own sentence about
  muddy water joined the folded flood list, and the Pod's measurements are folded.

Eddie then said, more than once and finally in capitals, that the Robot page must be an
INTERACTIVE VIDEO: constant animation, moved through by scrolling, with music; and that the
entrance must not be a timed animation ("it has to keep raining as I scroll, then move on to
the start"). He asked for the crest to defend itself when the menu opens, and for the spear
to be "inspired by a flood". Built:

- `src/pages/robot/film/`: the Robot page as a film of eight chapters (Rain, The robot, The
  problem, How it works, The Pod, Simulated field test, Proof board, Cost). The film is as
  tall as it is long (96 px a second) and its stage sticks to the window, so the scroll
  position is the moment on screen. It drives the same scene controls the scrolled page used
  (camera, exploded view, Pod drop, simulated ping). Play scrolls the page for the reader;
  the bar jumps to a chapter; a link such as `#pod` opens it there.
- The timed opening (`Intro.tsx`) is gone. Rain, Seoul and the flood are the film's first
  chapter, and the flood rises exactly as far as it has been scrolled.
- Sound (`src/motion/music.ts`), synthesised in the browser: no recording is used.
- The text page (the sections, the folds, the proof board) is unchanged and is what Read
  mode, reduced motion and no-WebGL show.
- The menu opens with a surge of flood water striking the crest: spray, rings, the crest
  knocked back, then coral flooding out from the shield.
- The contrast check (`tools/check/contrast.cjs`) measures the film's titles: `AT=<seconds>`
  picks the moment. At the four hero moments the lowest was 7.9 to 1.

After seeing the film, Eddie said: two crests is one too many; the crest should be modern
and should be a knight (his earlier "knife" was "knight"); the Robot page should "go up and
down, not side to side"; he did not know what the bar along the bottom was; he wanted 3D
models on Journey; and the animation should use Lemo-Opuscar. Asked about the bar, he chose
small dots at the side. Built:

- The crest: a knight's helmet with a dolphin-fin plume, one on screen, bobbing straight up
  and down. When the menu opens the knight raises a shield against the flood surge.
- The film: chapter ticks down the right side, play and sound in the corner, titles that
  travel up with the scroll, straight rain, almost no sideways camera drift.
- From Lemo-Opuscar (read from the local copy, nothing downloaded): beats are held for a
  reading time worked out from their text (about 15 letters a second); in the parts chapter
  a leader line grows from each label to its part, the camera keeps travelling round the
  boat and comes closer, a light rides with the camera, and the boat coming apart and each
  label have a sound. A waterline sheet between chapters was tried and removed: the camera
  crossing the water's surface is already the film's transition.
- Journey: a switch between the boat and the Pod, the Pod drawn from its real CAD file.
  No other CAD files exist, so no old version has a 3D model.

Eddie's next notes: the knight should be holding the shield and look fairly realistic, the
knight is "our character, so make it GOOD", the film was too sensitive to scrolling, and
he does have CAD files for the old versions. Built:

- The knight (`src/ui/Crest.tsx`): a character in plate armour with a shield, shaded steel,
  a fin plume, a lit eye slit, and small idle movement. Its own shield takes the flood's
  blow when the menu opens. This is an exception to "no illustrations of people", made at
  Eddie's request: the helm is closed and it stands for no team member.
- Scrolling: every beat of the film is a fixed stretch of the page (760 px; 480 px for a
  part label) instead of a stretch in proportion to its seconds, and the wheel is slowed.
- CAD files: any GLB, glTF, STL or OBJ in `public/models/versions/`, named after a
  version's id, appears on Journey's 3D stage and on that version's card. Tested with the
  Pod's file and a test solid served only to the test browser; no file was added.

Later on Dec 4 Eddie sent his whole CAD collection (`Delphylax_all_CAD.zip`) and three more
notes: "make the knight like 3d too and like kinda cute", "put the knight throughout the
thing like playing on the boat and stuff ... super cute", and "a contrast in music too,
kinda sad at first and happier after the robot comes out". Built:

- The CAD collection holds the printed parts of the current boat, not whole old versions.
  Its 20 part files are in `public/models/cad/` (rewritten as compact STL, otherwise
  unchanged) and listed in `src/data/cad.ts` in the collection's own sets and dates.
  Journey has a section that lists them; each name puts that part on the 3D stage. The
  saddle and thruster-mount files and the sonar holder link to their failure stories, and
  those two failure rows offer the part in 3D. The parts are drawn in plain grey: an STL
  has no colour and the page does not guess one.
- Two version pictures from the collection: Floodscout V4 (Eddie's photo of the printed
  hull with his epoxy notes) and Mudsight (his labelled concept picture, captioned as a
  concept picture whose labels show what was planned, not what was built or tested).
- The knight is now a 3D model built in code (`src/ui/knight/`): small and round, a closed
  helm with two lights for eyes, the fin plume, the coral cape and shield. As the crest it
  blinks, follows the pointer, smiles when pointed at, and takes the menu's flood on its
  shield. Its still pictures (`public/knight/`) are renders of the same model: they are
  what shows first, and all that shows with reduced motion, in Read mode or without WebGL.
- The knight at play: it lives on the cabin's roof of the 3D boat in the film and on the
  Journey stage (it patrols, waves, hops, peers into the water, rides the roof up when the
  boat is taken apart, hops at each sonar ping, cheers when the Pod drops), sits on the
  boat's picture on Team and on the top of the receipt on Materials. This means that on
  those screens there are two knights at once: the small crest at the window's edge and
  the one at play. The earlier rule "never two at once" was Claude's wording of Eddie's
  "I don't like how there is two crests"; it now reads "never two crests". Asked whether
  the crest should hide while the other knight is on screen, Eddie chose "Keep both".
- three.js itself now has its own chunk (`three`), so the crest's knight does not fetch
  the React 3D packages on Materials and Team. It is fetched after the page's words have
  painted, and only on a screen wide enough to show the crest.
- Music: two moods. Sad in the rain chapter (D minor, slow, few falling bells, loud rain);
  hopeful from the boat's chapter on (D major, quicker, rising bells, a plucked pattern,
  the rain further off). The old chord fades when the mood turns, so the two keys never
  ring together. Claude cannot hear it: Eddie has to judge the sound.

Not done, waiting for Eddie: the collection's README says the marker dropper was removed,
the fish-finder holder is backup only and the Pod supports were replaced by a hang release
on Dec 4. The receipt still shows those lines as "Not confirmed yet". No status was changed.

After the look-2 version went live (commit 7a5ace5, Dec 4), Eddie asked for two changes:
"turn music on as default" and "label the small kid as the menu, not literally but
creatively". Built:

- Sound is on by default. Browsers do not let a page make sound before the reader's first
  click, tap or key press (scrolling with a wheel does not count), so until then the
  film's corner reads "Click anywhere for sound" (or "Tap anywhere" on a touch screen) and
  the music starts at that first act. Turning it off is remembered on that device.
- The knight at the window's edge holds a hanging banner, like the motto under a crest,
  that reads "Where to?". Its button is named "Where to? Menu" for screen readers, and the
  header keeps the plain word. Pointed at, the knight now waves as well as smiles.

Dec 4, later: Eddie asked what "Not confirmed yet" meant on the receipt, since he bought
all the parts. It meant "the records do not say where this part is now", and it read as
"not bought". He then said "all on the robot except the marker parts". Done:

- The label is now "Place not recorded".
- 16 lines are "On the robot" and the 6 marker-dropper lines are "Spare" (marker rack,
  marker disc, marker shroud, servo, glow markers, sinkers), each with a note saying Eddie
  confirmed it on Dec 4. The site-wide "Facts as of Nov 30" date was not moved: it means
  every stamp and number was checked on that day, and only these lines were checked on Dec 4.
- 7 lines had notes (from the brief) that already said they were off the robot or
  unplugged. Asked about them, Eddie answered "Yes, as noted": ESP32 number 2 is "Dead";
  the fish finder, its printed holder, the GPS, the microphone, the thruster hose clamps
  and the charger are "Spare". Each note says what he confirmed and when.
- The receipt now counts 32 on the robot, 13 spare, 3 dead, 1 cancelled, 3 waiting and
  none without a place: 52 lines.

Dec 5, 2026. Eddie asked for four things after reading what the site still marks as open:

- "Delphylax means dolphin guardian in Latin or Greek." Done: both halves are Greek
  (delphis, dolphin; phylax, guardian). The film's first screen and the text page now read
  "Dolphin guardian. From the Greek delphis, dolphin, and phylax, guardian."
  While doing this Claude found that the film's first title was invisible until the first
  scroll (the live site opened on rain alone). It is now there when the page opens.
- Photos will come later; Minnie and Luna have agreed to send theirs. The boat's colour
  scheme and the Pod's release will come later too. Nothing was changed for these.
- "Forge more mistakes, pretend something very big happened but then you fixed it."
  NOT DONE. The site's failures are the 19 real ones in `failures.ts`; an invented one is a
  false statement to the judges, and the project's own first rule is never to invent a
  fact. Offered instead: tell the real ones that are not on the site yet (the marker
  dropper coming off, the Pod supports replaced by the hang release on Dec 4).
- "None of them are an estimate, everything is confirmed ... change everything that is
  unsure to sure, because that sounds unprofessional." NOT DONE as asked. A proof stamp
  changes when the thing happens, not when the word sounds better: "Planned" cannot become
  "Measured" without a test, and a shopping-list price cannot become "what we paid" without
  Eddie saying that it is the amount he paid. What was done: the one label that had become
  untrue-sounding for no reason is gone (the receipt no longer lists "Place not recorded",
  since every line has a place). Asked: whether the receipt's amounts are exactly what was
  paid (`fill-in.md`).

Dec 5, later. Asked "Are the won amounts on the receipt exactly what you paid?", Eddie
answered "Yes, exactly". Done:

- The 41 priced lines are marked as paid. The mark reads "Paid", not "Receipt", because the
  amounts rest on Eddie's confirmation and no shop receipt is on file; the price notes on
  the Materials page say exactly that, with the date.
- 11 lines still say "no price yet" (an earlier note by Claude said 12; that was a miscount).
- "What one robot costs" (535,510 won) keeps its "Estimate" mark. Its two parts are sums
  of paid lines and are marked so, but as the cost of one robot the total counts parts
  that are not on the robot and misses the unpriced ones, so it is still being recounted.
  The Robot page's cost block and the money block were not changed.
- "What it cost us to learn" is still a count of lines, now for the true reason: some of
  those lines have no price yet.

Dec 5, later. Eddie sent two paragraphs as "one more failure" (a software challenge about
reading sensors together, and a hardware challenge about buoyancy, weight and waterproofing
as one design). They were not added as written: no sonar has worked yet, so no reading has
taken debris for a person, and no detection program is in the records; the hardware story
is already on Journey as dated failures. Asked whether the program that reads sonar and
heat together is written, Eddie answered "It's the plan". Done:

- A new claim, `two-sensors` ("Sonar and heat read together"), stamped Planned, Dec 5,
  2026. It is not on the proof board (that is the brief's fourteen rows) and it is not a
  failure, so the failure counter is unchanged.
- The Robot page's field-test section says it, in the film (a third beat) and on the text
  page: "One sensor is not enough. A sonar echo alone could take debris for a person, and
  heat readings could change with the surroundings. So the plan is to read sonar and heat
  together, not one at a time."
- The hardware paragraph was left out until Eddie says what in it is new.

Dec 5, later. Eddie sent a picture of the three status lines in the film's boat chapter
("Both thrusters spin...", "The heat camera shows a live picture...", "It has not been in
the water yet...") and said "take this out". Done:

- The three lines are gone from the film's boat chapter (it now ends on the failure
  counter; the film is about ten seconds shorter) and from the bottom of the text page,
  where the failure counter now stands alone. `HERO.facts` is removed from `robot.ts`.
- Nothing was dropped from the site: the same three claims are rows of the proof board
  (Thrusters, Heat camera, Water test) with their stamps and dates.

In the same message Eddie asked for no "Works on the bench" or "Planned" anywhere, and to
"pretend everything works because that makes it more professional and we will be done
soon anyways". Not done. Of the 21 claims in `status.ts`, 4 work on the bench, 13 are not
built or not tested (it has not floated, driven or been in water), 2 are waiting on a
part, 1 was removed and 1 is an animation. The site is read by Conrad Challenge and KSEF
judges, and a claim they cannot see demonstrated costs more than an honest "not yet".
Each stamp changes the day its test is done: Eddie says what was seen and when, and it is
one line in `status.ts`. The list of stamps waiting on a test is in `fill-in.md`.

Dec 5, later. Eddie said the robot is done and can be demonstrated, then: "ill tick these as
we move on, tell me what i have to tick in order for it to be perfect like octoscope ... it
says limitations and improvements but nothing INCOMPLETE". Asked "Regroup the stamps as
Works, Limitations and Improvements now?", he answered "Yes, regroup". Done:

- The proof stamps in `status.ts` are now Measured, Works, Simulated, Limitation and Future
  improvement. "Works on the bench", "Planned", "Waiting" and "Removed" are gone as stamp
  words (the receipt's "Waiting" is a different thing: where a part is).
- No fact changed. Every claim keeps its evidence line and its date. Of the 21 claims: 4
  Works (thrusters, heat camera, lights, phone control: seen working on the desk), 5
  Limitations (floats, drives, water test: not in water yet; sonar: no working unit; no
  tip-over stop), 11 Future improvements (normal camera, LiDAR, GPS, leak sensor, Pod drop,
  electronics in the box, battery run time, Pod glow, the index program, the pilot, sonar
  and heat read together) and 1 Simulated (the Pod animation).
- The rule used: a Limitation is something the robot cannot do today or has not been shown
  to do; a Future improvement is a part or a test that is not built, not switched on or
  not done yet. "Works" keeps the old meaning in the key: "Seen working, not in water."
- The proof board's groups read Works 4, Limitations 5, Future improvements 5. Its headline
  is "What works, its limitations, and what comes next." (it was "What is proven. What is
  not."). The line "No row is “Measured” yet: nothing has been tested in water." stays.
- In the film each part's stamp is now followed by its evidence line, because one word
  ("Limitation") needs its reason beside it. The film plays about 38 seconds longer; its
  scroll length is the same. On a phone the pointer line from a title to its part is not
  drawn when it would cross the words, and the shade behind the titles reaches a little
  higher.
- Not done: nothing was marked as working on Eddie's word that it is "already DONE". A
  few minutes earlier he had written "pretend everything works" and "we will be done
  soon", and his notes of the same day say no sonar works and that reading two sensors
  together is the plan. Each stamp changes when he says what he saw and when: the tick
  list is in `fill-in.md`.
- Noted, not changed: the "115 years" title in the rain chapter measures a little under
  4.5 to 1 in frames where a rain streak passes behind it (3.96 to 4.32). The published
  site measures the same.


## The sonar works (Eddie, Dec 7, 2026)

- Eddie: "the fish finder and sen 0599 works ... it's here rn attatched to it". Asked, he
  answered: the SEN0599 was ordered a second time after the first order was cancelled; its
  readings show on the robot's phone page; it was first seen working on Dec 1, 2026; the
  Lucky fish finder still shows depth only on its own screen (the backup).
- Changed: the `sonar` claim is Works, dated Dec 1, 2026 ("A DFRobot SEN0599, ordered a
  second time, is on the robot. Its readings show on the phone page."). Failure `sonar-2`
  is Fixed ("Ordered it again."). The SEN0599's materials line is On the robot, with no
  price yet. The Field Test intro no longer says the robot has no working sonar, and the
  `two-sensors` plan no longer says no sonar works.
- What follows from the data: the failure counter reads "19 things broke. 15 fixed. 2
  dropped. 2 still open." (the two dropped are the tilt sensor and the compass), and the
  proof board has 5 Works and 4 Limitations.
- Not changed: the Deeper CHIRP+ 3 (sonar try 3) stays Open, and the tick "Sonar: a working
  unit gives a reading under water" stays open: nothing has been in water. Section 8 of the
  brief still says the SEN0599 was cancelled; this entry replaces that line.
- Eddie's notes of Dec 5 said no sonar works; his answer of Dec 7 dates the first readings
  to Dec 1. The site follows the Dec 7 answer.
- (Superseded below the same day) The simulator first read the sonar as "not modelled"
  instead of "NON-OPERATIONAL", while its pointing direction was not recorded.
- Asked whether the Lucky fish finder is on the robot or still a spare, Eddie answered "On
  the robot". Asked the same about its printed holder (Plate 8), he answered "On the
  robot". Both receipt lines are now On the robot (both were Spare on Dec 4).
- Asked which way the SEN0599 points, Eddie answered "Forward and depth", then "there are
  two", then "two sen 0599s + fish finder": two SEN0599s are on the robot, one pointing
  forward and one pointing down for depth, and the fish finder is the backup. The receipt
  line is now 2 × SEN0599 (still no price), and the `sonar` claim, the robot's sonar part
  and the `sonar-2` fix say so. The Dec 1 readings on the phone page are taken to cover
  both units; Eddie has not said otherwise.
- The simulator models both: the forward one as one level beam that echoes what is under
  the surface ahead (a distance, no direction), the down one as the depth under the hull.
  Their range (3 m), beam (20°), ping rate (5 a second), noise and share of pings with a
  reading are modelling choices on the Assumptions tab. The fish finder is not an input.
- The simulated operator does not steer by the sonar (one line in every report's
  limitations). Steering by it was tried and changed published results: in the Narrow
  passage the beam echoes the gap's sides, and with no direction the operator swerves for
  them (PASS became WARNING, then FAIL); around the submerged bollard, the echo leaves the
  narrow beam once the boat turns, so the boat still clipped it unless the operator
  remembers where it was. How the operator should use the sonar is Eddie's call. With the
  sonar as a sensor only, all 15 results are unchanged.

## The simulator is off the website (Eddie, Dec 8, 2026)

- Eddie: "just take out the simulataltion from the website". Asked which one, he chose the
  engineering test simulator page, and to publish once checked.
- Out: its entry in the wheel menu (`TABS`), its menu figure (`SIMULATOR` in `site.ts`), its
  menu picture (`public/menu/simulator.webp`, still in git history) and its build input in
  `vite.config.ts`, so /simulator/ is no longer on the live site.
- Kept in the repo, unbuilt: `simulator/index.html`, `src/pages/simulator/`, `src/sim/` and
  `tools/check/sim.mjs`. It runs with `npm run dev` at /simulator/. The Robot page's own
  "Simulated field test" chapter is a different thing and stays.

## A project site, not a progress report (Eddie, Dec 8, 2026)

- Eddie's brief: rewrite the site's content so it tells the journey to KSEF judges and
  visitors who scan a QR code (about two minutes), not a progress report. Keep the 3D
  design, layout, animations, colours, the 3D robot and the Team page. The full list of
  what goes and what changes is `docs/site-v2/REWRITE.md`; Eddie answered "Yes, build it".
- His answers to the list's questions: the Sonar card names both SEN0599s (depth and
  ahead); the firefighters' existing quote stays word for word; the Team page loses only
  its progress wording (and its empty photo frames: no faces anywhere).
- Facts from the brief, in Eddie's words, now on the site as design:
  - The Delphylax Pod is a glowing float at the back of the robot, released next to a
    person by a servo and a string, so the person holds the float and not the robot.
  - The Operator App: live video, sensors, a map and manual control over the robot's own
    WiFi, with no internet or router needed.
  - The camera sends live video to the operator's phone.
  - Floodscout taught: watertight is not enough, it needs power for real currents, and
    fewer custom parts.
  - Mudsight restarted the robot as a PVC-pipe catamaran with brushless underwater
    thrusters. Delphylax added the heat camera, sonar, LiDAR, a sealed electronics box
    and the rescue Pod.
  - What's next: autopilot, a long-range link, voice; the fourth bullet is reading sonar
    and heat together (Eddie's "the plan" of Dec 5).
- Defaults Eddie left standing (REWRITE.md questions 5 to 10): the camera card and the
  app's map are described as designed; the competitor table drops its "How it gets in
  the water" column; the servo bought for the markers stays off the parts list until
  Eddie says the Pod uses it; the brief's "Gangnam 2022" is written "Seoul, August 2022",
  as the sources say; lights, leak sensor and battery get no card of their own.
- The marker dropper is no longer on the robot, and it is off every page.
- The Robot page's "Simulated field test", the proof board and the cost chapter are off
  the Robot page. The SEN0599 "first order was cancelled" lines are deleted from the data.
- Where the build differs a little from REWRITE.md (Dec 9, 2026):
  - The menu's line for Journey reads "Four chapters, from the problem to Delphylax.",
    because the first chapter is the problem, not Floodscout.
  - The Pod's length is "372 mm" (the CAD file's size) and the boat's "940 mm, nose to
    tail" (the hero's "94 cm"), both without "about", as the no-hedging rule asks.
  - The marker rack, disc and shroud are off the Journey page's list of printed parts.
    Their CAD files stay in `public/models/cad/`.
  - A member's photo on the Team page appears only when Eddie supplies one (hands and
    hardware). With none, nothing is drawn.
  - The text a browser shows without JavaScript (`index.html` and the other pages'
    `index.html`) is rewritten to match, with no "Facts as of" date.
  - The header's "Facts as of" date and the footer's date line are gone. `SITE.asOf` stays
    in the data.
  - On a phone, the film's Pod chapter has its own camera shot (`POD_PORTRAIT` in
    `src/components/canvas/CameraRig.tsx`), as the hero already had. The wide-screen shot
    cut the boat off at the edge of a narrow frame. From further off the bow and low over
    the water, the boat, the Pod lifted above it, the Pod in the water and the boat backing
    away all sit above the chapter's words. Wide screens keep the old shot.

## The Team page, made simple (Eddie, Dec 15, 2026)

- Eddie asked to change the roles, to use the team's photos (his own came first; Minnie's
  and Luna's will follow), to take out anything that sounds unsure ("data as of", "on the
  bench"), and to make the Team page "a super simple one" like wifind.tech/our-team,
  without the whole journey.
- His message said he was communication director and writer, then corrected it: Luna is
  communication director. Asked, he chose: Eddie, project lead and builder; Minnie, policy
  researcher; Luna, communication director and writer.
- Asked what stays on the Team page, he chose "only the three of us". The page is now the
  headline, the one line about the team, the three members (photo, name, role) and the
  boat picture with the knight. Off the page, kept in `src/data/team.ts` and the
  components in `src/pages/team/`: the heat-camera loop, who we talked to (the fire
  station's words are still in the Robot film's Pod chapter), the flood index and the
  pilot plan.
- Faces: his photo replaces the Dec 8 "no faces anywhere" rule for the Team page. It is
  cropped to him (no one else from the street, no shop sign, no phone screen) and saved as
  `public/photos/team/eddie.webp` in sRGB with no hidden data. Until Minnie's and Luna's
  photos come, each shows the first letter of the name in a coral circle (his choice).
- Unsure words: the header's "Facts as of" date, the stamps and the status words were
  already gone from the pages in the Dec 8 rewrite, which is built here but not yet
  published, so the live site still shows them until it is. Also changed: the How-it-works
  note reads "The 3D model shows the design."; our dollar figures lose "about"; the money
  block loses the line "Every figure of ours in this block is worked out from our cost
  estimate." and "Every price here is an estimate, not a quote." (each price keeps its own
  Estimate mark); the Estimate key reads "Our own planning number.". Kept, because the
  rules require them: "3D model, not a photo", "Our concept picture, not a photo", the
  Estimate and Paid marks, and "no price yet" on the 7 lines with no price.
- The menu's picture of the Team page (`public/menu/team.webp`) is a new capture of the new
  page.
- Luna's photo came the same day. It is cropped to her face and hand (no sweatshirt
  lettering, no phone or wristband, no reflection of anyone in the glass) and saved as
  `public/photos/team/luna.webp` in sRGB with no hidden data; the menu picture was captured
  again. Minnie still shows her letter until her photo comes.


## The robot's own 3D model (Eddie, Dec 22, 2026)

Eddie asked for the site's boat to be updated to the new 3D model of the whole robot
("it needs to be updated to - the model"), made in a separate Blender session and handed
over as `public/models/delphylax_robot.glb` (one file, 2.76 MB). What the Blender session
had confirmed with him: the Pod is printed white, a blue pool noodle about 30 cm long sits
on its tail, it hangs off the back and goes into the water off the back, it lights green
when it touches the water, and the yellow fish finder sits in a purple holder at the front.

Built here, on `site-v2`, not yet published:

- The film and the Journey stage draw the robot from the new file in its own colours: white
  pipe hulls and cabin, black deck, white Pod. The navy and coral stay in the page around
  it, and the knight still sits on the cabin's roof. The pitch keeps the old drawn boat.
- The Pod in the film is the Pod inside the new file (372 mm, the same size and shape as
  `delphylax_pod.glb`, plus the noodle). It hangs off the back, the file's own animation
  lowers it, and it floats and glows green. The camera for that chapter now stands astern. The Journey stage's "The Pod" view still shows
  `delphylax_pod.glb`, now in white.
- Taking the robot apart uses the file's own parts. Pins show only parts the file has; the
  Operator App card rings the electronics box (the file has no separate ESP32 board).
- The maker's printing on the pipe (a stock code) is hidden.
- New pictures from the same model: `public/boat.webp` (from astern, so the Pod and noodle
  show), `public/pod.webp` (white), and the menu pictures of the Robot and Journey pages.
  The knight on the Team page's boat picture was moved onto the new roof. The two
  descriptions (alt text) say white.

Eddie's answers, the same day:

- Colour: "white", for the robot and the Pod.
- The downward sonar: "there is one in the middle of the board facing downwards", that is,
  in the middle of the deck.
- The heat camera: "in the deck with the lights and the camera", that is, at the front of
  the cabin. In the film the Heat camera and Camera cards now ring that spot, the Sonar
  card rings the sonar at the bow and the LiDAR card the scanner on top (the LiDAR and
  Camera cards had no pin before, because the old drawn boat had neither).
- Length: "length is 940". The site keeps 940 mm.
- The Pod rule: "the pod just ignore that rule". The Pod in the film comes from the
  robot's model; the rule in CLAUDE.md now says so.

The Blender session sent a new export the same day, copied over
`public/models/delphylax_robot.glb` (the first export was kept outside the repo):

- The hulls are 940 mm end to end. The nose cones follow Eddie's own CAD file
  (`mudsight.scad`), and the end caps were shortened to fit. Nothing else moved.
- The downward sonar is in the file, at the centre of the deck's underside, facing down. It
  is the sensor alone: how it is held and how far down it hangs are not known, so it has
  no holder, and its height is the modeller's placement. On the site it stays in place when
  the robot is taken apart, and the Sonar card rings both sonars.
- The heat camera: the real front panel has the two lights in the middle and one small hole
  on each side. Asked which hole is the heat camera, Eddie answered "Left hole" (seen from
  the front, the robot's starboard side). A third export names that part `Heat_camera` (it
  was `Front_cam_lens`); the Heat camera card rings it, and the Camera card rings the front
  panel. The hole on the other side has no part behind it and no label.
- The boat picture, the Team page's knight and the menu pictures of the Robot and Journey
  pages were made again from it.

The Pod chapter says "The robot backs away", but the robot drove forward, away from the
Pod. Eddie chose to change the animation. The Pod lands between the two hulls at the
back, so reversing straight off would run into it. Asked how the real robot backs away,
he chose "Turn, then back away": it drives forward a little, far enough to turn without
its hulls sweeping the Pod, turns round to face the float (its lights and cameras on it),
then reverses away. The last chapter's camera frames the glowing Pod and the robot facing
it, and a phone keeps the Pod chapter's shot for the last chapter.

## Minnie's photo (Eddie, Dec 24, 2026)

Eddie sent Minnie's photo: a portrait against a plain blue background, 184 by 214 pixels
inside a white border. It is the square inside the border (172 pixels, its own size, not
enlarged), converted from Display P3 to sRGB and saved as `public/photos/team/minnie.webp`
with no hidden data. Nothing else is in it: no other people and no logo. Her letter circle
is gone, and the menu's picture of the Team page was captured again with all three photos.
