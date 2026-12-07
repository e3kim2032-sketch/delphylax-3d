# Fill-in list for site v2

Everything the build needs from the three of you, asked once. Write answers under each
question, or just tell me and I will write them into `DECISIONS.md`. "Don't know" and
"leave it out" are fine answers: anything unanswered is left off the site, never guessed.

---

## For Eddie

### 1. Pick one

- [ ] **Style frame:** A (reject), **B (lab logbook)** or **C (rescue equipment label)**. Open the HTML files in `docs/site-v2/frames/` or the screenshots in `frames/shots/`.
- [ ] **Ideas:** at most two from `ideas-and-assumptions.md`, or none.

### 2. Open questions from the brief

1. **Floodscout V1:** was it printed, or only drawn?
2. **V3, V5, V6:** anything to show, or leave them out? (Default: left out.)
3. **Sonar try 3:** what happened to the Deeper CHIRP+ 3 that would not charge? Returned, replaced, fixed, still waiting?
4. **Fish finder model:** FL168-W (build notes) or FF718LiC-W (current site)?
5. **Glow markers:** still part of the robot, or did the Pod replace them? If replaced, do the marker rack, disc, servo, markers and sinkers move to SPARE on the receipt?

### 3. More questions the plan turned up

6. **ESP32 boards:** numbers 1 and 2 died. What is the robot running on now (a third board)? Same model?
7. **Pod glow:** the site says the Pod "glows when it touches water". Is the light in the Pod yet, and has it been seen working? (Default: PLANNED.)
8. **Pod:** what is it made of, and how is it sealed? Is the Pod release still a servo, and is it the same SG90 that was for the markers?
9. **Thruster mounts:** are the reprinted 3D-printed thruster mounts still used with the metal brackets, or did the brackets replace them? Are the thruster hose clamps unused now?
10. **Compass:** on the receipt, is it SPARE (we have it, it is not fitted) or WAITING?
11. **GPS and microphone:** disconnected for good, or going back on? What is the microphone for?
12. **Speaker:** what is it for (a siren, a voice)? Is the whine a wiring problem as far as you know?
13. **Battery:** an 18650 pack (parts list) or a LiPo pack (your Nov 13 photo)?
14. **Heat camera:** is it the AMG8833? The same one from Nov 22, or a second one?
15. **LiDAR:** is it the RPLIDAR C1?
16. **Grab lines:** are the orange rope loops on the hulls yet?
17. **Electronics box:** the plan says "box done, electronics not inside yet". Correct?
18. **Red and green light strips:** where on the boat are they (port and starboard)?
19. **Whole-boat CAD:** do you have a CAD file of the whole boat, like the Pod's? If yes, the site can show the real thing. If not, v2 keeps the current 3D model with the wrong details removed and the caption "3D model, not a photo".
20. **V7 "water jets":** the old timeline says V7 replaced water jets with propeller tunnels. Keep that line?
21. **Mudsight:** the old timeline says "80 cm" and "budget raised to about 500,000 won". Keep both?
22. **Interview words:** the Pod section and the pitch show this in quote marks: "A person who is drowning panics and pushes down with far more strength than normal. Your robot needs a float." Are those the firefighter's exact words, and do we have permission to show them? If not, v2 says it in our own words with no quote marks. When was the fire station visit?
23. **Reprint price:** is 16,610 won (including 3,700 won shipping) a real receipt? May it be marked "receipt"?

### 4. Failures: dates, stamps and rules

For each failure in `PLAN.md` section 5, I need what the notes do not say. A date can be
"about Nov 10". A rule is one short sentence you actually follow now; leave it blank if
there is none.

| Failure | Date? | Is my stamp right? | The rule you follow now |
|---|---|---|---|
| V4 motors did not fit, carved with a soldering iron | about Oct 19? | FIXED | |
| V7 lid screws would not go in, lid taped | | FIXED | |
| Saddles and thruster mounts printed with supports in the slots | | FIXED | |
| Cable gland holes 12 mm → 14 mm | | FIXED | |
| Zip ties did not hold the fish finder, glued | | FIXED | |
| Side cable glands hit the cabin shell, shell notched | | FIXED | |
| ESP32 number 1 overheated (battery and USB both connected) | Nov 22 | REPLACED | |
| ESP32 number 2, ground wire into the 12 V connector | Nov 27 | REPLACED? | Battery out before touching any wire. |
| Tilt sensor killed, removed for good | Nov 27–28 | DROPPED | |
| First thruster test stopped: stray newline | | FIXED | |
| Motors spun, propellers did not: lock nuts | | FIXED | |
| Thruster body spins, cannot be clamped: metal brackets | | REPLACED | |
| Heat camera kept "disappearing" | found Nov 29 | FIXED | |
| Lucky fish finder only shows depth on its own screen | | REPLACED | |
| DFRobot SEN0599 cancelled, shipping too slow | | DROPPED | |
| Deeper CHIRP+ 3 would not charge | Nov 29 | OPEN | |
| Compass arrived without pins | | DROPPED? | |
| Speaker whine | | OPEN | |

Also: should the three sonar tries be **three cards** (my plan) or **one card**? It
changes the "N things broke" number by two.

### 5. Prices and receipts

The receipt starts from the 32 parts and 9 print plates already in the repo (all
estimates). For the two totals I need:

- **Receipts or real prices** for anything you have them for. A photo of a receipt or an order screen is enough; I only copy the number.
- **Prices for parts that are not in the list at all:** the ESP32 boards (3?), LiDAR, Deeper CHIRP+ 3, DFRobot SEN0599 (was anything charged or refunded?), metal thruster brackets, red and green light strips, the Pod (print and materials), lock nuts, glue, the microphone and the speaker.
- **A status for every part:** ON THE ROBOT, SPARE, DEAD, RETURNED, CANCELLED or WAITING. I have proposed the obvious ones in `PLAN.md`; a quick yes or a list of changes is enough.

Without real prices for the dead and replaced parts, "What it cost us to learn" shows a
count of parts, not money.

### 6. Photos and CAD files

Hands and hardware only: no faces, no name tags, no school logos, location data removed.
JPG, PNG or WebP (export iPhone HEIC as JPG). Any size; I resize copies and keep your
originals. Use these exact names and folders. Anything missing becomes a "photo coming"
slot, and nothing is ever drawn to fill a gap.

**Versions** → `public/photos/versions/`

| File name | What |
|---|---|
| `floodscout-v1.jpg` | Floodscout V1 (photo or a screenshot of the CAD) |
| `floodscout-v2.jpg` | Floodscout V2 |
| `floodscout-v4.jpg` | Floodscout V4 (the carved print, if you have it) |
| `floodscout-v7.jpg` | Floodscout V7 (the taped lid, if you have it) |
| `floodscout-rebuild.jpg` | The screw-terminal rebuild |
| `folding-scout.jpg` | A sketch, if one exists |
| `floodscout-kit.jpg` | The door sensor box |
| `mudsight.jpg` | Mudsight |
| `delphylax.jpg` | Delphylax as it is today |

CAD files, if you would rather show a turning model for a version: `public/models/versions/<same name>.glb`.

**Failures** → `public/photos/failures/` (optional, but these make the Journey page)

`saddle-supports.jpg`, `gland-holes.jpg`, `glands-shell.jpg`, `esp32-1.jpg`,
`esp32-2.jpg`, `thruster-brackets.jpg`, `heat-camera-wiring.jpg`, `sonar-three.jpg` (the
three sonar units together), `compass.jpg`.

**Team, hands only** → `public/photos/team/`

`eddie-hands.jpg`, `minnie-hands.jpg`, `luna-hands.jpg`

**Proof** → `public/photos/proof/` (optional; each one upgrades a line on the proof board)

`thrusters-phone.jpg` (the phone page with the thrusters), `heat-camera-phone.jpg` (the
live picture), `lights.jpg`, `pod.jpg` (the real Pod, glued and sealed).

### 7. Your Team page block

- **What you own** (two or three things, in your words).
- **My second try:** one thing that went wrong in your part and what you changed. (You have plenty; pick the one you would tell a judge.)

---

## For Minnie

1. **What you own** on this project, in two or three lines.
2. **My second try:** one thing that went wrong in your part (a message that did not land, a plan that changed, a source that turned out wrong) and what you changed.
3. **Policy block:** the site says fire headquarters buy rescue equipment through the Public Procurement Service's online shopping mall or by competitive bidding (source: Kyunghyang Shinmun, 7 Oct 2026). Is that still what you would say? Anything to add that has a source?
4. **Pilot block:** the four steps (lend one robot to one station for a monsoon season; train the crew; log every launch; review together). Still right? Has any station been asked? (The site says "No station has run it yet".)
5. **Who we talked to:** what did the team change because of the Incheon Research Institute conversation? One sentence, only if something changed.
6. **Money:** the old site had three price ideas (sell boats at 2× build cost, a yearly service plan, operator training). They were my planning guesses. Keep, replace with your own, or drop? (See idea 3.)
7. **Photo:** `public/photos/team/minnie-hands.jpg`, hands at work only.
8. **Where your work shows:** which parts of the site should link to you? (My guess: the policy and pilot block.)

---

## For Luna

1. **What you own** on this project, in two or three lines.
2. **My second try:** one thing that went wrong in your part (an index input that did not work, data you could not get, a ranking that looked wrong) and what you changed.
3. **The Flood Vulnerability Index.** The site today only describes what an index like this is in general. To show yours:
   - the exact inputs, and the public dataset each one comes from (is it VESTAP?);
   - how the inputs become one score, and the score's scale;
   - what it scores (dong, district, grid cell) and the area covered;
   - one worked example: a real neighbourhood, its inputs and its score;
   - whether the ranking was checked against past floods.
   Anything you cannot answer yet is shown as PLANNED.
4. **Status:** is the FVI program running, partly built, or planned? What date?
5. **Interviews:** the old Team page listed "Fire station interviews" under your name. Is that right? Which visit, and when?
6. **Photo:** `public/photos/team/luna-hands.jpg`, hands at work only.
7. **Where your work shows:** which parts of the site should link to you? (My guess: the FVI block and the problem section.)


### Photos of the parts, for the Materials page (asked for on Dec 4, 2026)

Real photos only: your own photo of the actual part, on your desk or on the robot. Not a
picture from a shop page (those are someone else's). Put each one in
`public/photos/materials/`, named after the part's id below, as `.jpg`, `.png` or `.webp`.
A photo shows up beside its line on the receipt as soon as the file is there (restart the
dev server once). A part with no photo simply shows none.

- `pvc-pipe.jpg`
- `deck-sheet.jpg`
- `cabin-box.jpg`
- `cable-glands.jpg`
- `spray-foam.jpg`
- `epoxy.jpg`
- `sealant.jpg`
- `velcro.jpg`
- `reflective-tape.jpg`
- `thrusters.jpg`
- `thruster-brackets.jpg`
- `escs.jpg`
- `battery.jpg`
- `wires-fuse.jpg`
- `converter.jpg`
- `controller.jpg`
- `esp32-1.jpg`
- `esp32-2.jpg`
- `terminal-board.jpg`
- `wago.jpg`
- `heat-camera.jpg`
- `leak-sensor.jpg`
- `lidar.jpg`
- `fish-finder.jpg`
- `sen0599.jpg`
- `deeper.jpg`
- `tilt-sensor.jpg`
- `gps.jpg`
- `compass.jpg`
- `microphone.jpg`
- `searchlights.jpg`
- `light-strips.jpg`
- `amplifier.jpg`
- `speaker.jpg`
- `pod.jpg`
- `servo.jpg`
- `rescue-ring.jpg`
- `glow-markers.jpg`
- `sinkers.jpg`
- `bolt-kit.jpg`
- `pipe-clamps.jpg`
- `thruster-clamps.jpg`
- `charger.jpg`
- `print-nose.jpg`
- `print-tail.jpg`
- `print-rack.jpg`
- `print-disc.jpg`
- `print-fin.jpg`
- `print-holder.jpg`
- `print-shroud.jpg`
- `print-shell.jpg`
- `print-reprint.jpg`

Team photos go in `public/photos/team/` as `eddie.jpg`, `minnie.jpg`, `luna.jpg`; tell
Claude when they are there, because each one needs a line of alt text in `team.ts`.


### CAD files of the old versions (asked for on Dec 4, 2026)

Put each file in `public/models/versions/`, named after the version, as `.glb`, `.stl` or
`.obj` (export from your CAD program; STEP and F3D files cannot be drawn in a browser):

- `floodscout-v1`, `floodscout-v2`, `floodscout-v4`, `floodscout-v7`, `floodscout-rebuild`,
  `folding-scout`, `floodscout-kit`, `mudsight`, `delphylax`

For example `public/models/versions/floodscout-v1.stl`. Restart the dev server once, and the
model appears on the Journey page's 3D stage and on that version's card. STL and OBJ files
have no colour, so they are drawn in plain light grey.


### From the CAD collection's README (asked on Dec 4, 2026)

Your README says three things the site does not say yet. Tell Claude which are right, and
the date for each, and the receipt and the failure list will be updated:

- The marker dropper was removed (marker rack, marker disc, marker shroud, servo, glow
  markers, sinkers). ANSWERED Dec 4: not on the robot. The six lines are "Spare" on the
  receipt. Still open: when it came off, and whether it is gone for good.
- The fish-finder sonar holder is "backup only". ANSWERED Dec 7: the holder is on the
  robot, with the fish finder, the backup sonar.
- The Pod supports were replaced by a "hang release" (Dec 4). Is `Pod_hang_release_Dec4.png`
  a picture you want on the site, and is the hang release built or planned?

The knight's still pictures (`public/knight/knight.webp`, `knight-sit.webp`) are made from
the 3D model with `tools/knight.html`. If the model changes, they must be made again.


### Seven receipt lines without a place (asked and ANSWERED on Dec 4, 2026)

Eddie agreed to mark them as their notes say: ESP32 number 2 is "Dead"; the fish finder,
the printed sonar holder, the GPS, the microphone, the thruster hose clamps and the charger
are "Spare" (we have it, it is not on the robot). Every receipt line now has a status.
If the GPS or the microphone is in fact still mounted on the boat, tell Claude.
Dec 7, 2026: the fish finder and its printed sonar holder (Plate 8) are on the robot
(Eddie). Both lines read "On the robot".


### Dec 5, 2026: what Eddie said is coming, and one question

Coming from Eddie later (nothing to do until they arrive):

- Photos: his own, and Minnie's and Luna's. Both have agreed to send photos.
- The right colour scheme for the boat.
- The Pod's release (the "end Pod thing").

Asked and ANSWERED on Dec 5: "Are the won amounts on the receipt exactly what you paid?"
Eddie: "Yes, exactly". The 41 priced lines now read "Paid", and the page says the shop
receipts are not on file.

Still open:

- What did the 11 lines with no price cost? (The controller in use, ESP32 numbers 1 and 2,
  the LiDAR, the SEN0599 and Deeper sonars, the metal thruster brackets, the light strips,
  the microphone, the speaker and the Pod.)
- A photo or screenshot of any shop receipt or order page, so "Paid" can rest on more than
  a confirmation.


### Two design challenges Eddie sent as text (Dec 5, 2026): not on the site yet

Eddie sent two paragraphs as "one more failure": (1) software: reading sonar and heat
together, because sonar alone could take debris for a person and heat readings change with
the surroundings; (2) hardware: buoyancy and protection against weight, steering and where
the parts go, so the hull, the thrusters and the box were designed as one system.

They are not on the site because, as written, they do not match the records:

- No sonar has worked yet (three tries), so no real sonar reading has taken debris for a
  person. Is this something seen, or a risk the team planned for?
- The records hold no program that reads sonar and heat together. ANSWERED Dec 5: "It's
  the plan". It is on the Robot page's field-test section as a plan, stamped "Planned,
  Dec 5, 2026" ("One sensor is not enough.").
- The hardware story is already on Journey as real failures with dates: Floodscout was too
  weak for real flood water, the cable-gland holes, the shell that had to be notched.
  What, if anything, is new here that those do not say?

With answers, they can go on the site as design decisions with a proof stamp (not as
"things that broke", unless something did break).


### The tick list (Dec 5, 2026)

Eddie wants the site to read like a finished project with "Limitations" and
"Improvements", and nothing that reads as incomplete (his example: OctoScope). He will
tick these as the tests happen. For each one, tell Claude what was seen and the date, and
keep a photo or a short video (hands and hardware, no faces). That one stamp then changes
in `status.ts`, and the film, the proof board and the parts list follow.

In the order they can be done:

- [ ] Electronics in the box: everything is inside the sealed box and the robot still runs.
- [ ] Floats: the assembled boat sits in water, level, and no water gets in.
- [ ] Drives: it moves through water on its own thrusters, steered from the phone. Time it
      over a measured distance and the speed becomes a measured number.
- [ ] In the same water test: thrusters, phone control, lights and heat camera are seen
      working on the water (today their "Works" means on the desk).
- [ ] Battery run time: minutes from a full battery until it stops.
- [ ] Leak sensor: the motor cut-off is back in the current program and stops the motors
      when the sensor touches water.
- [ ] GPS: connected again, and the phone shows the robot's position.
- [ ] Normal camera: a live picture on the phone.
- [ ] Pod drop: the release servo is built and the Pod drops from the boat into water.
- [ ] Pod glow: the Pod's light is seen lit in the water.
- [ ] LiDAR: its first real reading.
- [ ] Sonar: a working unit gives a reading under water.

Not ticks. These are next steps whatever happens, and stand as "Future improvement":
sonar and heat read together, the Flood Vulnerability Index program, the fire station
pilot, driving itself.

Not ticks. These are limits of the design: no tip-over safety stop (a "Limitation" row),
and three that are sentences inside other rows today: the heat camera cannot see under
water, it is built for slow street floods and not a fast river current, it is steered
from a phone.

Since Dec 5 the site already shows every tick that is not done as a "Limitation" or a
"Future improvement" (see DECISIONS.md). A tick moves its row to "Works", or to "Measured"
when there is a number.
