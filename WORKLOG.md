# Pokéwalker · visual revision

## 01 — Baseline and reference review

Started from clean main at 0aeea5a (improved pcb render fidelity). The previous PCB revision is already in the checkout. This log follows the new work in order.

Reference: [iFixit guide 163813](https://www.ifixit.com/Guide/Pokewalker+Disassembly/163813), especially the assembled device, battery cover, open housing and LCD connector. Proportions are estimated from photos. No photos are distributed with the demo.

- The original rear lid covered a small part of the back and put the captive screw on the wrong side. The photos show a broad circular cover inside a light rim.
- The old black band wrapped onto the sides, the button arrows pointed vertically and the display frame was very thin.
- The board reveal removed the rear housing in the middle of a rotation. The controls also competed with the model on short screens.
- Verification plan: geometry and line-of-sight checks, a reversible sweep through the disassembly, production and standalone builds. Browser preview was restricted in the last session. Keep simulated checks distinct from browser observations.

## 02 — Rear shell and coin cell

Built the large lid, perimeter steps, raised trim, recessed screw seat, speaker perforations, grip ridges, a simplified model legend and a stamped coin cell. Added a metal backing plate and retention tabs behind the LCD. Rear markings are illustrative, not a regulatory label.

The previous sensor test left the lid in place. The new lid correctly obscured the chip and initially failed that test. It now checks occlusion before removing the lid and checks the sensor again afterward. All tests passed at 298 meshes.

Correction to the initial inspection: Three.js starts a three-segment circle on the positive x axis. The arrows were already horizontal. Their shallow printed appearance was the issue.

## 03 — Face, optics and interaction

Widened the window lip, added a second gasket, and shaded the reflective LCD with a directional gradient and viewing-angle response. The pixel grid fades as the individual cells become too small to resolve. The shell has a smoother crown, fine surface variation, a darker split line, a light side band and a dark infrared window. Added key-light shadows with a smaller shadow map on touch devices. Updating the LCD alone does not request a shadow refresh.

Added Flip, animated reset, an indexed slider, active navigation, keyboard focus rings, and compact controls. Kept the original routes and separated page scrolling from teardown scrubbing in the article.

## 04 — Diagnostic review and internal hardware

Inspected a ten-pose contact sheet rasterized directly from the Three.js mesh positions, camera transforms and normals. The simplified renderer tests silhouettes, framing and obstruction. It does not emulate WebGL lighting, shader finishes, Canvas textures or the DOM.

- Masked paint on the shell interior and added screw bosses, ribs, LCD brackets, speaker seats and solder points. Reduced the speaker radius to avoid the coin-cell well.
- Detailed the spring contacts, battery insulation, button contact strip, PCB markings and routes. These are visual estimates. The demo does not model electrical continuity.
- Preserved speaker lead attachment during the turn. The rear assembly and leads fade together using one screen-space threshold so rear surfaces do not show through the housing.
- Extended departing parts' travel on wide or tall screens. Reworked the single-axis sensor schematic and added a live reading and return-to-rest control.

## 05 — Verification and handoff

- Inspected a second ten-pose diagnostic sheet between stops. Inspected the opening, cover travel, keypad clearance, board flip and sensor approach.
- `npm test` passed. The model has 334 meshes. The new scrub test compares transforms, visibility, ribbon and wire samples in both directions at 201 positions for each of four aspect ratios (0.46, 1, 2.24 and 4). The UI test renders React markup for the device, teardown, article embed and MEMS model. It does not execute pointer events or lay out CSS.
- `npm run offline` passed. The JavaScript bundle was 777.31 kB (219.35 kB gzip). Vite warns above 500 kB. The single bundle keeps the offline copy portable. An HTML parser verified one inline module, no external asset script and the new controls and materials.
- `git diff --check` passed. Changes remain local to the project. The standalone Pokewalker.html is generated and ignored by Git.
- The browser blocked local file access. Final WebGL appearance, real-device gesture feel and frame rate remain unverified. The two diagnostic sheets were temporary engineering checks and are not screenshots of the finished product.

## 06 — Publishing and interaction performance

GitHub HEAD was reachable at 0aeea5a. This checkout's Git index was read-only. After explicit approval, published the reviewed files to chrisorama11/pokewalker_demo on main from a separate local clone and verified milestone 8930ef3 on GitHub. The original desktop checkout retains the local edits.

- Coalesced pointer movement to the latest position per animation frame and retained the last pending movement on release.
- Tested the three button caps before raycasting the full model. A miss skips the full assembly. A rear view still blocks button presses.
- Preserved vertical page scrolling over the embedded model, fixed horizontal trackpad direction when there is vertical drift, and skipped LCD frames while the display faces away.
- Passed npm test, npm run offline and git diff --check. The automated input test batched 100 queued positions into one callback. This is not a measured browser frame rate.

## 07 — Local companion picker

Replaced the single-file control with a searchable native dialog. Select a thumbnail to change companions, add multiple files, drop a group of files, or select a folder. The picker recognizes numbers in Spr_4pw_ filenames and renders both phases using the same bitplanes as the device. Switching updates the existing LCD without remounting the renderer or losing zoom and rotation.

The supplied Cyndaquil sprite is the only bundled entry. Earlier links referenced an external archive. No additional game artwork was fetched. Imported data stays in browser storage and the previous single-file selection migrates automatically. When storage fails, changes last for the current session. The collection uses a local file model inspired by the ryOS Finder documentation (https://os.ryo.lu/docs/finder).

Tests passed for search, duplicate files, name collisions, local persistence, the old storage format, live swapping, dialog markup and a batch of 493 synthetic two-frame files. This batch tests data handling, not a roster of Pokémon.

## 08 — Chip inspection

Published picker milestone 3a46535 after explicit approval. Added a 14-stop inspection sequence. The last four stops show the processor, nonvolatile memory, infrared transceiver and accelerometer. The camera pans between actual package centers and tilts to expose the infrared windows. Each stop has a brief caption. The slider and wheel now give each part the same travel, while preserving the timing of the mechanical disassembly.

Component identification follows [Dmitry Grinberg’s Pokéwalker hardware investigation](https://dmitry.gr/?proj=28.+pokewalker&r=05.Projects). The package shapes, routing, printed details, optical windows and pin geometry are illustrative. The Steam Deck reference site was inaccessible during this pass. The ryOS Finder documentation informed the local collection interaction.

Reviewed two geometry sheets for the new sequence and verified the package center ray, pivot and bounds across four aspect ratios. The full test suite, production and offline builds passed. The browser preview restriction remains, so these checks do not establish final WebGL lighting or physical phone performance. The picker’s two thumbnail frames use offset timing, with motion disabled when requested by the viewer.

## 09 — Interview and review mockup

The first interaction is a handheld device, with a lightly worn finish and a searchable, numbered picker. The technical article gets a directed footstep-to-counter sequence. Later topics include buttons and infrared. See design/SPEC.md for the interview decisions, acceptance checks and proposed milestones.

Run node design/build.mjs to regenerate design/Review.html. It is separate from the production entry point. The index contains 493 names, one supplied Pokémon sprite and two original unnumbered demo choices. Extra file imports are temporary. The article demonstrates a simplified threshold and does not use live motion data.

In Chrome the first pass revealed a white center plate inside a red rim. The extruded plate had a separate depth offset, so the shader treated its top surface as interior plastic. The mockup bakes the offset into the geometry. A second pass softened the bright highlight. Checked the front, side and rear at desktop size, plus the center button, sensor view, slider and third simulated pulse (867 to 868) at an emulated 390 × 844. Checked a companion switch and number 155 lookup. No physical phone was tested. Production and the existing demo remain unchanged pending design feedback.

## 10 — Second device review

Corrected faceplate coordinates and distinguished inner plastic from the painted shoulder by surface orientation in the shared casing code. Rebuilt the review only. Kept light wear and the flat cover, added an optional belt hook with estimated dimensions and removed the instruction line. Rotation now follows screen direction, scales with device size and has a short release glide unless reduced motion is requested. A press requires release on the same button without dragging.

In Chrome, dragged from the centre button and confirmed the walk screen remained visible. A tap opened the menu. Checked the continuous red shoulder and black stripe at an angle matching the reported defect, inspected the clip gap from the side and toggled back to flat. Verified the dock with the clip at an emulated 390 × 844. No physical phone test. npm test, node design/check.mjs and node design/build.mjs passed. Picker redesign awaits feedback.

## 11 — Pokédex wheel

Built a simplified HeartGold/SoulSilver layout in the review with a separate confirmation step. Looked at Apple's picker guidance and the ncdai/react-wheel-picker demo as references. The custom wheel reuses seven slots, samples release velocity, limits overscroll and settles on an integer row. It supports dragging, wheel input, tapping adjacent rows and keyboard selection. Existing Pokéwalker bytes drive the preview and LCD. No additional artwork was bundled. Local imports in the review last for the current session.

Chrome checks covered a flick from 155, keyboard navigation to 493, tapping a Ready row and sending Tiller to the LCD at 390 × 844, plus desktop scrolling, filters and numeric search. Fixed and retested stale wheel labels when filtering from 001 to 155. Physical iPhone feel remains unverified. npm test, node design/check.mjs and node design/build.mjs passed. The production entry point remains unchanged.

## 12 — Rear board and coin cell

Compared the supplied rear PCB photograph with [Dmitry Grinberg’s hardware notes](https://dmitry.gr/?proj=28.+pokewalker&r=05.Projects). Kept the existing CPU, EEPROM and accelerometer identifications. Registered the photo with infrared at the top. Modelled the stamped fork, solder joints, rim terminal, angular coating, 17 exposed pads and a spotted square. Corrected overlapping surfaces at the rear well. Pad positions, board legends, colours, routing and contact geometry remain visual approximations. Probe functions are unassigned.

Open Teardown from the review or regenerate design/Board.html with node design/build.mjs to start directly at stage 10 of 14. Verified in desktop Chrome and at 390 × 844. The first visual pass caught covered pads and a flickering ring in the well. Rechecked both after correction, then flattened an unintended crease on the spring. Added geometry checks for the spring height, slot and exposed pad centres. npm test and node design/check.mjs passed. No reference photograph is distributed with the source.

## 13 — Supplied Pokéwalker collection

Run `node design/pack.mjs "/path/to/Pokewalker-Sprites"` with Python 3 and Pillow installed, then `node design/build.mjs`. The generated roster contains the supplied artwork and stays local. The review and board HTML files embed the roster for offline use. Without a generated roster the review falls back to the starter and two demo entries.

Mapped 664 APNG files to 493 National numbers. Kept all 93 sex pairs and 13 sets of alternate forms under their own species. Separate numbers 029 and 032 remain distinct. The unqualified 201, 412 and 413 files have blank second frames, so their first frames are held. Named forms take precedence over unqualified Base variants. Preserved separate choices where the imagery is identical.

Verified the packed starter against the original Cyndaquil, every sprite ID and both LCD frames per file with node design/check.mjs. npm test passed. Checked male and female Pikachu, transfer to the device, reopening on the same variant and Rotom Wash in Chrome at 390 × 844.

## 14 — Pokédex visual pass

Removed sprite import controls and status copy from the review picker. Kept Search, variant selection and a single confirmation button. Added a red frame, pale grid behind the sprite, a highlighted wheel row and short, reduced-motion-aware transitions. The bottom-origin opening follows [Emil Kowalski’s animation guidance](https://emilkowal.ski/ui/good-vs-great-animations).

MissingNo. uses an original LCD pattern. Search the full name or move past 001 three times in succession in the unfiltered wheel. It never joins the regular list. Verified all three pulls, transfer to the LCD, ordinary reopening, name search and Pikachu controls in Chrome on desktop and at 390 × 844. The touch layout was emulated. node design/check.mjs and npm test passed. The supplied roster stays in the local builds.

## 15 — Simplified device and Pokédex

The review opens on a larger device with two actions. The clip control appears when the rear faces the camera. Pinch or scroll to zoom, double-tap the case to reset. Keyboard shortcuts include F, Home and plus/minus. The article remains reachable through Teardown.

Tap a stationary highlighted row or the preview to select. A tap during motion stops the wheel. Removed the confirmation footer, repeated icons and header stripes. Retained search, sex and form choices, and the hidden entry.

Verified drag, rear control, clip, reset, selection and the teardown link in Chrome with desktop and 390 × 844 and 375 × 812 layouts. Tested pinch handoff with simulated pointer data only. The design build, design checks with 664 local sprites and npm test passed. The production entry remains separate.
