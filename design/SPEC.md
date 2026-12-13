# Pokéwalker · product brief

Draft for review · 13 December 2026 · baseline `b720b08`

## What exists

The standalone viewer lets a visitor turn the model over, press three physical buttons and change the artwork on a 96 × 64 LCD. The teardown has 14 stops, including four chip close-ups. The article pairs the device with a simplified single-axis sensor. The current step counter starts at 867 and changes manually. It cannot measure a real walk. Only the supplied Cyndaquil sprite ships with the page. The picker can also read a local collection.

## Design questions

1. What should someone do in the first 30 seconds?
2. Which part of the current experience breaks the illusion first?
3. Is the main destination a standalone page, an article or a phone?

## Constraints carried forward

- Keep the existing demo reachable throughout review. Reuse the hardware, LCD and gesture code in mockups so feedback concerns the actual experience.
- Preserve the user's selected companion, zoom and orientation when changing the artwork. Keep imported files on the device.
- Keep an article scrollable while a finger is over the model. Explicit controls must work without a drag. Respect reduced motion and keyboard navigation.
- Distinguish simulated steps and illustrative board geometry from measurements. Avoid implying that the model runs original firmware.
- Support a self-contained offline build. Do not require a remote service to open the core experience.

## Review process

Use the [original workflow](https://x.com/trq212/status/2132202069406994826). Record decisions here, test an isolated HTML mockup and revise the smallest interaction that fails. If the first action or the audience changes, retire the candidate and sketch a new one. Keep working hardware and tests unless the new goal invalidates them.

For each implementation milestone, identify the user action, expected response, observed test result and open concern in WORKLOG.md. Review the result against the approved mockup before expanding scope. Distinguish automated checks from browser and physical-device observations.

## Interview decisions · round one

The standalone page comes first. A visitor should be able to pick up the device, rotate it and press its buttons within the first 30 seconds. The two most important gaps are the rendered appearance and a picker that offers a real choice on first load. A technical article should contain a short, directed excerpt of the experience. The existing 14-stop explorer remains available separately.

### First-use acceptance checks

- Open with an awake LCD and a readable silhouette. No setup dialog, splash screen, account or file input should stand between a visitor and a button press.
- Drag across the shell to turn it. Release, reverse direction and return home. A rear-facing button must not fire through the housing.
- Press a button to enter the LCD menu. Move left or right, confirm with the center button and return to the walk screen. Keyboard input must follow the same path.
- Start with an empty browser profile. Change the companion without uploading anything. The preview and LCD must agree, and returning to the device must preserve the camera.
- Enter the article excerpt and advance one step at a time. A vertical gesture should still move the article. Exiting it should restore the same companion.

## Interview decisions · round two

**Finish.** A childhood device that has been used and looked after. Keep the housing intact. Let wear catch the light near the rim and three buttons. Avoid uniform noise or a distressed screen. Compare at resting size first and at an oblique angle second. The LCD must remain legible through the highlight.

**Picker.** Open from the current companion in the dock. Search the first 493 National Pokédex entries by number or name. Preserve number order. Clearly mark missing artwork and make a ready-only view available. Show the chosen companion on the LCD immediately. Two original pixel characters, Tiller and Purl, let a reviewer try the change without importing a file. They are test entries outside the numbered index. The remaining artwork is an open dependency. The prototype reads existing browser items, and additions made inside the review are temporary.

**Article.** Start with a footstep. Locate the BMA150 in the actual assembly, then show the relative motion of a suspended mass and a simplified counter responding to regular pulses. The example's third-pulse threshold is a teaching choice. It does not represent a measured firmware constant. Back and replay must work throughout. Defer the button-to-pixel and infrared-to-cartridge excerpts.

## Implementation sequence after review

1. **Shell and light.** Move the coordinate fix into the plate geometry. Compare several orientations against the reference photos. Add a front-face color regression check and verify the wear in desktop and mobile WebGL. Do not ship the alternate renderer alongside the current one.
2. **First use.** Validate that a new visitor finds the real controls unaided. Test flip, reset, keyboard selection, button feedback, reduced motion and return from the article.
3. **Companion selection.** Connect the approved number index to the existing import and persistence code. Replace provisional art as supplied. Test search, missing states, duplicates and selection restoration with fresh and populated browser profiles.
4. **Directed embed.** Extract the four panels as a configurable article component. Keep the full teardown on its own route. Test touch scrolling, focus order, replay and the distinction between simulation and measured hardware.
5. **Release.** Compare the accepted mockup with the implementation, run npm test and npm run offline, then record what was observed on a real phone separately from emulation.

## Review checkpoint

Open Review.html. First try one button, rotate and reverse the device, and choose a different companion. Follow “How it counts steps” to the counter. The next decisions are whether the wear looks plausible, whether the list should open on all numbers or ready entries, and whether the sensor-to-counter transition makes sense. Revise the prototype first if any of those fail.

## Second review

Keep the light scratches and the default flat cover. Clip swaps to a rear view with a belt hook. No visible instruction line. A down-right drag should pull either visible face down and right. A drag starting on a button must leave the LCD unchanged. Check the red shoulder at a steep angle for a continuous finish and uninterrupted black stripe.

The picker remains unchanged pending a choice between two [Nintendo DS layouts](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9dex#Nintendo_DS). HeartGold/SoulSilver puts the entry above a touch list. Black/White puts the preview to the left of a tall list. Keep number and name search in either version.

## Third review

A simplified HeartGold/SoulSilver picker pairs an LCD preview with a five-row wheel. Search by name or National number. All opens on the current Pokémon. Ready filters to usable files and original demo entries. Roll to preview, then choose Walk together to change the device. Closing cancels the preview. Descriptions remain a later experiment.

Check a slow half-row drag, a quick flick, a tap on an adjacent row and a reversal during coast. Search for 155 from 001 and compare the wheel text with the preview. Check both ends, reduced motion and selection with Enter.
