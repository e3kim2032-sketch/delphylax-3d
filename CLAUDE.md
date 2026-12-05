# Delphylax site

A website for Delphylax, a flood-rescue scout boat built by three students (Eddie, Minnie,
Luna) for the Conrad Challenge and KSEF 2027. Vite + React 19 + TypeScript + Tailwind 4 +
react-three-fiber, deployed to GitHub Pages under `/delphylax-3d/`.

## Site v2

The site is being rebuilt. Read these before doing anything, in this order:

1. `docs/site-v2/BRIEF.md`: the brief, word for word. Section 8 is the list of facts.
2. `docs/site-v2/DECISIONS.md`: Eddie's answers and the chosen style frame (once it exists).
3. `docs/site-v2/PLAN.md`: pages, data files, what is kept and deleted, how work is split.
4. `docs/site-v2/facts-conflicts.md` and `docs/site-v2/fill-in.md`.

Facts come only from section 8 of the brief, `DECISIONS.md` and the repo's own data files.
Where they disagree, section 8 and `DECISIONS.md` win. Never invent a fact, a number, a
quote or a shape. If something is not known, leave it out and ask.

## Corrections

Rules Eddie has given. Every time Eddie corrects something about the project, add one
line here, written as the rule to follow.

- First names only: Eddie, Minnie, Luna. No last names, school, ages or emails anywhere (text, metadata, alt text, file names).
- Faces are allowed on the Team page only (Eddie, Dec 4, 2026), and only in real photos Eddie supplies. Everywhere else photos show hands and hardware. No invented avatars and no illustrations of people.
- The Pod on screen is always the real CAD file `public/models/delphylax_pod.glb`. Never draw it from a made-up shape.
- The funding pitch (`/pitch/`) stays off the site's pages and navigation. Do not edit `/pitch/` or `public/cost-notes.html`.
- No quote from a firefighter or researcher without their exact words and permission. Keep the existing interview wording until Eddie says otherwise.
- Do not add a dependency without saying why first. Do not use copyrighted images, logos or music.
- Work on the `site-v2` branch. Never push to `main`, never force-push, never deploy.
- Never delete anything in `public/models/` or `public/photos/`.
- Ask before any action that cannot be undone.
- Every claim on the site carries a proof stamp with a date, and every stamp comes from the one status data file.
- Never present an estimate as a real price: every price of ours is marked "Estimate" or "Paid" (`priceKind` `estimate` or `receipt`). The amounts on the receipt's lines are what Eddie paid (Dec 5, 2026: asked "exactly what you paid?", he answered "Yes, exactly"), so they read "Paid", and the page says no shop receipt is on file. "What one robot costs" stays an Estimate until it is recounted. A line with no price says "no price yet": never guess one.
- A receipt line's status says where the part is now, never whether it was bought: Eddie bought the parts (Dec 4, 2026: "i bought all of them"). A line with no status reads "Place not recorded", not "Not confirmed yet". When Eddie gives a status in passing ("all on the robot except the marker parts"), apply it only to lines whose own notes do not say otherwise, date the change in the line's note, and ask about the rest.
- Version pictures come only from real photos or real CAD files that Eddie supplies. Never draw or model a version from a description.
- The robot has no tip-over safety stop (the tilt sensor was removed on Nov 28, 2026). Do not claim one anywhere.
- The boat picture is the 3D model render with the caption "3D model, not a photo". Replace it with a real photo once the robot is assembled.
- Cost comparison, competitor comparison and revenue estimates live in one compact money block, with every number stamped estimate or receipt. The SDGs are one short line inside that block, not a section.
- No FAQ section. An answer that is still true goes on the page it belongs to.
- The failure list is for things that broke, each with what was tried, what happened and what was done. A design decision that is not built yet (Eddie, Dec 5, 2026: reading sonar and heat together is "the plan") goes in the section it belongs to as a plan with its own "Planned" stamp from `status.ts`, in the site's plain voice, and says "could" for anything that has not been seen in a real reading.
- A count shown to the reader must add up on the page. The failure counter reads "N things broke. N fixed. N dropped. N still open.", computed from `failures.ts`.
- ESTIMATE and RECEIPT are for our own numbers only. A number someone else published (EMILY's price) is marked "published price" with its year and source link, never "estimate".
- The Robot page's headline is the robot's name, "Delphylax". "Second try works." is no longer the headline.
- The credit reads "Built by Eddie", not "Built by Eddie, Minnie, Luna". Minnie and Luna are named as the team, not as builders.
- Eddie wants the original navy and coral colours and the live 3D boat kept. New content goes inside that. (This replaces the earlier Frame B rule: Frame B, the lab logbook, was withdrawn on Nov 30, 2026.)
- Look 2 (Eddie, Dec 4, 2026): the site looked too AI-made. The fonts may change: headlines are Gloock, text is Atkinson Hyperlegible, and the pitch keeps its own fonts. No pills, no outlined cards, no boxed stamps, no single word of a headline picked out in coral.
- Eddie's references for motion are Kiss Branding (kissbranding.co.uk) and Lusion. Every page has motion, driven by the one loop in `src/motion/engine.ts`. Reduced motion and Read mode still switch it off, and text still paints before the 3D loads. Borrow ideas only: never copy another site's pictures, fonts or colours.
- Eddie wants the name shown in the design as a guardian of the water (Dec 4, 2026): a shield (the crest, `src/ui/Crest.tsx`, and the rings on the water around the boat) and a sword (the searchlight drawn as a blade of light). Show them as shapes and light. The name's meaning is printed in Eddie's words (Dec 5, 2026): "Dolphin guardian", from the Greek delphis (dolphin) and phylax (guardian); it is `SITE.meaning` and `SITE.meaningFrom`, under the name on the film's first screen and on the text page.
- The pages are reached through the full-screen wheel menu (`src/ui/Menu.tsx`), not a row of tabs. Behind the wheel is a picture of the page in the middle (captures of our own pages in `public/menu/`); beside it, one figure from the data. The dolphin logo at the window's edge opens it: it lunges, a coral streak shoots across, and the screen floods coral (Eddie's reference: the cupid's arrow on kissbranding.co.uk).
- The film's first title (the name and its meaning) is on screen when the page opens: it never waits for the first scroll.
- Coming into the site is the film's first chapter: rain (the crest and the name), then Seoul (the record-rain figure from `problem.ts`, with its source), then the flood rises and leaves the boat on the water. It keeps raining the whole way, and the reader moves through it by scrolling. It is not a timed animation.
- The knight is the project's character (Eddie, Dec 4, 2026: "the knight's gonna be our character, so make it GOOD", then "make the knight like 3d too and like kinda cute"). It is a 3D model built in code (`src/ui/knight/model.ts`): small and round, a closed helm with two warm lights behind the visor, a dolphin's fin for its plume and for the shield's charge, a coral cape and a coral shield. Keep it cute and alive: it breathes, blinks, looks at the pointer and smiles when pointed at. The helm is closed, so it has no face and stands for no one on the team; this is the one exception to "no illustrations of people". The crest (`src/ui/Crest.tsx`) is that knight at the window's edge (and beside the menu wheel when the menu is open): never two crests at once. It floats straight up and down. Its still pictures in `public/knight/` are renders of the same model, made with `tools/knight.html`: remake them when the model changes.
- The knight is at play throughout the site (Eddie, Dec 4, 2026: "put the knight throughout the thing like playing on the boat ... super cute"): on the cabin's roof of the 3D boat in the film and on the Journey stage (`src/ui/knight/actor.ts`, `src/three/KnightCrew.tsx`), on the boat's picture on the Team page and on the top of the receipt on Materials (`KnightSpot` in `src/ui/Crest.tsx`). It is a toy on the model: it is never a part of the robot, never covers a ringed part or a label, and claims nothing. It does not go in `/pitch/`. The crest at the window's edge stays on screen while the knight is at play (Eddie, Dec 4, 2026: "Keep both").
- The film's music has two moods (Eddie, Dec 4, 2026: "kinda sad at first and happier after the robot comes out"): sad while it rains on the city (the rain chapter), hopeful from the moment the boat is on the water. The film sets it with `music.setMood` (`src/motion/music.ts`). It is still made in the browser, with no recording.
- The printed parts' own CAD files (Eddie's collection of Dec 4, 2026) are in `public/models/cad/` and listed in `src/data/cad.ts`; the Journey page shows each one on its 3D stage. They are parts, not whole old versions. The list says nothing about where a part is today: that is the receipt's job.
- The Robot page is an interactive video, not a web page (Eddie said so four times on Dec 4, 2026; do not turn it back into scrolling sections). With the live scene it is the film in `src/pages/robot/film/`: the 3D scene never holds still, the content is chapters of short titles, and SCROLLING IS THE CLOCK (scrolling moves through the film; Play scrolls for you; the bar jumps to a chapter). Every word, stamp and source in it comes from the data files. The text page is what Read mode, reduced motion and no-WebGL show.
- The film's sound is on by default (Eddie, Dec 4, 2026: "turn music on as default"). A browser keeps a page silent until the reader's first click, tap or key press, so until then the film's corner says "Click anywhere for sound"; a reader who turns it off stays off on later visits. It is made in the browser (`src/motion/music.ts`): rain, a slow pad, bells, the sonar's ping. Never add a recording of someone else's music.
- The knight at the window's edge is labelled as the menu without the word (Eddie, Dec 4, 2026: "label the small kid as the menu, not literally but creatively"): it holds a hanging banner that reads "Where to?" (`SITE.ui.guide`, `.menu-dolphin__flag` in `src/ui/menu.css`). The plain word "Menu" stays in the header and in the button's name for screen readers.
- Opening the menu is the flood, the knight and the shield (`shoot()` in `src/ui/Menu.tsx`): a surge of flood water rushes at the knight, who thrusts the shield out to meet it; the surge breaks on the shield in spray, and coral floods out from the shield into the menu.
- The film must not be sensitive to scrolling. Each beat is a fixed stretch of the page (`BEAT_PX` in `Film.tsx`, most of a window's height), whatever its length in seconds, and the wheel is slowed a little. Do not tie scroll distance to the film's seconds again.
- The film's chapters are small ticks down the right side of the window (a name shows when one is pointed at), not a bar along the bottom. The film moves up and down: titles travel up as the page scrolls, the rain falls straight, the camera barely drifts sideways.
- For animation and film direction use the Lemo-Opuscar library Eddie has in `~/lemo-opuscar` (the `lemo-opuscar` skill): its `DIRECTOR.md` for pacing, camera and sound, and a style's `STYLE.md` for a chapter that fits one (the parts chapter follows Exploded Teardown: a leader line from each label to its part, a camera that keeps travelling, a sound for every action). Read it from the local copy; borrow its grammar, never a demo's shots.
- The Journey stage shows the boat, the Pod from its real CAD file, and any old version whose CAD file Eddie has put in `public/models/versions/`, named after the version's id in `versions.ts` (for example `floodscout-v1.stl`). GLB, glTF, STL and OBJ are drawn; the folder is read when the site is built. A version with no file has no 3D model.
- Pictures of parts are parked (Eddie, Dec 4, 2026: "empty the pictures for now, do the animations first"). Do not add stock or web photos. A part's photo appears only when Eddie puts his own file in `public/photos/materials/`.
- Show less text and fewer boxes at once, and fill the space with motion and pictures instead. Never drop a fact, a number, a date or a stamp to do it: show less at a time.
