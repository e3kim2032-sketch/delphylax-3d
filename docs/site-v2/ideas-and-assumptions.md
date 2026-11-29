# Ideas you did not ask for, and what I assumed

## Ideas (pick at most two; none is built unless you say so)

1. **Stamp history.** Each proof-board row keeps its earlier stamps ("WAITING Nov 22 → WORKS ON THE BENCH Nov 29"), so the board itself shows the second tries.
   Size: small. One extra field in `status.ts` and one line under each row.

2. **Booth sheet.** A print layout of the proof board, the "N broke, N fixed, N open" counter and a QR code to the Robot page, so the KSEF table has one A4 sheet that always matches the site.
   Size: small. A print stylesheet and one QR image; no new page.

3. **Money block on Materials.** One short block, stamped ESTIMATE, on what a fire station might pay and why. Conrad judges score finances, and v2 otherwise has only the build cost.
   Size: small, but it needs Minnie's numbers (the old ones were my guesses).

4. **Rescue storyboard, as stills.** Six still pictures of how a rescue would go, each stamped PLANNED or SIMULATION, in place of the removed animation. It answers "what is it for?" without pretending anything works.
   Size: medium. About a day, mostly redrawing the old animation's frames without the sonar and marker claims.

5. **"What changed" line.** A dated list built from the data files ("Nov 29: heat camera fixed", "Nov 28: tilt sensor removed"), newest first, at the foot of Journey. A returning judge sees progress in five seconds.
   Size: small. Computed from dates already in `failures.ts` and `status.ts`.

## What I assumed without asking

1. **The brief was saved by copying it from the session record**, not retyped, so it is word for word (2,641 words).
2. **Nothing is committed yet.** You said to commit after your answers, so this session's files are new, uncommitted files on the `site-v2` branch. `main` is untouched.
3. **I kept Frame C as you described it** and did not swap in a direction of my own.
4. **The words in the frames are mine, built only from your facts:** the hero sentence, the three hero facts, the failure card's title ("One wire in the wrong place") and the plain-words lines on the receipt. The numbers on the receipt slice are the repo's estimates; its two small totals are sums of the lines shown.
5. **"The real boat render" means `public/boat.webp`**, the picture of the current 3D model, captioned "3D model, not a photo". The model was drawn from the design, so v2 only removes details the facts contradict and adds no new shapes (no brackets, no light strips) unless you supply CAD or photos.
6. **Built but untested things have no stamp of their own.** "Hulls and deck are built" appears as the evidence line under a PLANNED row (Floats), because none of your six stamps means "built".
7. **GPS is stamped PLANNED**, with "worked on the bench Nov 21–22, disconnected now" as its evidence, following your rule for the leak sensor.
8. **The three sonar tries are three failure cards**, and the counter's "fixed" means FIXED plus REPLACED. Both change the header numbers; both are questions in `fill-in.md`.
9. **The Robot page loses Field Test, Comparison, Business, the FAQ and the rescue animation**, because your section list does not include them. Minnie's policy and pilot text and Luna's FVI text move to Team. The revenue estimates and SDG block have no home in v2 (idea 3 would bring a short money block back).
10. **Read mode goes away.** Every page reads fully with no 3D, and the Robot page loads 3D only when its viewer is reached.
11. **The researcher at the Incheon Research Institute is not named** on any v2 page, under your first-names-only rule. The pitch still names her and is not touched.
12. **The old total stays visible but labelled.** Until statuses and prices come back, v2 shows 535,510 won as "the Nov 13 planning estimate, being recounted".
13. **The pitch is protected by freezing the files it imports** (including `src/index.css`), so v2 gets its own stylesheet and folders rather than editing shared ones.
14. **Removing `gsap` and `lenis` is allowed.** Your rule is about adding dependencies. Nothing is added; the chosen frame's fonts would be self-hosted font files, not a package.
15. **"Lint finishes clean" means zero warnings as well as zero errors.** Today there are 67 warnings, mostly in files the pitch needs, so those files would get a lint override instead of edits.
16. **"As of Nov 30, 2026"** is printed as your brief states it, although this session ran on Nov 29–30.
17. **`CLAUDE.md` did not exist**, so I created it with only the Corrections section and a pointer to these documents.
