DELPHYLAX WEBSITE V2 - SESSION 1 OF 2: PLAN AND STYLE FRAMES
Do not build the real pages in this session.

You are in the delphylax-3d repo (Vite + React 19 + TypeScript + Tailwind 4 + react-three-fiber, deployed to GitHub Pages under /delphylax-3d/). Before planning, read README.md, delphylax-overview.md, src/data/research.ts, src/data/team.ts, src/App.tsx, src/team/TeamPage.tsx and every section component.

FIRST ACTION: save this whole message, word for word, as docs/site-v2/BRIEF.md. A fresh session will build from that file, so nothing important may live only in this chat.

1. GOAL
Rebuild the site so a stranger understands in a few minutes what Delphylax is, what is truly proven, what failed along the way, and how we fixed it. The current site reads like a generic dark sci-fi dashboard and hides the most interesting thing about this project: almost every part of the robot is a second try.

2. WHO READS IT
- A Conrad Challenge judge at a laptop with about 4 minutes. Knows nothing about us. Scores innovation, storytelling, practicality, marketing and finances. Has seen many polished student sites and trusts proof more than polish.
- A KSEF judge standing at our booth on Jan 2-3, 2027, who scans a QR code and gives a phone 60 seconds.
- A firefighter or teacher deciding whether to support us. Wants to know if it is real and what it costs.
Write and design for these three readers. Do not write for engineers.

3. BACKBONE
"Second try works." Every part of this robot failed at least once before it worked, and the site shows that openly. One rule follows from it and applies on every page: every claim carries a visible proof stamp with a date. The stamps are: MEASURED (we have a number from a test), WORKS ON THE BENCH (seen working, not in water), SIMULATED, PLANNED, WAITING (part not here or not working yet), REMOVED. All stamps come from one data file, so changing a status is a one-line edit.

4. SCOPE (locked)
Exactly four tabs: Robot, Journey, Materials, Team.
Do not touch /pitch/ or public/cost-notes.html (Materials may link to cost-notes). No other new pages, no blog, no backend, no Korean version in this round, but keep all text in data files so a Korean field can be added later.

ROBOT page. Shorter and calmer. At most 6 screens at 1440x900. Hero with one sentence, the real boat render and 3 facts. The problem, short. How it works, part by part. The Pod. A proof board: one row per feature (floats, drives, thrusters, heat camera, normal camera, LiDAR, sonar, GPS, leak sensor, tilt cut-off, Pod drop, lights, phone control, water test) with its stamp, date, one line of evidence, and a link to its failure story if it has one. Cost in one line with a link to Materials.

JOURNEY page. All the models and all the failures.
- Every version from the first Floodscout to today, oldest first, with what it was and what ended it.
- Every failure as a card with four lines: What we tried. What happened. The fix. The rule we follow now. Each card has a stamp (FIXED, REPLACED, DROPPED, OPEN) and a cause tag (wiring, wrong part, fit, software, shipping, idea).
- A header counter computed from the data: "N things broke. N fixed. N still open."
- One build dial: a single slider from Oct 19, 2026 to today. Dragging it shows which version was alive on that date and which failures had happened by then. It is the only interactive element on the page. Below it the same content is laid out as a plain top-to-bottom timeline, so a reader who never touches the dial still sees everything.
- Version pictures come only from real photos or real CAD files that Eddie supplies. If a version has no picture, show its name, dates and text with a tidy "photo coming" slot. Never draw or model a version from a description.

MATERIALS page. Styled as one long receipt.
- Every part: what it is, what it does on the robot in plain words, quantity, price, and a status: ON THE ROBOT, SPARE, DEAD, RETURNED, CANCELLED, WAITING.
- Each price is marked "estimate" or "receipt". Never present an estimate as a real price.
- Two totals: what one robot costs to build (parts on the robot only), and what it cost us to learn (dead, wrong and replaced parts). Show the second total only if Eddie supplies real prices; otherwise show the count of parts.
- The printed parts (plates and the reprint) as their own block.
- Status filter chips are the only interaction.
- Start from PARTS and PRINTING in src/data/research.ts, then apply the facts in section 8.

TEAM page. Make it worth reading.
- For each member: role, what they own, links to where their work shows up on the site, and "my second try" (one thing that went wrong in their part and what they changed).
- A hands-only work photo slot for each member. No faces, no invented avatars, no illustrations of people.
- How we work, shown through one real loop from this project instead of a generic five-step diagram.
- Who we talked to and what we changed because of it (the fire station visit is why the robot carries a float).
- Luna's Flood Vulnerability Index and Minnie's policy and pilot work each get a short block of their own.
- Move the version timeline off this page; it now lives on Journey.

5. LESS INTERACTIVE (decided)
Rule: an interaction stays only if it teaches something a still image cannot, and everything is readable without touching anything.
Remove: the HUD overlay with simulated readouts, the Sandbox sonar game, the hull lab sliders, mouse parallax, the long scroll-driven camera path, and smooth-scroll hijacking (use native scrolling).
Keep, on the Robot page only, at most three: drag to rotate the boat, one exploded-view toggle, one replay button for the Pod drop.
Any animation that still shows a simulated result is labelled SIMULATION on screen.

6. STYLE: THREE FRAMES BEFORE ANYTHING ELSE
The current navy-and-coral glass look is the thing to get away from. Make three still frames as plain static HTML in docs/site-v2/frames/, each showing the Robot hero, one Journey failure card and a slice of the Materials receipt, at 1440x900 and 390x844. Screenshot them.
- Frame A, labelled REJECT: the safest, most expected "AI-made dark dashboard" version, done well. It exists so we can see what to avoid.
- Frame B, lab logbook: paper and grid, tape, stamped status marks, red-pen corrections, the boat sitting on a blueprint.
- Frame C, rescue equipment label: high-visibility orange, white and black, huge numerals, the feel of safety labels and nautical charts.
You may swap C for a direction of your own if you can say in two lines why it suits the backbone better. I will pick one frame, and that frame becomes the reference the build must match.

7. PRIORITIES WHEN GOALS CONFLICT
1) Truth: nothing claims more than the facts. 2) Readable in 4 minutes. 3) A look nobody mistakes for a template. 4) Load speed. 5) Interactivity.

8. FACTS (as of Nov 30, 2026)
These come from our build records. Use only these and the repo's own data files. Where the site disagrees with this list, this list wins, and you tell me. Never invent a fact, a number, a quote or a shape.

Versions, oldest first:
- Floodscout V1 (Oct 2026): blocky catamaran concept. Confirm with Eddie whether it was printed.
- Floodscout V2: fully 3D-printed single hull with 4 wheel-legs, to drive on land and paddle in water.
- Floodscout V4 (around Oct 19): printed hull with wheel-legs and small motors, one coat of epoxy. The motors did not fit and the print had to be carved with a soldering iron.
- Floodscout V7 (Oct 20-25): two built-in propeller tunnels with small motors, works with no internet. Leak test passed Oct 25. Phone app and live camera worked. The lid screws would not go in, so the lid was taped.
- Floodscout rebuild (Oct 28): breadboards replaced by a screw-terminal ESP32 board and lever connectors.
- Folding scout (Oct 29-30): idea only, dropped.
- Floodscout Kit (Oct 29 - Nov 1): a home flood guardian for semi-basement homes with a door sensor box. Dropped for the street-flood boat.
- Mudsight (Nov 2): street-flood rescue boat on PVC pipe hulls, then brushless thrusters added.
- Delphylax (renamed Nov 4, build started Nov 5): the current robot.
- Why Floodscout ended: its small body and toy motors were too weak for real flood water.
- We have no notes for V3, V5 and V6. Show nothing for them unless Eddie supplies it.

Failures on Delphylax:
- Printed saddles and thruster mounts arrived with support pillars stuck in the slots. Reprinted with supports off.
- Cable gland holes drilled at 12 mm were too tight. Widened to 14 mm.
- Zip ties did not hold the fish finder in its holder. Glued.
- Two side cable glands hit the cabin shell. The shell was notched.
- ESP32 number 1 overheated and died on Nov 22 right after a heat camera was wired with the battery and USB both connected.
- ESP32 number 2 was damaged on Nov 27 when a ground wire was pushed into the 12 V connector with the battery plugged in. The same mistake killed the tilt sensor. Rule since then: battery out before touching any wire.
- The tilt sensor was removed for good on Nov 28. There is now no tip-over safety stop. The site still claims one; remove that claim everywhere.
- First thruster test stopped instantly. A stray newline from the serial monitor counted as the stop key. Fixed in settings and code.
- Motors spun but propellers did not. Fixed with the lock nuts.
- The whole thruster body spins with the propeller, so it cannot be clamped around the body. Held by its base with metal brackets instead.
- The heat camera kept "disappearing" for days. Cause found Nov 29: its wires sat loosely in socket holes on the controller board and lost contact when moved. Fixed with direct wiring, code that retries, and moving the wires to screw terminals.
- Sonar, three tries so far: a Lucky fish finder that only shows depth on its own screen (kept as backup); a DFRobot SEN0599 cancelled because shipping was too slow; a Deeper CHIRP+ 3 that arrived Nov 29 and would not charge. Confirm the outcome with Eddie.
- The compass arrived without its pins attached and we do not solder, so it is not on the robot.
- The speaker still makes a whine with the battery connected. Open.
- Fish finder model: our notes say FL168-W, the site says FF718LiC-W. Ask Eddie which is right.

State of the robot on Nov 30:
- Works on the bench: both thrusters spin from a phone page over WiFi; heat camera shows a live picture on the phone; two searchlights and red and green light strips; wireless code updates.
- Done mechanically: hulls, deck, electronics box with cable glands, thruster brackets, Pod glued and sealed.
- Not yet: Pod release servo, LiDAR (arrived, not tested), normal camera (not started), sonar (no working unit), putting the electronics into the box, any water test. Nothing is measured in water.
- Leak sensor: wired, and its motor cut-off worked on an earlier program on Nov 21. It is not in the current program. Stamp it PLANNED until it is retested.
- GPS and microphone: worked on Nov 21-22, disconnected now.
- Control today is a phone web page. Autonomy is PLANNED.
- Ask Eddie: are the glow markers still part of the robot, or did the Pod replace them?

9. RULES (start of the corrections list)
- First names only: Eddie, Minnie, Luna. No last names, school, ages, emails or faces. Photos show hands and hardware only.
- The Pod on screen is the real CAD file public/models/delphylax_pod.glb. Never a made-up shape.
- The funding pitch stays off the site's pages and navigation.
- No quote from a firefighter or researcher without exact words and permission. Keep the existing interview wording until Eddie says otherwise.
- Do not add dependencies without saying why. Do not use copyrighted images, logos or music.
- Work on a branch named site-v2. Never push to main, never force-push, never deploy, never delete anything in public/models or public/photos. Ask before any action that cannot be undone.
- Create a "Corrections" section in CLAUDE.md with these rules. Every time I correct you about the project, add one line there, written as the rule to follow.

10. NUMBERS TO HIT (for the build session)
- Robot page at most 6 screens at 1440x900 and at most 3 interactive elements.
- Journey, Materials and Team load no three.js at all, and each ships at most 150 KB of JavaScript gzipped.
- Body text at least 16 px. Text contrast at least 4.5 to 1. Tap targets at least 44 px. No sideways scrolling at 390 px wide.
- No animation runs longer than 6 seconds without the reader asking for it, and all motion stops under prefers-reduced-motion.
- Each failure card body at most 60 words. Each version card at most 50 words.
- npm run build and npm run lint finish clean.

11. HOW THE BUILD SESSION MUST CHECK ITSELF
- After every round, take full-page screenshots of all four pages at 1440x900 and 390x844 and save them in docs/site-v2/shots/round-N/.
- Design critic: a fresh subagent that sees only the screenshots, never the code, and returns numbered fixes with sizes and positions.
- Judge test: a fresh subagent that sees only the screenshots and must answer five questions: What is this? What is proven and what is only planned? What does it cost? Who made it? Name two things that failed and how they were fixed. Any wrong or missing answer is a bug in the site.
- Fact check: a fresh subagent compares every claim and number on the pages against section 8 and the data files and lists anything that does not match.
- Old against new: show a fresh subagent the current live page and the new page side by side without saying which is which, and ask which is weaker and why. The new one must win on every page.
- The builder never grades its own work.
- Finished when: all four checks pass, the numbers in section 10 are met, there have been at least 3 rounds, and the design critic reports only minor issues.

12. WHAT TO DELIVER IN THIS SESSION, THEN STOP
a) docs/site-v2/BRIEF.md (this message).
b) docs/site-v2/PLAN.md: the sitemap; each page's sections in order with the real headline for each; the list of interactions removed and kept; the data files you will create (versions, failures, status, materials, team) with their fields; which existing components are kept, changed or deleted; how the work will be split so each subagent edits only its own page folder and shared files are marked do-not-edit.
c) The three style frames with screenshots.
d) docs/site-v2/facts-conflicts.md: every place where the current site disagrees with section 8.
e) docs/site-v2/fill-in.md: one list for Eddie (prices and receipts, photos wanted with exact file names and folders, the open questions above), one for Minnie, one for Luna. Ask everything in one go.
f) Up to 5 ideas I did not ask for, two lines each with a rough size. I will pick at most 2. Build none of them unless I say so.
g) A short list of everything you assumed without asking.
Then stop and wait. When I answer, write my answers and my chosen frame into docs/site-v2/DECISIONS.md, commit on the site-v2 branch, and stop again. The build happens in a new session.
