# Decisions for site v2

Eddie's answers, written down as given. The build session reads this after `BRIEF.md`.
Where this file and `PLAN.md` disagree, this file wins.

Last updated: Nov 30, 2026 (counter wording and the EMILY price mark corrected by Eddie).

---

## The chosen style frame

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
