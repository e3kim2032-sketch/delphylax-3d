# Rewrite: a project site, not a progress report (Dec 8, 2026)

This is step 1 of Eddie's brief: every section and sentence that goes or changes, and the
new order. **Nothing is edited until Eddie says OK.**

**Stays as it is:** the 3D scene, the layout, the animations, the navy and coral colours,
the 3D boat, the knight, the menu wheel, the music, the fonts and the Team page.
Only words and sections change.

**Read mode:** Read mode, reduced motion and no-WebGL show the same words.

---

## The new order

The menu stays: **Robot · Journey · Materials · Team**.

| Page | Sections, in order |
|---|---|
| **Robot** (the film) | Rain → Delphylax → The problem → How it works (7 cards) → The Pod → What's next |
| **Journey** | 1 The problem → 2 Floodscout → 3 Mudsight → 4 Delphylax → the design in 3D → the parts' CAD files |
| **Materials** | The parts list (the printing receipt) → What we paid → the money block |
| **Team** | The team → One loop: the heat camera → Who we talked to → Flood Vulnerability Index → Pilot |

A visitor who scans the QR code lands on Robot. The film covers the problem, the idea,
how it works and what's next. Its last line links to Journey ("How the design got here").

---

## Robot page

### Chapters that go

- **Simulated field test.** All of it goes:
  - "Try the search yourself."
  - the simulation panel and its controls
  - "Every reading in this panel is made up…"
  - "One sensor is not enough." The plan in that chapter moves to What's next.
- **Proof board.** All of it goes:
  - "What works, its limitations, and what comes next."
  - the 14 stamped rows and the stamp legend
  - "No row is 'Measured' yet: nothing has been tested in water."
- **Cost.** These lines go from this page: "One robot: 535,510 won. Every part is on the receipt." and "…it is being recounted…". The cost stays on Materials.

### 1. Rain

Unchanged. Delphylax, "Dolphin guardian", and its meaning. Then the record rain over 115 years in Seoul, with its source.

### 2. Delphylax

| | Old | New |
|---|---|---|
| Sentence | Delphylax is a 94 cm robot boat **we are building** to search flooded streets, and **almost every part of it failed once before it worked.** | Delphylax is a 94 cm robot boat **designed to find people in flooded streets and leave them a float.** |
| Beat | "19 things broke. 15 fixed. 2 dropped. 2 still open." (the failure counter) | **removed** |
| Link | See everything that broke | How the design got here |

### 3. The problem

| Old | New |
|---|---|
| Flood water hides what is in it. | *(kept)* |
| **3** lives lost when water trapped a family inside their semi-basement home | **3** Seoul, August 2022: a family of three could not get out of their semi-basement home. *(same sources)* |
| *(not in the film)* | **14** Osong, July 2023: a road underpass filled in minutes. Fourteen people died. *(same sources)* |
| The water rose faster than the family could escape, and no one outside could see what was happening inside. *(Paraphrased from news reports.)* | **removed** |
| Muddy water hides debris, open manholes and live electricity, and no one can tell what, or who, is under it. | Muddy, dark water hides debris, open manholes and live electricity. Rescuers cannot see who is under it. |
| Delphylax is built for flooded streets. It would not have fitted every one of these spaces, but the problem it works on is the same one. | Delphylax is built for slow street floods, not fast rivers. |
| The 6 Sep 2022 Pohang car park flood (text page only) | **removed**, so the section fits one phone screen |

### 4. How it works

There are 7 cards, one per feature. Each card names the feature and gives one or two sentences about what it is designed to do. Cards carry no stamps, dates or evidence lines.

| | Old | New |
|---|---|---|
| Headline | 13 parts. What each one does, and where it stands today. | How it works. |
| Intro | Each part is followed by what we can prove about it today, with a stamp and a date. | **removed** |
| Model note | The 3D model is a drawing of the plan. Where it and this list disagree, the list is right. | *(kept)* |

**The 7 cards:**

1. **Hulls and thrusters.** It floats on two PVC pipe hulls, driven by two brushless underwater thrusters. Running one faster than the other turns it.
2. **Heat camera.** Spots a warm body on the surface of the water and shows it on the phone. It cannot see under water.
3. **Sonar.** Two sonar sensors under the water: one measures the depth under the robot, one looks ahead. *(question 2)*
4. **LiDAR.** A laser scanner that sees obstacles all around, above the water.
5. **Camera.** Sends live video to the operator's phone.
6. **The Pod.** A glowing float at the back of the robot, released next to a person. See the next chapter.
7. **Operator App.** Live video, sensor readings, a map and manual control, over the robot's own WiFi. No internet or router needed.

**Taken out of this section:**

- the cards for Deck and box, Battery ("3-cell lithium, 11.1 V"), Lights, Leak sensor, GPS and Normal camera (the Camera card replaces it)
- every stamp and evidence line, including:
  - "It has arrived. It has not been tested."
  - "Not started."
  - "It worked on the bench on Nov 21–22. It is disconnected now."
  - "Its motor cut-off … is not in the current program."
  - "It does not drive itself. That is planned."
  - "None yet. Nothing is measured in water."
  - "About 1.2 m/s at most is an estimate…"
  - "There is no tip-over safety stop."

The searchlight still shines in the 3D scene, and its on/off button stays.

### 5. The Pod

| Old | New |
|---|---|
| A float the robot can leave behind. | *(kept)* |
| What firefighters told us: "A person who is drowning panics and pushes down with far more strength than normal. Your robot needs a float." | *(kept word for word: question 3)* |
| A dolphin-shaped float the robot drops next to a person. | A dolphin-shaped float that rides at the back of the robot. |
| *(new)* | A servo and a string release it next to a person. |
| It glows when it touches water so rescuers can see it from far away. | *(kept)* |
| The robot then backs away, so a panicking person grabs the Pod and not the boat. | The robot backs away, so the person holds the float and not the robot. |
| The Pod is real: about 372 mm long, 169 mm wide and 217 mm tall, … **It is glued and sealed. Its release servo is not built.** | The Pod is about 372 mm long, with a dorsal fin, a tail and raised DELPHYLAX lettering. |
| *(drop animation)* | Keeps a small caption: "Animation, not a real drop." |

### 6. What's next (new; the last chapter)

There are four bullets, with no dates:

- **Autopilot:** the robot drives a search path on its own.
- **Long-range link:** control from farther away than WiFi reaches.
- **Voice:** the operator talks to the person through the robot.
- **Sonar and heat read together,** so debris is not mistaken for a person.

The chapter ends with the link **How the design got here →**, which goes to Journey.

### Around the page

- **Ribbon:** "Delphylax · Flood-rescue scout boat · ~~19 things broke…~~ · Built by Eddie · Conrad Challenge · KSEF 2027". The failure counter comes out.
- **Footer:**
  - "Facts as of Nov 30, 2026. Every proof stamp is dated…" is **removed**, along with the "Facts as of" chip.
  - "Built by Eddie. A project by Eddie, Minnie and Luna for the Conrad Challenge and KSEF 2027." is kept.
- **Page description:** "Delphylax is a 94 cm robot boat designed to find people in flooded streets and leave them a float."

---

## Journey page

### Goes

- the counter "19 things broke…"
- the dial: "Pick a day", "Jump to today" and the day slider
- all 19 failure cards with their stamps and causes
- "Everything that broke on…", "What ended it", "Photo coming"
- "an order that never came"
- the stamp and cause legend
- the nine dated version entries: V1, V2, V4, V7, the rebuild, Folding scout, Floodscout Kit, Mudsight and Delphylax

The four chapters below replace them. Folding scout and Floodscout Kit no longer appear.

**Headline:**

- Old: "Every version of the robot, oldest first, and everything that broke."
- New: **"How the design got here."**

### 1. The problem

- **Picture:** the figure **14** in the headline face, with its source. There is no photo, and stock or news photos are not allowed.
- **Text:** Flash floods hit Korea's cities: Seoul in August 2022, and the Osong underpass in July 2023, where 14 people died. Rescuers could not see into the muddy, dark water.
- **What we learned:** Rescuers need to see what is in the water before they go in.

### 2. Floodscout

- **Picture:** the Floodscout V4 photo, with the existing caption.
- **Text:** Our first robot was a small 3D-printed scout. It began with wheel-legs, to drive on land and paddle in water, then moved to twin propellers. It passed a leak test, and its phone app and live camera worked, but it was too weak for real flood water.
- **What we learned:** Watertight is not enough. It needs power for real currents, and fewer custom parts.

### 3. Mudsight

- **Picture:** our concept picture, captioned "Our concept picture, not a photo."
- **Text:** We started again with a catamaran on two PVC pipe hulls, and added brushless underwater thrusters.
- **What we learned:** A brushless thruster's whole body spins, so it is held by its base, not clamped around. This comes from our own failure record. Replace it with your words if you like.

### 4. Delphylax

- **Picture:** the boat render, captioned "3D model, not a photo".
- **Text:** We renamed it Delphylax, the dolphin guardian, and added a heat camera, sonar, LiDAR, a sealed electronics box and the rescue Pod.
- **What we learned:** Take the battery out before touching any wire, and hold every wire in a screw terminal. These are the two real lessons from the ESP32 and heat-camera failures.

### Then

- **The design in 3D.** The 3D stage with the boat and the Pod. Its labels change:
  - Old: "Pick a failure to see where it happened."
  - New: "Drag to turn it."
- **The parts, from their CAD files.** This section stays.
  - "Whether it is on the robot today is on the Materials page." is **removed**.
  - The CAD folder dates come off the captions.
  - The "What went wrong" links come off.
- **Page description:** "How Delphylax got here: Floodscout, Mudsight, Delphylax, and what each one taught us."

---

## Materials page

The receipt printer animation stays. It now prints **the parts of the robot and what we paid**: one plain sentence per part, with no statuses, notes or order history.

| | Old | New |
|---|---|---|
| Intro | The parts on our list, what each one does, and where it is now. | Every part of the robot, what it does, and what we paid. |
| Date | As of Nov 30, 2026 | **removed** |
| Prices | Every price … Eddie confirmed them on Dec 5, 2026. The shop receipts themselves are not on file yet. | Every price is what we paid. The shop receipts are not on file. |
| Columns | Part · What it does · Price · **Where it is now · Note · Failure story** | Part · What it does · Price |
| Status bar and filter | "52 receipt lines by where the part is now", "Showing … of 52 lines" | **removed** |
| Totals | "Lines marked 'On the robot' so far", "What it cost us to learn", "…it is being recounted: it counts some parts that are not on the robot…" | **removed.** "What we paid" (parts, printing) stays, worked out from the lines shown. "What one robot costs" stays marked **Estimate**, with no recount note. |
| Money block | …worked out from our planning estimate of Nov 13, which is being recounted. | Every figure of ours in this block is worked out from our cost estimate. |
| Money block, Delphylax row | A prototype that has not been in water. / How it gets in the water: Not tried yet. | A flood-rescue scout boat that finds people and leaves them a float. / *(question 7)* |
| Foot | See also: the Nov 13 planning estimate | See also: our cost notes |

**Lines that come off the list:**

- broken or replaced parts: ESP32 number 1, ESP32 number 2, the tilt sensor, the Deeper CHIRP+ 3
- spares not on the robot: GPS, compass, microphone, the thruster hose clamps
- tools: the charger
- **the marker dropper:** servo, glow markers, sinkers and line, and printed Plates 5, 6 and 9

**Lines that are reworded:**

| Part | New sentence |
|---|---|
| Controller | The robot's computer. It runs the Operator App over the robot's own WiFi. *(old: "Controller, in use now … Today it is controlled from a phone web page")* |
| Battery | A rechargeable lithium pack. Powers the thrusters and the electronics. *(no voltage)* |
| 5 V converter | **Power converter:** steps the battery power down for the electronics. |
| ESP32 terminal board | **Terminal board:** holds the controller's wires tight. |
| Thrusters | Push the boat. Running one faster than the other turns it. *(old: "Meant to…")* |
| Electronics box | A sealed box on the deck for the electronics. *(old note: "The electronics are not inside it yet.")* |
| SEN0599 | Two sonar sensors: one looks ahead, one measures the depth. *(the "first order was cancelled" note is **deleted**, from the data file too)* |
| Fish finder | A backup sonar. It shows the depth on its own screen. *(old: "Sonar, first try")* |
| LiDAR | Sees obstacles all around, above the water. *(old: "Arrived. Not tested.")* |
| Reprint | Saddles and thruster mounts, printed again. *(old: "The second try … including 3,700 won shipping…")* |
| Group "Pod and markers" | **Pod** |

**Notes that go:**

- every "Eddie confirmed this on Dec 4."
- every note about holes widened, pillars or notches

**Page description:** "What the Delphylax robot boat is made of: each part, what it does, and what we paid."

**Menu figure for Materials:** the line count and the estimate update to match the new list.

---

## Team page

The sections and the look stay. Only progress wording comes out. *(question 4)*

| | Old | New |
|---|---|---|
| Intro | **We are building** a flood-rescue scout boat for the Conrad Challenge and KSEF 2027. | We are three students. Delphylax is our flood-rescue scout boat for the Conrad Challenge and KSEF 2027. |
| Photo frames | "Photo coming" on each member | **removed** (no faces, per the brief) |
| Eddie's links | Every failure, on Journey · The receipt, on Materials | How the design got here, on Journey · The parts, on Materials |
| The heat-camera loop | a date on step 3 and a stamp on "Second try" | **date and stamp removed**; the five steps stay |
| Who we talked to | a stamp under "What we changed" | **stamp removed** |
| FVI | stamp "In development"; "Luna **is developing** the team's FVI program."; "The program **is meant to** rank…" | no stamp; "Luna leads the team's FVI program."; "The program is designed to rank…" |
| Pilot | stamp "This is a proposal. No station has run it yet." | **stamp removed**; the heading "What a pilot would look like" already says it is a proposal |

---

## Everywhere else

- **Menu figure for Journey:**
  - Old: "19 / 19 things broke…"
  - New: "4 / Four chapters, from Floodscout to Delphylax."
- **Menu pictures:** the captures in `public/menu/` are retaken from the new pages.
- **Data kept, off the site:** the records stay in the repo as the team's notes, but no page reads them:
  - the failure records (`failures.ts`)
  - the stamped claims (`status.ts`)
  - the dated versions (`versions.ts`)
  - the receipt lines that come off

  The SEN0599 "cancelled / never came" lines are deleted outright, as the brief says.
- **`/pitch/` and `cost-notes.html`:** not touched (rule). Neither contains any of the searched words.

---

## Rules in CLAUDE.md that the brief replaces (OK needed)

1. **Rule:** "Every claim on the site carries a proof stamp with a date…"
   **New rule:** Features are described as what the robot is designed to do, with no stamps or dates. What is not built goes in What's next. Never claim a test result, speed, range or rescue that has not been measured.
2. **Rule:** the proof stamps "Works / Limitation / Future improvement" and the proof board groups.
   **New rule:** retired.
3. **Rule:** the failure list and the failure counter "N things broke…".
   **New rule:** failures appear only as each Journey chapter's "what we learned" line.
4. **Rule:** a receipt line's status says where the part is now.
   **New rule:** Materials lists the robot's parts and what we paid, with no statuses or order history.
5. **Rule:** "Faces are allowed on the Team page only".
   **New rule:** no faces anywhere.
6. **Rule:** "Show less text … Never drop a fact, a number, a date or a stamp".
   **New rule:** the brief's rule: short sentences, plain words, each section fits one phone screen.
7. **Rule:** the three status lines and the proof board in the "take this out" rule.
   **New rule:** updated to match.
8. **Added:** the site tells the journey and is not a progress report. It has none of the following:
   - order dates
   - "arrived", "cancelled", "waiting", "in progress" or "today"
   - to-do lists or percentages
   - wiring-level detail
   - the marker dropper

---

## Questions (my default in bold)

1. **Build the list above?** It includes retiring the rules just listed. **Default: yes.**
2. **Sonar card:**
   - The brief says "measures water depth".
   - There are two sensors (forward and down).
   - **Default: name both.**
3. **Firefighters' words:**
   - The brief says "a panicking person can push a boat under".
   - The rule keeps the interview wording until you say otherwise.
   - **Default: keep the existing quote.**
4. **Team page:** "Keep the Team page tab" can mean leaving it untouched. **Default: only the progress wording comes out**, as listed above.

These have a default and need an answer only if the default is wrong:

5. **Camera card:**
   - On Nov 30 the normal camera was "Not started".
   - **Default: it is a feature as the brief lists it, described as designed.**
6. **Operator App "map":**
   - The GPS is not on the robot.
   - **Default: keep "a map" as the brief says.**
7. **Competitor table:**
   - How does Delphylax get into the water?
   - **Default: drop the "How it gets in the water" column.**
8. **Servo:**
   - Is the Pod's release servo the one bought for the markers?
   - **Default: it stays off the parts list until you say.**
9. **"Gangnam 2022":**
   - Our sources say Seoul.
   - **Default: "Seoul".**
10. **Lights, leak sensor and battery:**
    - The brief's 7 cards leave them out.
    - **Default: no cards.** The searchlight still shows in 3D.

---

## How I'll check it (step 3)

1. Build the site.
2. Open every page on a phone-sized screen (375 × 812) and screenshot each one.
3. Search the shown text of every page, including Read mode, for **arrived, cancelled, ordered, waiting, in progress, today, TODO**.
4. Check that nothing is wider than the screen and that the 3D scene draws.

It is done when the search finds none of those words and every page fits.
