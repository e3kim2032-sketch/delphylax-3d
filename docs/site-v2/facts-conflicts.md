# Where the current site disagrees with the facts

Checked on Nov 29–30, 2026 against section 8 of `BRIEF.md` ("Facts as of Nov 30, 2026").
Section 8 wins everywhere. "Where" gives the file and line on the `main` branch at
commit `ec71f83`. Most text lives in `src/data/research.ts`, so one line there can show
in several places on the page.

Nothing here has been changed yet. The build session fixes these by rebuilding the pages
from the new data files.

## A. Claims that are now false (highest priority)

| # | The site says | Where | The facts say |
|---|---|---|---|
| A1 | The ESP32 "cuts the motors if the boat tips or leaks". | `research.ts:148` (Engineering intro, FAQ "Does it drive itself?"), `:225` (ESP32 part), `:642` (FAQ "too fast"), `index.html:66` (no-JavaScript summary), `team.ts:16` (Eddie's third bullet), `delphylax-overview.md` | The tilt sensor was removed for good on Nov 28. **There is no tip-over stop.** The leak cut-off worked on an earlier program on Nov 21 and is not in the current program: PLANNED until retested. |
| A2 | "MPU6050 tilt sensor" is listed as a sensor on the robot. | `research.ts:282` (Sensors part), `:390` (parts list, 3,000 won) | Killed on Nov 27 by the same wiring mistake as ESP32 number 2, removed Nov 28. Status on the receipt: DEAD. |
| A3 | "Sonar finds objects under the water" is stated as something the robot does. | `research.ts:20` (hero sentence), `:140` (used in Field Test, FAQ), `:281`, `:488` (comparison table), `Crisis.tsx:253`, `index.html:11` (page description), `:63` | There is no working sonar unit. Three tries so far, none on the robot working. Stamp: WAITING. |
| A4 | The sonar is a "DFRobot SEN0599 … on a bow float" that "sends its distance readings straight to the ESP32". | `research.ts:135`, `:143`, `:282`, `:283`, `README.md:5` | The SEN0599 order was cancelled because shipping was too slow. It never arrived. (I added this wording on Nov 19 from the pitch; it is wrong now.) |
| A5 | The fish finder is the "LUCKY FF718LiC-W", priced 100,000 won as the robot's sonar. | `research.ts:136`, `:283`, `:362` | The Lucky fish finder only shows depth on its own screen and is kept as a backup. The build notes say the model is **FL168-W**. Open question for Eddie. |
| A6 | A "GY-271 compass" is on the robot. | `research.ts:282`, `:389` | It arrived without its pins attached and the team does not solder. It is not on the robot. |
| A7 | "A rescuer steers Delphylax by remote control from the bank." | `research.ts:148`, `:227`, `:335`, `index.html:62` | Control today is a phone web page over WiFi, seen working on the bench only. "From the bank" has never been tried. |
| A8 | Thrusters sit "on 3D-printed mounts with stainless hose clamps". The 3D model draws hose clamps around each thruster body. | `research.ts:266`, `:386`, `DelphylaxModel.tsx:323` | The whole thruster body spins with the propeller, so it cannot be clamped around the body. Each thruster is held by its base with metal brackets. |
| A9 | "What has been tested so far? On the bench: the ESP32 control board." The specs table says the brain is "Bought and tested". | `research.ts:654`, `:160` | Out of date in both directions. Two ESP32 boards have died (Nov 22 and Nov 27). On the bench now: both thrusters from a phone page, the heat camera's live picture, two searchlights, red and green light strips, wireless code updates. |
| A10 | "A 360-degree LiDAR scanner on top maps obstacles above the water." | `research.ts:142`, `:281`, `:646`, `index.html:64` | The LiDAR has arrived and has not been tested. Stamp: WAITING. |
| A11 | The heat sensor "spots people at the surface". | `research.ts:20`, `:140`, `:281`, `:314` | What is proven: the heat camera shows a live picture on the phone, on the bench. Spotting a person in water is PLANNED. |
| A12 | The Pod "glows when it touches water". | `research.ts:297`, `:315`, `:329` | The facts say the Pod is "glued and sealed" and its release servo is not done. They do not say the glow works. Shown as PLANNED until Eddie says otherwise. |
| A13 | The electronics sit inside the sealed box (3D model and "Keeps the electronics dry"). | `research.ts:217`, 3D model | The box and its cable glands are done. Putting the electronics into the box is not done yet. |
| A14 | The bow bezel "holds camera, heat sensor and lights"; the model shows a camera. | `research.ts:403`, `DelphylaxModel.tsx:483` | The normal camera is not started. (Floodscout V7 had a live camera; Delphylax does not yet.) |

## B. Things the site presents as settled that are open questions

| # | The site says | Where | The facts say |
|---|---|---|---|
| B1 | A "Marker dropper" drops glowing markers, and "drops a glowing marker" is in the hero sentence, the rescue steps, the FAQ and the comparison table. | `research.ts:20`, `:272–275`, `:314`, `:381–382`, `:401–402`, `:489`, `:548`, `:646`, `index.html:65` | Unknown whether glow markers are still part of the robot or the Pod replaced them. Open question for Eddie. Until answered, v2 shows no marker claims. |
| B2 | GPS is "planned" ("NEO-M8N GPS is also planned", "GPS tag planned"). | `research.ts:275`, `:283`, `:489`, `:662` | GPS (and a microphone) worked on Nov 21–22 and are disconnected now. v2 stamps GPS PLANNED with that evidence line (same logic as the leak sensor). The microphone is not on the site at all. |
| B3 | Battery: "3S 18650 pack". | `research.ts:365`; elsewhere "3-cell lithium pack" | Section 8 does not say. Eddie's Nov 13 photo looked like a LiPo pack. Question for Eddie. |
| B4 | Grab lines (orange rope loops on both hulls) are a part of the robot. | `research.ts:286–294`, 3D model | Section 8 does not mention them in "done mechanically". Question for Eddie. |
| B5 | A speaker and amplifier ("Sound + light", PAM8610) are in the parts list with no status. | `research.ts:379` | The speaker still whines with the battery connected. OPEN failure. |
| B6 | The heat camera is an "AMG8833 8×8". | `research.ts:138`, `:363` | Section 8 only says "heat camera". Kept as is; confirm the model with Eddie since ESP32 number 1 died while one was being wired. |

## C. The version history

| # | The site says | Where | The facts say |
|---|---|---|---|
| C1 | The timeline starts at "Floodscout V4 → V7 (Oct 19)". | `research.ts:346`, Team page | Earlier versions exist: Floodscout V1 (blocky catamaran concept, Oct 2026; printed or not is unknown) and V2 (fully printed single hull with 4 wheel-legs). V3, V5 and V6 have no notes and are not shown. |
| C2 | "Floodscout began as a small 3D-printed robot with wheel-legs." | `research.ts:350` | It began as V1, a blocky catamaran concept. The wheel-legs came with V2. |
| C3 | V4 is one line: "3D-printed hull with wheel-legs, small DC motors and propellers". | `research.ts:346` | V4 (around Oct 19) also had one coat of epoxy; the motors did not fit and the print was carved with a soldering iron. That failure is missing. |
| C4 | V7: "Water jets replaced by two built-in propeller tunnels" (Oct 20–24) and "Leak test passed; phone app and live camera working" (Oct 25). | `research.ts:344–345` | Agrees, with two additions: the dates are Oct 20–25, and the lid screws would not go in, so the lid was taped. "Water jets" is only in the repo's own notes, not in section 8; kept, flagged for Eddie. |
| C5 | No entry for the folding scout. | — | Folding scout (Oct 29–30): idea only, dropped. |
| C6 | "Mudsight: an 80 cm PVC-pipe catamaran that … drops glowing markers" and "Mudsight, Level 1 … budget raised to about 500,000 won". | `research.ts:340–341` | Section 8: "street-flood rescue boat on PVC pipe hulls, then brushless thrusters added". The 80 cm, the markers and the budget figure come only from the repo. Kept as repo data, without the marker claim. |
| C7 | The timeline has no failures on Delphylax at all. | — | Fourteen are listed in section 8. They become the Journey page. |

## D. Money

| # | The site says | Where | The facts say |
|---|---|---|---|
| D1 | One robot costs 535,510 won (about $380), "about 1/26 of EMILY". Revenue prices ($760, $75, $190) are worked out from it. | `research.ts:416–428`, `:534–556`, hero counters, Business, Comparison, FAQ, `cost-notes.html` | The total counts parts that are not on the robot: the tilt sensor (dead), the compass (not fitted), the fish finder as the only sonar (backup), the thruster hose clamps (not used), and possibly the GPS, markers, servo and rack. It does not count the Deeper CHIRP+ 3, the cancelled SEN0599, the metal brackets, or the two dead ESP32 boards. The "one robot" total has to be recounted from statuses. Until Eddie supplies statuses and prices, v2 shows 535,510 won as "the Nov 13 planning estimate, being recounted". |
| D2 | Every price is one kind of number. | parts list | Each price must be marked "estimate" or "receipt". Only the reprint (16,610 won, print shop checkout total, including 3,700 won shipping) is close to a receipt today. |
| D3 | `cost-notes.html` says the parts "already owned (ESP32, camera, speaker, microphone) are not counted". | `public/cost-notes.html:36` | Still true, but it means the two dead ESP32 boards have no price on file. `cost-notes.html` is not to be edited; Materials links to it and says it is the Nov 13 estimate. |

## E. Things section 5 of the brief removes (not fact errors, listed so nothing is missed)

- The HUD: depth gauge, the "DLX-0 · LOCK" sensor monitor with simulated sonar and thermal readouts, the lock reticle.
- The Field Test sonar game and its simulated "range" and "confidence" numbers.
- The Hull lab sliders.
- The comparison table's 1-to-5 scores for Delphylax (`research.ts:491`: 4 out of 5 for muddy-water search, 5 for marking). These were never measured.
- "How a rescue would work": it animates a sonar sweep, a heat detection, a marker drop and a Pod drop, none of which exists yet.

## F. Outside this round, but you should know

`/pitch/` is not to be touched, and it now disagrees with the facts in the same ways:
slide 5 names the SEN0599 as the working sonar, a tested LiDAR, and "compass, tilt and
leak sensors stop the motors if the boat tips or water gets in"; slide 6 says the Pod
glows; slide 11 uses 535,510 won. The README's first paragraph repeats A3, A4 and B1.
`delphylax-overview.md` (Nov 13) repeats A1, A3, A6 and B1; it is now a historical
document, and section 8 replaces it as the source of truth.
