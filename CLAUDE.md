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

- First names only: Eddie, Minnie, Luna. No last names, school, ages, emails or faces anywhere (text, metadata, alt text, file names).
- Photos show hands and hardware only. No invented avatars and no illustrations of people.
- The Pod on screen is always the real CAD file `public/models/delphylax_pod.glb`. Never draw it from a made-up shape.
- The funding pitch (`/pitch/`) stays off the site's pages and navigation. Do not edit `/pitch/` or `public/cost-notes.html`.
- No quote from a firefighter or researcher without their exact words and permission. Keep the existing interview wording until Eddie says otherwise.
- Do not add a dependency without saying why first. Do not use copyrighted images, logos or music.
- Work on the `site-v2` branch. Never push to `main`, never force-push, never deploy.
- Never delete anything in `public/models/` or `public/photos/`.
- Ask before any action that cannot be undone.
- Every claim on the site carries a proof stamp with a date, and every stamp comes from the one status data file.
- Never present an estimate as a real price: every price is marked "estimate" or "receipt".
- Version pictures come only from real photos or real CAD files that Eddie supplies. Never draw or model a version from a description.
- The robot has no tip-over safety stop (the tilt sensor was removed on Nov 28, 2026). Do not claim one anywhere.
- The boat picture is the 3D model render with the caption "3D model, not a photo". Replace it with a real photo once the robot is assembled.
- Cost comparison, competitor comparison and revenue estimates live in one compact money block, with every number stamped estimate or receipt. The SDGs are one short line inside that block, not a section.
- No FAQ section. An answer that is still true goes on the page it belongs to.
- A count shown to the reader must add up on the page. The failure counter reads "N things broke. N fixed. N dropped. N still open.", computed from `failures.ts`.
- ESTIMATE and RECEIPT are for our own numbers only. A number someone else published (EMILY's price) is marked "published price" with its year and source link, never "estimate".
- The Robot page's headline is the robot's name, "Delphylax". "Second try works." is no longer the headline.
- The credit reads "Built by Eddie", not "Built by Eddie, Minnie, Luna". Minnie and Luna are named as the team, not as builders.
- Eddie wants the original navy and coral 3D interactive design kept. New content goes inside it. Never restyle the site. (This replaces the earlier Frame B rule: Frame B, the lab logbook, was withdrawn on Nov 30, 2026.)
