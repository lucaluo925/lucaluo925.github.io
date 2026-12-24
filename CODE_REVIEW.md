# Code review log

Append only. Newest entry at the bottom.

## 2026-11-11 · then-again/ (new interactive site) and its project page

Reviewed with `ocr delegate` (workspace mode, 20 reviewable files, default rule group). Covered: `then-again/index.html`, `then-again.html`, `projects.html`, pager edits in `fuelworth.html` and `frozen-protocol.html`. The other 15 HTML files only had the footer month changed and were checked by diff.

Fixed before commit
- Medium, performance: `then-again/index.html` redrew the full-screen noise canvas on every `resize` event. Now debounced by 180 ms.
- Low, hardening: image credit fields from Wikimedia metadata were written with `innerHTML` unescaped. They are build-time constants, but they are now escaped.

Checked and found fine
- `then-again/` keeps the site-wide `noindex, nofollow` meta.
- External links opened in a new tab carry `rel="noopener"`.
- `localStorage` and `sessionStorage` access is wrapped in try/catch, and the page renders without them.
- Audio only starts from a click handler.

Not verified
- Music playback and the volume-driven halo animation were not exercised in a real browser. The headless test browser has no MP3 decoder.

## 2026-11-11 (later) · then-again/: quiz game removed, filter machine added

Reviewed with `ocr delegate` (workspace mode). Covered `then-again/index.html`, `then-again.html`, `projects.html`.

Changed
- The keep-or-change quiz and its score were removed after user testing found them dull. `playing()` now always returns false, so the pattern and timeline pages show everything.
- New `#machine` view: applies one of four period looks (1998, 1985, 1977, 1955) to a sample scene or to a photo the visitor picks. All pixel work happens on a canvas in the browser. No upload.

Checked and found fine
- Picked files are read with `URL.createObjectURL` and only accepted when the MIME type starts with `image/`. A file that fails to decode shows a message instead of throwing.
- Working size is capped at 960 px on the long side, so a large phone photo cannot stall the pixel loops.
- Renders are coalesced through `requestAnimationFrame`.

Left as is, on purpose
- Low: object URLs for picked photos are not revoked while the photo is in use. They are released when the page closes.
- Low: dead game code (guess form handlers, score helpers) is still in the script behind `playing()`. Kept in case the game returns in another form.

Not verified
- `Save picture` was not exercised in a real browser. Inside the claude.ai artifact frame downloads are blocked, so it only works on the GitHub Pages copy.

## 2026-11-11 (night) · then-again/: darkroom workspace, linked from every case

Reviewed with `ocr delegate` (workspace mode). Covered `then-again/index.html`, `then-again.html`, `projects.html`.

Changed
- The first filter machine was replaced by a darkroom workspace: a float pipeline (exposure, halation, one film-and-print S curve per colour layer, format-scaled grain, vignette), seven looks by year, film edges for 35mm, panoramic, 6x6, 6x7 and instant, date back, split compare, histogram, and JPG export up to 2800 px.
- Every case page now renders a small preview of its own look and opens the darkroom with that look selected. The darkroom links back to the related cases.

Found and fixed during review
- High, correctness: the new per-case key `look` collided with the existing `look` field that holds the "Look closer" paragraph, so every hand-off resolved to no look and threw. Renamed the key to `lk` and added a fallback look.

Checked and found fine
- Structure follows the film-then-print idea of spektrafilm and SpektraLab (GPL-3.0). No code, profiles or LUTs from either were copied, so the licence does not attach. Credit is given on the Sources page.
- Preview render of a 1000 px frame measured at about 60 ms in headless Chrome.

Not verified
- Export at full size from a large phone photo was not timed. The test image was only 960 px wide.
- No real-browser check of the split-compare drag on touch screens.

## 2026-11-12 · then-again/: film stock colour tables from spektrafilm profiles

Reviewed with `ocr delegate` (workspace mode). Covered `then-again/index.html`, `then-again/tools/bake_luts.py`, `then-again.html`, `projects.html`.

Changed
- `tools/bake_luts.py` (new, ours): reads the spektrafilm profile JSON (CC BY-SA 4.0) and bakes twelve 33-cube lookup tables: seven negative-on-paper pairs, three slide films, two cinema negative-on-2383 pairs. It does not import or execute spektrafilm code.
- The darkroom applies a table with trilinear interpolation when a look names one, then trims contrast, colour and fade. Looks are now grouped as "By year" and "Film stocks", seventeen in total, with a slide mount frame.
- `NOTICE.md` records the licences: tables CC BY-SA 4.0, darkroom code GPL-3.0-or-later.

Known limits of the bake, stated on the site
- Illuminants are black-body approximations and the colour matching functions are an analytic fit. RGB is turned into a spectrum with three smooth bands.
- The neutral axis is pulled 75 percent of the way to grey to cancel the drift those approximations cause. This also removes some of each stock's real tint.
- No grain, halation or coupler data from the profiles is used. Those effects are still ours.

Checked and found fine
- Table lookups clamp the cell index to 31, so the +1 neighbours never read past the 33rd entry.
- If a table fails to load, the look falls back to the built-in curve instead of throwing.
- Preview render with a table measured at about 90 ms for a 1000 px frame in headless Chrome.

Not verified
- No side-by-side comparison against output from the real spektrafilm engine. Running it was not possible in the build environment.

## 2026-11-12 · then-again/: every look now starts from published numbers

Reviewed with `ocr delegate` (workspace mode). Covered 2 of 2 reviewable files: `then-again/index.html`, `then-again/tools/hald_to_lut.py`. `NOTICE.md` and the PNG tables are outside what the tool reviews.

Changed
- Instant print, Tri-X, HP5 and expired Time-Zero use tables resampled from the RawTherapee Film Simulation Collection (via cedeber/hald-clut, GPL-3.0). These tables are sRGB encoded, so the engine got a second lookup axis for them.
- Grain is a particle model with the spektrafilm default particle area, layer scales and uniformity. It acts on exposure before the film table and scales with the frame size in millimetres. Curve slope and densities per film are read from the profiles.
- Halation is three reflections with the spektrafilm strengths for each antihalation class and a 65 µm (still) or 50 µm (cinema) first width.
- VHS replaces the scan line effect: 480 lines, 2.4 MHz luma and 320 kHz chroma low pass, 4 sample chroma delay, noise levels and head switching band from ntsc-rs. Code is ours, no ntsc-rs code is used.
- Camera phone runs a real 8×8 DCT with the Annex K tables of ITU-T T.81 on a 640 px frame with 4:2:0 colour.
- Newspaper uses a 65 lpi screen at 45° with Murray-Davies dot area. Vignette is the cos⁴ law for the lens of each format.
- All presets start with exposure, contrast, warmth, colour, fade and light leak at neutral. The eye-tuned curve and tint code is gone.

Found and fixed
- High: `dkVhs` built its low pass filter with a cutoff above half the sample rate when the raster was small (thumbnails). The filter would be unstable. The cutoff is now capped at 0.45 of the sample rate.

Checked and found fine
- Table and grain indices are clamped. The DCT round trip uses an orthonormal basis, and the output is written to a clamped byte array.
- Preview render 60 to 220 ms per look at 1000 px in headless Chrome. No console errors across ten looks.

Not verified
- The upstream licence of the RawTherapee collection is not stated on its wiki page. The credit follows the GPL-3.0 licence of the repository the files came from.
- HP5 and Tri-X have no grain or halation data of their own. They use the generic spektrafilm values.
- The assumed print width for the newspaper screen (3.75 in) and the 30 mm disposable lens are our reading of typical cases.
- No comparison against real ntsc-rs or spektrafilm output.

## 2026-11-12 · then-again/: cases and darkroom joined, all sixteen faces are photographs

Reviewed with `ocr delegate` (workspace mode). Covered 1 of 1 reviewable file: `then-again/index.html`. Images are outside what the tool reviews.

Changed
- Each case now has two looks, one for each side of the card. Turning the card changes the hand-off below it, so "Today" shows today's phone look and no longer the 1955 one.
- The hand-off shows the object's own unedited photograph with that look applied. Clicking it opens the darkroom on that photograph, with the credit shown under the caption. "My photo" returns to an uploaded picture.
- The darkroom has a panel that lists what the chosen look is made of and a tone curve measured by sending a grey ramp through the engine. Both change with every preset and slider.
- Looks have their own address (`#machine/1972`). The default picture is a CC0 market photograph instead of a drawn sunset.
- The six faces that were drawings are now Wikimedia Commons photographs, credited on the Sources page.
- Each case question has a short answer. The hand-off card is no longer a black block.

Found and fixed
- Medium: the histogram counted the black film border, which put a false spike at the dark end. It now reads the picture before the frame is added.
- Medium: the canvas blocked page scrolling on touch screens at all times. It now blocks it only in compare mode.
- Medium: returning to the darkroom reset any slider changes. It now resets only when the look changes.
- Low: "VHS" was lowercased in the hand-off text. The home button text wrapped on narrow phones. The VHS counter was white on white.

Checked and found fine
- Credit text placed with `innerHTML` comes only from the site's own photo list, never from user input.
- `history.replaceState` is wrapped, so a sandboxed frame cannot break look changes.
- Sixteen case sides tested on desktop and phone sizes with no console errors.

Not verified
- "The way 1955 recorded it" applies a look to a modern photograph of the object. It is not a period photograph.
- The camera's "now" photo shows a person from behind at a museum (CC0 on Commons). Katherine and Haoyuan should confirm they are comfortable using it.
- The Moonliner photo is the later rebuilt rocket, standing in for the 1955 original.

## 2026-11-12 · then-again/: pass against model defaults

Reviewed with `ocr delegate` (workspace mode), 1 of 1 reviewable file (`then-again/index.html`). No new logic beyond string and colour changes.

Changed
- High (fact): the slide look was labelled 1968 but uses Kodachrome 64 data, a film sold from 1974. The label is now 1974 and the looks are back in year order. The drugstore print's date back moved from '04 to '08 because the UltraMax name is later than 2004.
- The default sample photo was a fruit market, the stock choice for a colour test. It is now the project's own jukebox photograph.
- The darkroom used the usual blue-black tool palette and a floating shadow under the picture. It is now a neutral warm black matching the film base colours, and the shadow is gone.
- Half of the case answers ended on a one-line slogan. Those endings were cut.
- The hand-off no longer says "the way 1955 recorded it". It names the look instead.

Kept on purpose
- Blue halftone, lime and silver come from the two reference images Haoyuan supplied. Syne and the wide mono labels follow those references and the edge print on film.
- Left rail, picture, strip of looks: the common layout for an editor. Kept because people already know where things are.

## 2026-11-12 · then-again/: spectral engine in the page, Develop and Edit, roll, export, new entrance

Reviewed with `ocr delegate` (workspace mode). Reviewable files: `then-again/index.html`, `then-again/tools/engine.js` (a readable copy of the engine that is inlined in the page), `then-again/tools/pack_profiles.py`. `data/profiles.json` is data and was checked by the parity test below.

Changed
- The film colour is no longer read from baked PNG tables. `engine.js` builds the 33³ table in the page for any film, paper and enlarger setting, from 28 spektrafilm profiles and SpektraLab's 4 black and white films, Multigrade paper and CineStill 800T.
- Develop page: film, paper, paper grade, exposure, temperature, tint, print exposure, yellow and magenta filters, grain, halation, scatter, glare, couplers. Edit page: brightness, contrast, highlights, shadows, a point curve, temperature, vibrance, saturation, vignette, hue, saturation and lightness for eight colour bands. Frame page: nine film formats, slide mount, instant print, date back.
- A roll of up to 24 photos with ratings, colour tags, per photo settings, copy and paste of settings, paste to all. Export as JPEG, PNG or WebP with quality and size, one photo or the whole roll.
- The entrance is rebuilt from the site's own photographs as two rolls of film. This is a first draft waiting for Haoyuan's choice of reference.

Verified
- Parity: tables from the JavaScript engine against the earlier Python bake for four film and paper pairs differ by at most 2 of 255 (mean under 0.05).
- Couplers leave the grey scale unchanged and raise the saturation of a red patch. More yellow filter makes the print bluer. Paper grade 00 is softer than grade 5.
- Playwright on desktop and phone sizes: every case hand-off, look addresses, film and paper changes, edit tools, formats, roll, ratings, copy and paste, PNG export. No console errors.

Found and fixed during the work
- High: the coupler correction used the corrected curves to estimate the inhibitor, which moved the grey scale. It now uses the measured curves, as spektrafilm does.
- High: the filter sliders had the wrong sign.
- Medium: viewing a negative without paper went through the neutral correction and came out as noise. The negative is now shown as it is.
- Medium: each redraw processed the photo twice. Switching photos could save the current settings into the wrong roll entry.
- Medium: thumbnails for 21 looks were built in one block and froze the page. They now fill in one at a time.

Not built (SpektraLab has these)
- RAW decoding, 16 bit TIFF, HEIF and wide gamut export, Capture One catalogs, saved catalogs and albums, the Light Table, half frame pairs, colour wheels, channel mixer, diffusion filters, saved export recipes, Chinese and Japanese interface text.

Not verified
- No comparison against real SpektraLab or spektrafilm output. Our filters are smooth dye bands and the neutral balance is found by the page, so numbers differ from theirs.
- Export at 4800 px on a phone. Batch export in Safari, which may block several downloads in a row.

## 2026-11-12 · then-again/: the entrance can be reopened

Reviewed with `ocr delegate` (workspace mode), 1 of 1 reviewable file. Small change: the entrance only showed on the first visit of a tab with no hash, so it could not be seen again. `#entrance` now opens it, and the menu has an Entrance item. `openIntro` clears the closing class so it can run more than once. Tested both paths in Playwright, no errors.

## 2026-11-12 · then-again/: two more entrance drafts for comparison

Reviewed with `ocr delegate` (workspace mode), 1 of 1 reviewable file. Adds `#entrance/countdown` (a film leader counting 5 to 1 over the eight old photographs) and `#entrance/picture` (one object full screen, the old photograph through its own look on the left of a line that follows the pointer, today's photograph on the right). `#entrance` stays the two rolls of film. All three are drafts until Haoyuan picks one; the two not chosen should then be removed. Timers and the animation loop stop when the entrance closes. Tested in Playwright, no errors.

## 2026-11-12 · then-again/: entrance settled

Reviewed with `ocr delegate` (workspace mode), 1 of 1 reviewable file. Haoyuan chose the plain entrance. The countdown and full-screen picture drafts are removed (markup, script and styles), so `#entrance/countdown` and `#entrance/picture` now open the same single entrance. The two film rolls sit level and move more slowly. Tested: entrance opens from the address and from the menu, no errors.

## 2026-11-13 · then-again/: RAW files, preflash, scan stage, four stage Develop page

Reviewed with `ocr delegate` (workspace mode). Reviewable files: `then-again/index.html`, `then-again/tools/engine.js`.

Changed
- RAW files (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2 and others by extension) open in the darkroom. Our own reader walks the file for JPEG headers, takes the largest baseline or progressive one, and turns it by the TIFF orientation tag when the preview carries no EXIF of its own. Lossless JPEG sensor data (SOF3) is skipped.
- Preflash in the engine: light through clear film base added to the paper exposure after the neutral point is found, as spektrafilm defines it. Scan stage: lens softness and a 0.7 px unsharp mask (spektrafilm's default amount 0.7 on film looks).
- The Develop page is grouped as Capture, Development, Print, Scan. Paper and grade moved under Print.

Checked
- A synthetic RAW (TIFF header with orientation 6, a small thumbnail, a false JPEG marker, a 960 × 1280 preview, trailing bytes) opens as 1280 × 960. A RAW with no preview shows a plain message and adds nothing to the roll. Files over 220 MB are refused before reading.
- Preflash lowers the print highlights and leaves the black unchanged. The earlier regression test (film, paper, grade, edit, roll, export) still passes with no console errors.

Not verified
- No real camera RAW file was available here, so each maker's format is untested. Some cameras store only a small preview (older Sony ARW is one), and the picture will then be small.
- This is not RAW development. The sensor data is not decoded. A real decoder (LibRaw compiled to WebAssembly) could not be installed in this workspace without Haoyuan's approval.
- The preflash slider range (0 to 0.05) was set by looking at the result, because spektrafilm gives no typical value.

## 2026-11-13 · then-again/: real RAW development with LibRaw

Reviewed with `ocr delegate` (workspace mode). Our change is in `then-again/index.html`. The three files under `then-again/lib/libraw/` are the unmodified build output of the npm package `libraw-wasm` 1.6.0 (ISC; LibRaw itself is LGPL-2.1 or CDDL-1.0) and were not reviewed line by line. Haoyuan approved installing it. It was installed with `--ignore-scripts`.

Changed
- A RAW file is now developed from its sensor data in a web worker: camera white balance, sRGB output with the sRGB curve, 8 bits. The library is fetched only when a RAW file is opened. Pictures wider than 6000 px are scaled to 6000.
- If the library cannot load, times out after 120 s, or cannot read the file, the earlier reader opens the camera's embedded preview instead. The caption says which of the two happened.

Checked
- The project's own sample (`example-sony.ARW`, 6240 × 4168) develops in about 5 s in headless Chromium and renders through Portra 400 with no console errors. A file LibRaw cannot read falls back to the preview reader. The worker is disposed after every file.

Not verified
- Only one real RAW file, from one Sony camera, was tested. Canon CR3 and Fujifilm X-Trans files are untested.
- The output is 8 bit and display referred, so the extra highlight range of a RAW file is not yet passed to the film engine.
- Inside the claude.ai artifact the worker may be blocked. The preview fallback covers that case but was not tested there.
- Memory on phones with large files.

## 2026-11-13 · then-again/: accidents (two photos on one frame, light leak), film data card

Reviewed with `ocr delegate` (workspace mode). Reviewable files: `then-again/index.html`, `then-again/tools/engine.js`.

Changed
- Frame page has an Accidents group. A second photo can share the frame with the first: another photo from the roll, a newly opened file (RAW included), or one of the site's eight object photographs. Its light is added to the first in linear light before the film table, as in a camera. "Film slip" moves it along the film for a partial overlap. "The same picture, slipped" gives a ghost.
- The light leak is no longer a painted orange gradient laid over the finished picture. It is extra light added before the film. Its colour comes from `SPK.leak`, which filters white light through the film's own measured base: masked colour negatives get about 1.00 / 0.41 / 0.46 for the three layers, slide and black and white film get white. The shape is seeded value noise falling off from one edge.
- Under the film picker there is now a card with the film's three measured density curves and numbers read from them (type, slope, density range, antihalation, base). The grain, halation and scatter sliders show the resulting physical value for the chosen film instead of a bare multiplier, so the numbers change from film to film.

Found and fixed
- High: a `//` comment added inside a one line block swallowed the rest of the line and broke the script. Caught by `node --check` before build.
- Medium: the first leak covered the whole frame. Falloff depth and strength were reduced.

Checked
- Second photo from each of the three sources, slip, leak on negative and slide film, and the earlier regression (film, paper, edit, roll, export): no console errors.

Not verified
- The leak's shape, depth and the 0.35 factor for slide film were set by looking. Only its colour comes from data.
- No existing open project models a partial frame overlap or a physical light leak that we could check against. Jonas Wagner's analog-film-emulator (procedural noise leaks) is the reference for the shape idea. Its licence was not confirmed and none of its code is used.

## 2026-11-23 — tower/ (Port Tower Christmas tree, gesture page)

Added
- `tower/index.html`: a single self-contained page (ASCII tower, hand gestures through the camera, Japanese announcement, gifts). Source and its own review log live outside this repo; this is the built copy.
- Carries `<meta name="robots" content="noindex">` like the rest of the site. Not linked from any other page.

Checked
- Served locally at `/tower/`: page loads with no console errors, the share link round-trips names and gifts to a second tab, a malformed link does not break the page, and with a fake camera the page enters gesture mode.

Not verified
- Real camera on the live github.io origin.
- The page loads MediaPipe Hands from cdn.jsdelivr.net at runtime; if that CDN is unreachable the page falls back to auto-play.
- No background music file is included. The page has an upload control instead.

## 2026-12-02 · then-again/: CDM feedback, citations and two text additions

Reviewed with `ocr delegate` (workspace mode). Reviewable file: `then-again/index.html`. Text only, no logic changed.

Changed
- Works cited: Jameson now cites the reading the course handed out, "Postmodernism, or The Cultural Logic of Late Capitalism", New Left Review 146 (1984), pp. 53–92, instead of the 1991 Duke book. Adorno and Horkheimer now cite the chapter "The Culture Industry" (Stanford 2002, pp. 94–136) with editor and translator. Berman unchanged.
- Camera case, third paragraph: two sentences on missing a look one never lived with, cited to Jameson 66 ("a vast collection of images").
- Argument page, last section: one sentence placing Happy Days (1974, set in the 1950s) beside the other cases.

Checked
- Page numbers against the course PDFs: Jameson excerpt runs 53–66, "novel-seeming" on 56, pastiche on 64, "collection of images" on 66. Adorno excerpt starts at 94, quotes on 95 and 97.
- `node --check` on the inline script passes. Argument, Sources and the camera case render in headless Chromium with no console errors. All 16 object photos still have title, author, licence and link in the credits table.

Not verified
- Which printing of Berman the course excerpt comes from. Its pages (14–37) match the 1982 Simon and Schuster edition already cited, but the excerpt has no copyright page.

## 2026-12-07 then-again Made by contributions line
- Change: added one <p> under "Made by" naming each member's contribution (CDM rubric asks the team to be listed with contributions). Text only, no script or style touched.
- Review: plain HTML text diff, checked by reading the diff; no logic to review. Nothing else changed.

## 2026-12-22 · then-again/: ninth case (cassette player) and its scroll page walkman/

Reviewed with `ocr delegate` (workspace mode, default rule group). Reviewable: `then-again/index.html`, `then-again/walkman/index.html`, `then-again/lib/three/LICENSE`. Images are binary and were checked by eye.

Added
- `walkman/index.html`: one long scroll page. A fixed WebGL player (three.js r171, vendored in `lib/three/`, MIT) takes a pose per section: hero opens the lid, seats the tape and closes it; close-ups; dolly into the window then crossfade to a teardown photo; year cards (CSS 3D); four-column gallery with parallax; "brought back" section; sources and picture credits. A small 3D TV sits in the bottom-left corner; clicking it opens a room with a CRT shader (bulge, colour fringe, scan lines, snow) that cycles four channels.
- The player and TV are drawn in code and carry no brand. Photos: Wikimedia Commons, each with author and licence in the page's credits table. The 1980 newspaper ad is the public-domain Duke Chronicle page.
- `index.html`: case `walkman` in CASES, EXTRA and PHOTOS; Jameson's reading lists it; "eight objects" text changed to nine; shelf hover tone uses `i%9`; case card shows a "Scroll the whole story" link when a case has `story`. The Made by line says the ninth case was added later by Haoyuan; Katherine's line about the eight cases is unchanged.

Fixed during review
- Section offsets were measured only on load and resize. Fonts and lazy images change heights, so added `document.fonts.ready` and a ResizeObserver on `main`.
- The corner TV re-rendered every frame. Throttled to about 20 fps while closed.
- Tape wobble changed playbackRate with pitch locked, so it had no audible effect. Set `preservesPitch=false` while playing.

Checked
- `node --check` on both inline scripts. Headless Chromium (SwiftShader) at 1440×900 and 390×844: every section and the TV room render; no page errors (only a missing favicon 404). Shelf shows nine objects, case 09 opens, its story link and darkroom link work, timeline/pattern/readings/sources/darkroom render.
- `?still` query turns off easing so screenshots show exact poses. Not linked anywhere.

Not verified
- Frame rate on a real phone GPU. The pixel ratio is capped at 1.25 on narrow screens.
- The TV room has no focus trap; Escape and the X button close it.
- Model years: WM-F15 and WM-41 dates conflict between sources, so they appear in the gallery without a year.

## 2026-12-22 · then-again/: one scroll page per object, course material removed

Reviewed with `ocr delegate` (workspace mode, default rule group), 16 reviewable files: `then-again/o/story.js`, `o/models.js`, `o/story.css`, nine `o/<id>/index.html` stubs, `then-again/index.html`, `then-again/walkman/index.html`, `then-again.html`, `projects.html`.

Changed
- New `o/`: one engine (`story.js`) builds each object page from a data table; each `o/<id>/index.html` only sets `data-id`. Page order: hero (pinned scroll), "In its time", "Brought back" with a three-row comparison, drag-to-compare slider (when both photos exist), darkroom hand-off, previous/next, sources and picture credits. Same marbled ground, corner buttons, halo, halftone blue and lime as the shelf.
- Hero: four objects are drawn in three.js (`models.js`: cassette player, turntable, instant camera, flip phone) and act on scroll; the other five use the shelf's turning card with one motion each (tilt, date stamp, rise, glow, drift). A corner TV with a CRT shader is on every page.
- Main site: shelf objects and old `#<id>` links go to `o/<id>/`. `#machine/<look>/<id>` opens the darkroom with that object's photo (`dkOpenFrom`). Removed the pattern, argument and readings pages, the readings data and grid, `drawPattern`, the per-case reading and question, the works cited and the course credit. All object text rewritten. Credits page: facts list kept and extended, an ownership note for product names added.
- `walkman/` is now a redirect to `o/walkman/`.
- Portfolio page `then-again.html` and `projects.html`: dropped "CDM 002", the findings section that came from the class analysis and the 8-of-8 counts; facts now say 9 objects and 4 3D models; "How it was made" says the first version was a two-person class project with Katherine Liao and that this version was rebuilt solo.

Fixed during review
- `dkOpenFrom` read `r.ok` when an object has no photo (`r` null). Guarded.
- Unused `Date` in the flip phone screen.

Checked
- `node --check` on all scripts. Headless Chromium (SwiftShader): all nine pages at 1440×900, three at 390×844, shelf click goes to the object page, `#walkman` redirects, `#machine/1977/walkman` opens the darkroom with the 1979 player photo and the 1977 preset, credits, timeline and menu render. No page errors; the only console error is the missing favicon.

Not verified
- Frame rate on real phones.
- The instant camera's print uses the 1955 rocket photo from the Tomorrowland object as its picture, by choice.

## 2026-12-22 · then-again/o/: three fixes from Haoyuan's review

- Camera, "now" side: the photo showed a person. Removed `camera-now.webp` and `raw-camera-now.webp`; the shelf card, the object page and the corner TV now use a drawing of a phone photo with grain, a light leak and a '98 date (`DRAW.phoneapp`). The compare slider is skipped when there is no "now" photo. `then-again.html` now says two of the eighteen object pictures are drawings.
- Television: scrolling did not turn the card. Cause: a CSS `filter` on the turning card flattens 3D, so the back face never showed. The glow is now a separate element behind the card.
- Flying car: removed the dashed trail line.
- The darkroom block on each object page fades in and out of the dark background over about 30vh instead of a hard edge.

Checked: headless Chromium screenshots of camera, television and flying car before and after the turn, the faded edges above and below the darkroom block, the corner TV showing the drawing, and the shelf card. `node --check` passes.

## 2026-12-22 · then-again: music keeps playing between pages

- Shelf and object pages share `sessionStorage['ta-music'] = {on, t}`, saved on play, pause and `pagehide`. On arrival a page seeks to `t` and plays. If the browser refuses sound before the first tap, the music button pulses (`.wait`) and the first pointer, key or touch anywhere resumes it.
- Checked in headless Chrome under both autoplay policies: record page → next page → shelf. With the strict policy the next object page kept playing and the shelf showed the pulsing button. The local test server has no byte-range support, so the resume position could not be checked here; GitHub Pages serves ranges.

## 2026-12-22 · then-again: brand rebuild (top bar, product modules, darkroom page), slide film fix

ocr delegate preview: 18 files reviewable (workspace), all reviewed by hand against the delegate rules. No High/Critical left open.

- Found and fixed (High, pre-existing): every slide film (Kodachrome 64, Ektachrome 100, Velvia 100, Provia 100F) came out blown out and posterised. `SPK.couple()` applied the DIR coupler shift to positive films; their curves are steep enough that `x0 = le - a` stops rising, gets clamped flat, and the coupled curve breaks. Probe: grey axis of Ektachrome with couplers 1 gave 0.95 at mid grey, with couplers 0 gave 0.27. Fix: skip the coupler model for `p.pos`. Negatives unchanged. Side effect, Low: the couplers slider now does nothing for slide films.
- Found while fixing (my own slip, fixed before commit): a `//` comment inserted into the one-line `couple()` swallowed the rest of the line and broke every negative film. Replaced with `/* */`.
- Header class renamed from `.bar` to `.topbar` because the compare sliders already use `.bar` for their handle.
- Medium, not changed: `body:has(...)` hides the bar during the intro; browsers without `:has` show the bar over the intro, which still works.
- Removed dead CSS `.dkprev` (unused since the darkroom block changed earlier).
- Checked: all 9 object pages, darkroom page, shelf, #machine, #timeline, #sources render in headless Chrome at 1300×800 and 390×844 with no console errors; music carries from an object page to the darkroom page to the app; header current-page mark and dark variant switch; corner TV hides at notes and footer.

## 2026-12-22 · then-again: one palette, sentence-case headings, scrolling home page

ocr delegate preview: 5 files reviewable, all reviewed. No High/Critical found.

- Palette: every warm black and cream (#0c0b0a, #141210, #2c2823, #efeae0, #f0ece4 and relatives) in the darkroom app CSS, darkroom page, object pages and footer mapped to one family derived from ink #0d1020 and silver #dfe2e6. Accent is lime only; mint, pink and the rainbow gradient are gone (halo rays on the "now" side are ink). Film frames drawn on canvas were left alone because they are picture content. Orange stays only in the date stamp.
- Home page now scrolls inside `#hw`: stage, list of nine objects, darkroom band, footer. `shelf.children` is still only the nine objects (the code relies on that), so the new sections are siblings, not children.
- Object pages: marble fades out after the hero (`--bgo`), white frame removed, pictures fill their frame with the photo's own ratio (tall photos get a tall frame), corner TV only shows in the hero.
- Medium, fixed: on phones the 3D object stayed on screen over the next section; it now leaves with the hero as on desktop.
- Low, fixed: footer brand overflowed at 390px.
- Checked: 9 object pages, home, darkroom page, #machine, #timeline at 1300×800 and 390×844, no console errors; music hand-off and nav test still pass.

## 2026-12-22 · then-again: music hand-off without the stutter, smoother scroll

ocr delegate preview: 6 files reviewable, all reviewed. No High/Critical found.

- Music stutter, cause found in code (Medium, fixed): on arrival the old code called play() before the saved position was set, so it played from 0:00 for a moment and then jumped; the object pages also did play → pause → play. Volume was .75 on the main page and 1 elsewhere, and every object page ran the sound through a low-pass filter, so the tone changed at each page. Now: seek first, then play at volume 0, fade in over 450 ms; fade out on clicking a link; one volume everywhere; the filter only on the walkman and record pages; the saved position is advanced by the time the page took to load.
- Not fixable without merging the pages into one document: a short gap of silence while the next page loads. It is now a dip, not a cut.
- Scroll (Medium, fixed): per-frame writes of `--bgo`, `--px/--py` and `--amp` on the root element forced a style pass over the whole page each frame; they now go on the one element that uses them and only when the value changes. Progress bar uses transform instead of width. Top bar lost its backdrop blur (it sat over the WebGL canvas). The 3D hero is drawn only while something moves and not at all after the hero; the corner TV stops drawing when hidden. Hero animation follows an eased copy of the scroll position, so wheel steps do not show as jumps.
- Could not verify here: frame rate on a real GPU (this container renders WebGL in software: 50 fps before and after on the walkman page, 60 on the console page), and the seek position (local test server has no Range support).

## 2026-12-22 · then-again: light everywhere, entrance page off

ocr delegate preview: 7 files reviewable, all reviewed. No High/Critical found.

- The dark bands are gone: footer, notes, the darkroom block on object pages, the darkroom band on the home page, the menu overlay and the whole darkroom/ page are silver or white with ink text. The top bar is light on every page except over the tool itself. Only the darkroom tool (#machine) and the corner-TV pop-up stay dark.
- Entrance page no longer opens (call removed, menu entry removed). Its markup and code are still in index.html, unused; left in place so nothing that references `intro` breaks. Low: dead code to delete later.
- `func.py` line "intro shown, bar hidden" now reports False/flex by design.

## 2026-12-22 · then-again: pages open inside the main page; type and grid pass

ocr delegate preview: 17 files reviewable, all reviewed. No High/Critical found.

- Object pages and the darkroom's own page now open in a frame inside index.html (`#o/<id>`, `#darkroom`), so the audio element is never torn down and music does not stop between pages. Direct visits to `o/<id>/` or `darkroom/` redirect to the main page, which opens them in place (`?solo` or `?still` skips this, for tests).
- Messages between frame and main page are checked for same origin and for the expected window on both sides; only three message types are accepted (`ready`, `go` with a hash string, `music`). Links inside the frame are handed to the main page; other-site links open in a new tab.
- Medium, accepted: the frame costs one extra document; a direct visit to an object URL loads the stub, then the main page, then the frame.
- Medium, fixed before commit: in the frame on phones the hero title sat on top of the picture (my own override).
- Low: walkman wow/flutter and record crackle no longer apply inside the frame, because the sound now belongs to the main page.
- Type: section headings, buttons, nav and small labels use IBM Plex Sans in normal case; Syne stays on the page title, brand and big figures. All sections share one gutter that caps content at 1200px.
- Tested: home → object → next object → darkroom page → look → back, with music playing throughout (currentTime kept advancing, never paused); 1300×800 and 390×844; no console errors.

- Same day, follow-up: CSS and JS links carry `?v=5` because a browser holding the old stylesheet showed two top bars inside the frame. Bump the number whenever these files change.

## 2026-12-22 · then-again: timeline, credits and darkroom tool restyled

ocr delegate preview: 1 file (then-again/index.html), CSS only, reviewed. No issues found. Timeline and credits lose the white card on marble and sit on plain silver at the 1200px width; headings, buttons and labels in these pages and in the darkroom tool use IBM Plex Sans in normal case. No JS changed. Checked at 1300x800 and 390x844, no console errors.

- Same day: home page cut back to one screen (stage plus a one-line footer). The object list and darkroom band added earlier were removed at the owner's request; their CSS rules remain unused in index.html (Low, dead CSS). ocr preview: 1 file, markup and CSS only, no issues.

- Same day: home footer keeps only "About this project"; the other three links repeated the top bar. Markup only, no review findings.

## 2026-12-22 · then-again: one-line footer and marbled ground on every page

ocr delegate preview: 17 files reviewable (10 are version-number bumps in stubs), all reviewed. No High/Critical found.

- The large footer (brand, three link columns, darkroom button) repeated the top bar on every page; `foot()` now returns one line: copyright and "About this project". The ownership note it carried moved into the notes block of each object page (the darkroom page already had it). Timeline and credits lost their bottom buttons for the same reason.
- Marble: object pages no longer fade it out after the hero; the darkroom page draws its own through a new shared `marble()` in chrome.js; timeline and credits are transparent over the main page's canvas. Table and "how it works" bands keep a 55% white veil so text stays readable.
- Low: `marble()` in chrome.js duplicates `drawBg()` in story.js and index.html (three copies of the same recipe). Left as is; merging them touches the main page's non-module script.
- Links bumped to `?v=6`.
- Checked at 1300×800: object page, darkroom page, timeline; navigation test passes; no console errors. Phone size not re-shot this round.

## 2026-12-22 · try/: two trial front pages for the job site (offer letter, spreadsheet)

ocr delegate preview: 2 files reviewable (try/offer/index.html, try/sheet/index.html), both reviewed. Root index.html not touched.

- High, fixed (offer): the "see it" link was appended inside a `<button>`. Firefox does not deliver clicks to links nested in buttons, so the jump would have been dead there. The reason lines are now `div role="button"` with Enter/Space handling; once filled they drop the role and stop highlighting.
- Medium, fixed (sheet): the document-level key handler swallowed Enter on a focused sheet tab (the tab never opened by keyboard), trapped Tab, and cancelled Cmd/Ctrl/Alt + arrow (browser back). It now ignores modifier chords and focused controls, and leaves Tab alone.
- Medium, fixed (sheet): `table-layout:fixed` had no table width, so the browser fell back to auto layout and the photo cell was stretched. Width is now set from the column list.
- Medium, fixed (sheet): on a phone the first selection scrolled the name and photo off screen (a merged cell wider than the window). A cell's left edge is no longer scrolled out of view; the first selection is E13 when visible, otherwise C20.
- Low, fixed: resize rebuilt the grid and reset scroll on every event; now only when the width changes, scroll kept. Pasted rich text in the letterhead is flattened to plain text. Blank buttons have labels.
- Facts checked against the existing pages and the resume record: 98.38% vs 33.09% baseline (finreason.html), 9/251, 6/39, 49 signals, 21 formulas, 73 weeks, 16 pages, 55 sources, internship months. One wording fixed: the investment-banking line said "the summer before"; both internships were in 2026.
- Not covered: no automated tests (checked by hand with Playwright at 1345 px and 390 px, Chromium only; Firefox is not installed in this container). Both pages are English only for now.
## 2026-12-22 · then-again: shorter pages, credits under About

ocr delegate preview: 17 files reviewable (10 are version bumps), all reviewed. No High/Critical found.

- Object pages: removed the one-line claim section, the big-number row and the compare slider; hero scroll length 300vh → 240vh; sources and picture credits sit in a closed `<details>`. Page height at 1300×800 went from about 9000px to about 5400px. The `k` (claim) and `n` (number) fields stay in the data, unused (Low, dead data).
- Darkroom page: only the opening and the seven looks remain; numbers, "four stages", privacy and closing sections removed; notes folded. About 5300px → 2400px.
- Credits is no longer a nav item. The same page (`#sources`) is now "About", reached from the one-line footer; its five sections are closed `<details>` rows. Medium, fixed before commit: splitting the page by headings left the `#musCredit` wrapper div open across two rows; the id now sits on the Music row itself (script hides that row if the audio fails).
- Links bumped to `?v=7`.
- Checked at 1300×800: object page, darkroom page, About (closed and one row open); navigation test passes; no console errors.

- 2026-12-22, later: top bar nav moved from the centre to sit beside the brand (the three links floated alone in the middle); the hamburger menu is hidden on desktop because it repeats the nav. CSS only, links bumped to `?v=8`. ocr preview reviewed, no findings. Checked at 1300 and 390 wide.

## 2026-12-22 · try/offer: rebuilt on the format of two real offer letters

ocr delegate preview: 1 file reviewable (try/offer/index.html, +151 −81), reviewed. No High/Critical found.

- Format taken from two public letters, read in the browser, not from memory: a 2021 JPMorgan offer letter filed as a court exhibit and Google's 2015 CFO offer letter on EDGAR. Kept: sans body, justified paragraphs, bold underlined section headings, underlined run-in label ("Salary:"), square bullets, "Sincerely," with name and title under the line, the "Acknowledged and Agreed on this __ day" block with the name printed under the signature, enclosures after the signature, an italic asterisk footnote on the employing entity, "1 of 1" at the right with a rule. No logo, name or wordmark of either company is used; the letterhead stays blank until the visitor types a name.
- "Basis for this Offer" holds the five click-to-fill lines; three end in a link to an enclosure. The firm's fields (name, salary, signature) are left empty; the name is mirrored into the letter and into the reply subject, URL-encoded.
- Low, fixed: paste into the two typed fields relied on execCommand alone; a plain-text fallback now follows it.
- All text goes in through textContent; no innerHTML in this file.
- Checked: 1345 px and 390 px in Chromium, no console errors, no horizontal scroll, keyboard fill of a line, enclosure links resolve. Not covered: Firefox and Safari, automated tests, Chinese version.
## 2026-12-22 · then-again: Apple-style interface on the marble ground

ocr delegate preview: 17 files reviewable (10 version bumps), all reviewed. No High/Critical found.

- References looked at: Apple (AirPods Max page), Linear, Sonos, Analogue top bars. Common pattern taken: one slim row on the page grid, name on the left, links and a single small filled button on the right, borderless icon glyphs, no outlined circles.
- Top bar rebuilt to that pattern: 48px, content on the 1200px grid, brand + current object name on the left, Objects / Darkroom / Timeline / About + sound glyphs + one blue pill on the right. "About" moved from the footer into the nav; footers carry only the copyright line.
- Owner then asked for Apple's look throughout, keeping only the marble. Done as an override block at the end of each stylesheet: system font stack (SF on Apple devices) replaces Syne, IBM Plex Sans and IBM Plex Mono; ink #1d1d1f, grey #6e6e73, blue #0071e3, hairline #d2d2d7; pill buttons; 18–28px radii. Lime, starbursts, sparkles, dashed arcs and thorn strokes are gone. Home is a 3×3 grid of white tiles with name and years; the hover flip to the "now" side is off there.
- Medium: these are overrides stacked on older rules, so the stylesheets now hold three generations of the same selectors. They work, but the files should be flattened in a quiet moment. The Google Fonts links are still in the HTML and now unused (Low).
- Medium, fixed before commit: on phones the tile pictures overflowed their tiles.
- Links bumped to `?v=10`. Checked at 1300×800 and 390×844: home, object page, darkroom page, darkroom tool, timeline, About; navigation and music test passes; no console errors.

## 2026-12-22 · try/offer: third pass, laid out as a plain offer-letter template

ocr delegate preview: 1 file reviewable (try/offer/index.html, modified), reviewed. No High/Critical found.

- Why: the second pass still read as a mock-up (centred name, bold headings, handwritten lines, a yellow flag). This pass follows the layout of the Google 2008 offer letter the owner sent as a picture: letterhead block at top left with small address lines, date, addressee, a "Re: Offer of Employment with …" line, then serif justified paragraphs with no headings, signature block, acceptance, enclosures.
- Not taken from it, on purpose: the company's logo, name, address and sentences. A letter on this site carrying a real employer's letterhead and addressed to the owner would be a forged offer. The firm's fields stay as yellow bracketed template fields until the visitor types in them.
- Fields: the owner's fields (position, start date, five "basis" sentences) fill on click or Enter and turn into plain text; three of them end in a link to an enclosure. The firm's fields (name, office address, salary, signer name and title) are typed by the visitor; the name is mirrored into three places and into the reply subject, URL-encoded. Handwriting is used only for the owner's signature and date.
- Low, left as is: typed input in the firm's fields is not length-limited (paste is); long text wraps. Without JavaScript the owner's fields stay as bracketed labels.
- All text goes in through textContent; no innerHTML.
- Checked: 1345 px and 390 px in Chromium, no console errors, no horizontal scroll, keyboard fill, enclosure links resolve. Not covered: Firefox, Safari, automated tests, Chinese version.

## 2026-12-22 · then-again: motion after Apple; music button no longer fills blue

ocr delegate preview: 17 files reviewable (10 version bumps), all reviewed. No High/Critical left open.

- High, fixed: the music button turned into a solid blue square when on. An old rule gave the pressed state the accent colour as its background; when the accent changed from lime to blue, the icon (also blue) vanished into it. Pressed state is now a blue glyph on no background, on every page.
- Motion added: frosted top bar (blur restored), elements rise 36px and fade in over 0.9s the first time they enter view (one shared `reveal()` in chrome.js, Apple's easing curve), pictures settle from 106% to 100%, home tiles arrive in sequence, hover lifts are slow and small, page swaps fade over 0.45s. All of it is off under reduced-motion and under `?still`.
- Medium, found in test and fixed: with a bottom margin on the observer the last elements of a page could never count as "in view" and stayed invisible; margin removed. The hero's action button and step list are excluded from the reveal because they have their own show/hide logic.
- Known limit: the reveal is a one-time entrance, not Apple's scroll-scrubbed sequences; those need per-page choreography.
- Links bumped to `?v=11`. Tested: button colours read back from the page, all reveal elements visible after scrolling an object page and the darkroom page end to end, navigation and music test, no console errors.

## 2026-12-22 · Offer letter becomes the root page; Chinese version; sheet moved to /record/

ocr delegate preview: 4 files reviewable (index.html modified, record/index.html added, try/offer and try/sheet turned into redirect stubs), all reviewed. No High/Critical found.

- index.html is now the offer letter (was the leftover record-player page). English by default, Chinese by the toggle under the sheet; the choice is kept in localStorage under the existing key `luca.lang`, read and written inside try/catch.
- Two `<section lang>` copies of the letter body, one shown at a time. Fields carry a `data-k` key: filling or typing in one language updates its twin, so switching language keeps what has been filled. The position field cycles through four roles in both languages together.
- Chinese copy has no colon, semicolon, dash or ellipsis (checked by script). `text-autospace:normal` spaces Latin text set inside Chinese; browsers without it show the text unspaced.
- Enclosure 2 now points to record/#competitions instead of book.html. book.html is not linked from the root any more; it still carries the CriterionTrace figure that was flagged earlier and is unresolved.
- record/index.html is try/sheet with `../../` paths rewritten to `../`; nothing else changed. Its one innerHTML call builds the grid from the page's own static data, no visitor input.
- try/offer/ and try/sheet/ are meta-refresh stubs so earlier links keep working.
- Low, left as is: typed input in the firm's fields is not length-limited (paste is). Without JavaScript the owner's fields stay as bracketed labels. The enclosure pages (finreason, market-entry, frozen-protocol) are still the October layout.
- Checked: Chromium at 1345 px and 390 px, both languages, no console errors, no horizontal scroll, field sync across languages, language kept on reload, all four enclosure links resolve, record page opens on the Competitions tab. Not covered: Firefox, Safari, automated tests.
## 2026-12-22 then-again 首页按 apple.com/airpods 的结构重排

范围：`then-again/index.html`（只动首页的标记、追加的一段样式、两行卡片翻页脚本，iframe 版本号 11→12）。

做了什么
- 顶栏下加一行图标导航 `.chap`（九件物件 + Darkroom + Timeline）。
- 三张整宽圆角大图 `.htile`（walkman、record、camera），左下标题和一句话，右下两个胶囊按钮 `.hp`。
- 九宫格改成透明底的对比栏样式，每格下面加 “Learn more ›”。
- 新增横向卡片行 `.know`（七个暗房效果），右下两个圆形翻页键。
- 关掉了九宫格的入场动画。

审查结论（ocr delegate preview，手工逐段看）
- High：无。
- Medium：新按钮最初叫 `.pill`，和文件里已有的 `.pill`（等宽大写标签）撞名，按钮被渲染成大写。已改名 `.hp`。
- Medium：首页高度从 1 屏变成约 5 屏（1300×800 下 4199px）。这和用户更早说的“首页不要四屏”相反，是照 AirPods 页结构的直接结果，已在回复里向用户说明，等他定。
- Low：`.olab::after` 的 “Learn more ›” 是 CSS 生成的文字，读屏不一定读到；整格本身是链接，不影响可达性。
- 已证伪：`#machine/<look>/<object>` 这种三段 hash 路由是否支持——支持，`show()` 里 `parts[2]` 传给 `dkOpenFrom(sub,from)`。

测试：1300×800 和 390×844 截图无 console error；大图按钮进暗房、卡片翻页键滚动 834px、图标导航进物件页，`shell.py` 音乐连续性仍通过。
没验证：真机 GPU 帧率；线上缓存。

## 2026-12-22 · Enclosures 1, 3 and 4 as one-page documents

ocr delegate preview: 7 files reviewable (index.html and record/index.html modified; assets/doc.css, assets/doc.js, enclosure-1.html, enclosure-3.html, enclosure-4.html added), all reviewed. No High/Critical found.

- Three new pages in the letter's paper style: a centred "Enclosure N" heading, a bordered facts table, short sections under bold underlined headings, one figures table where the page has figures, "1 of 1". English and Chinese in two `<section lang>` blocks; the footer carries a link back to the letter, links to the four enclosures and the language toggle.
- Content is restated from finreason.html, market-entry.html and frozen-protocol.html, which are left in place and untouched. Four facts come from the owner's own record rather than those pages: sole entrant, 1st of 10 teams, five competing brands in the price sample, study written in Chinese.
- The letter and the record sheet now link to the new pages. The record sheet has a link back to the letter in its title bar.
- Medium (rule: no `var`), fixed in the new file: assets/doc.js uses const/let. The inline scripts in index.html and record/index.html keep the older style of the rest of the site.
- Low, noted, not changed: the language-toggle logic exists twice (inline in index.html, and in assets/doc.js). A small inline script in the head of the four pages sets the stored language before first paint, so a Chinese reader does not see English flash.
- Open check for the owner: frozen-protocol.html is titled "A-share factor research with 21 pre-registered formulas" while its own text fixes the family at m = 61. Enclosure 4 uses only the figures in the page text.
- Checked: Chromium at 1345 px and 390 px, both languages, no console errors, no horizontal scroll, all links resolve, language kept across pages, Chinese copy free of colon, semicolon, dash and ellipsis (script). Not covered: Firefox, Safari, automated tests.
## 2026-12-22 then-again 首页换实物照片，补上 AirPods 页的两处交互

范围：`then-again/index.html`；新增 `then-again/img/cut-<id>.webp` ×9（从 `raw-<id>-then.webp` 抠出的透明底实物图，来源和授权与原图相同）。

做了什么
- 九宫格和图标导航的蓝色网点图换成实物抠图（`faceThen(c)` 在货架里改为 `img/cut-<id>.webp`；`faceThen` 本身没动，`#aThen` 还在用）。
- 三张大图改成 AirPods 页第 2、3 张那种白底卡片：抠图居中，深色标题，蓝色实心 + 蓝色描边按钮。第一张是深蓝底，Walkman 5 秒循环浮动，右上角有暂停键（对应 AirPods 第一张的循环视频和暂停键）。
- 卡片的 “+” 照 AirPods 实测做：点一下图片 0.5s 淡出、一段说明淡入，按钮 0.5s `cubic-bezier(.66,0,.2,1)` 转 45° 成 “×”。卡片从整块链接改为 `article` + `button`，说明里带一条进暗房的链接。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：大图里图片最初用 `height:100%` 放在 grid 里，百分比高度不生效，图按原始尺寸溢出压住标题。改为 flex 容器 + `max-height:100%`。
- Medium：九宫格里竖长的图（火箭、点唱机、翻盖手机）撑破卡片压住文字。给图和卡片定高 150px（手机 84px）。这一段用了多处 `!important` 去压旧规则，属于已记录的“样式层叠待压平”问题的延续。
- Low：抠图边缘。唱片只保留了转盘和唱臂，底座被模型去掉；火箭底部裁掉了 4.5% 以去掉树丛残片。
- 已证伪：AirPods 页的大图和卡片没有滚动驱动动画（页面上查不到 scroll 动画标记），所以首页不加滚动入场。

测试：1300、1024、390 三个宽度下，三张大图的图片底边都在标题上方，九格图片都在文字上方；无 JS 报错；暂停键、“+” 展开、说明里的链接、`shell.py` 音乐连续性通过。
没验证：真机 GPU；线上缓存；Safari。

## 2026-12-22 then-again 物件页也换成实物照片

范围：`then-again/o/story.js`（4 处图片路径）、`then-again/o/story.css`（末尾追加 2 条规则）、新增 `then-again/img/cut-{console,flying-car,tomorrow}-now.webp`；全部 `?v=` 从 11 升到 15（9 个物件页入口、`darkroom/index.html`、`darkroom/dr.js`、`index.html`、`story.js` 里的 import）。

做了什么
- 五个用图片做首屏的物件页（console、camera、tomorrow、television、flying-car）：首屏的“过去”一面从蓝色网点图换成 `cut-<id>.webp`，“现在”一面有照片的三个换成 `cut-<id>-now.webp`。
- 页尾上一件 / 下一件的小图换成实物抠图。
- 首屏图片的白色硬边投影改成柔和阴影。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：`.face` 是 grid 容器，图片写 `height:100%` 和 `max-height:100%` 都不生效，竖长的火箭和点唱机按原始高度溢出（1300 宽下底边到 1440px）。改为图片 `position:absolute;inset:0` + `object-fit:contain`。首页大图上一轮是同一个原因。
- Low：camera 和 television 的“现在”一面仍是原来的线描示意图（没有可用照片；television 那张按“图里不要有人”的要求早先已换成示意图）。
- Low：旧的 `<id>-then.webp`、`<id>-now.webp` 网点图文件还在仓库里，首页 `#aThen/#aNow` 的旧代码路径仍引用，没删。

测试：五个页面 1300 和 390 宽无 JS 报错；火箭、点唱机首屏图片在卡片框内（1300 宽 193–607px，390 宽 522–763px），不压标题；`shell.py` 音乐连续性通过。
没验证：真机 GPU；线上缓存；Safari。

## 2026-12-22 · Enclosures 1, 3 and 4 rewritten as numbered clauses

ocr delegate preview: 4 files reviewable (assets/doc.css, enclosure-1.html, enclosure-3.html, enclosure-4.html, all modified), reviewed. No findings.

- Why: the owner asked for contract format and found the first wording machine-like (report-style headings such as "The task" and "Two findings", a facts table on top, summary sentences). The letter itself is unchanged.
- Layout: one opening sentence, then numbered articles ("1. Definitions", Chinese "第一条 定义") with numbered clauses (1.1, 1.2) in a hanging-number grid. Defined terms are quoted where defined and capitalised after. Figures that are a list sit in one bordered table inside a clause. The facts table at the top is gone.
- Wording was checked with the sentence script from the owner's review skill: 65 English sentences, mean 10.6 words, none over 30 words, two flagged for clause markers and both read as single-clause on inspection. No dash, no "not X but Y". Chinese has no colon, semicolon, dash or ellipsis.
- The facts are the same as in the previous version; nothing new was added in this pass.
- Checked: Chromium at 1345 px and 390 px, both languages, no console errors, no horizontal scroll, links resolve. Not covered: Firefox, Safari, automated tests.
## 2026-12-22 then-again 首页第一张大图换成循环视频

范围：`then-again/index.html`（第一张大图的标记、1 条样式、暂停键脚本，iframe 版本号 15→16）；新增 `then-again/img/hero-walkman.{webm,mp4,jpg}`。

做了什么
- 用 `o/models.js` 里现成的 Walkman 3D 模型离线渲染 180 帧（1600×900，30fps，6 秒）：舱门打开、磁带进去、合上，再原路退回，首尾相接。编码成 webm（498KB）和 mp4（730KB），另存一帧做封面。渲染用的临时页面没有提交。
- 第一张大图从“深蓝底 + 抠图浮动”改为浅灰底的整幅视频，文字和按钮改回深色字、蓝色按钮，和另外两张一致。
- 暂停键现在真的控制视频；视频滚出屏幕自动暂停，滚回来时只有用户没手动暂停才继续；系统开了“减少动态效果”时不自动播放，只显示封面。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：`video.play()` 返回的 Promise 在被拦截自动播放时会 reject，三处调用都接了 `.catch`，按钮状态由 `play`/`pause` 事件同步，不会出现按钮显示“播放中”而画面不动。
- Low：`.htile.dk` 的样式和 `hfloat` 关键帧现在没有元素使用，留在样式里没删。
- Low：视频里的 Walkman 是站内自己建的模型，不是真机照片，和九宫格、物件页里的实物照片不是同一个东西。

测试：1300 和 390 宽下视频自动播放（2.5 秒时 currentTime 2.5）、点暂停后停住、滚走再滚回仍保持暂停；无 JS 报错；`shell.py` 通过。
没验证：Safari 和 iOS 的自动播放；线上缓存；真机 GPU。

## 2026-12-22 · Record sheet: Chinese version

ocr delegate preview: 1 file reviewable (record/index.html, modified), reviewed. No findings.

- Each cell may carry a Chinese value `z` beside `v`; one formula has a Chinese form `fz` because it names a sheet tab. Tab names have `nz`. The URL hash keeps the English tab name in both languages, so record/#competitions still opens the right tab.
- A language link sits at the right of the title bar. It reads and writes the shared key `luca.lang` inside try/catch, relabels the title, tabs, back link and status bar, then rebuilds the grid and restores the selected cell and scroll position.
- The grid is still built with innerHTML from the page's own static data. The patch script asserted that no Chinese value contains `<`, `>` or `&`.
- Checked: Chromium at 1345 px and 390 px, both languages, no console errors, no cell text wider than its cell in either language, hash deep link, language kept on reload. Not covered: Firefox, Safari, automated tests.
## 2026-12-22 then-again 物件页按 Apple 产品页版式重排；首页九宫格加对比行；关掉角落小电视

范围：`then-again/o/story.js`、`then-again/o/story.css`（末尾追加一段）、`then-again/index.html`；全部 `?v=` 升到 18。参照页：apple.com/airpods-pro（首屏、图片卡片行）和 apple.com/airpods（对比栏）。

做了什么
- 物件页首屏：物件居中偏上；年份和大标题在左下；右下一个磨砂胶囊，写着对应的暗房效果和 “Try the look” 按钮。去掉了 “Object 01 of 9” 和底部的 “Scroll” 提示。3D 物件的位置从右侧改到居中（`root.position.set(0, hh*.2 …)`）。
- 原来上下两段 “In its time / Brought back”（居中标题 + 整宽大图）合成一段：左对齐大标题 “1985 and 2016.”，下面一行圆角图片卡片，图下是 “**粗体小标题。** 正文”，再下一行小字是图片署名。有附图的页面卡片多于两张，可横向滑动，右下有翻页键；只有两张时翻页键隐藏。
- 角落小电视：`#tvdock`、`#tvroom` 用 CSS 隐藏，`TVDOCK=false` 让它不再每帧绘制；代码保留。来源说明里关于小电视和网点处理的句子已改成符合现状。
- 首页九宫格：每件物件下加两行 “过去 / Now: 现在”，数据是各物件页 then/now 表（`story.js` 的 `g` 字段）的前两行，复制成 `index.html` 里的 `FACTS`。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：`FACTS` 是 `story.js` 里 `g` 的副本，两处要同步改。`index.html` 是内联脚本，`story.js` 是带 DOM 副作用的模块，没法直接 import；已在 `FACTS` 上方写了来源注释。
- Medium：图片卡片统一 4:3 裁切，竖幅照片（火箭、点唱机、翻盖手机）会被裁掉上下。图片署名仍然逐张显示在卡片下方，没有因为改版丢失。
- Low：小电视里用到的图片署名还列在来源里，现在页面上看不到这些图。
- Low：`story.css` 这段覆盖用了很多 `!important`，是“样式层叠待压平”的延续。
- 已证伪：去掉 `.wide`、`.mh` 元素会不会让旧代码报错——不会，相关查询只是返回空集，九个页面无 JS 报错。

测试：九个物件页 1300 宽无报错；五个图片页首屏图片底边 519–544px，文字块顶边 645px，不重叠；四个 3D 页无报错；390 宽看了 console 和 television；首页九宫格对比行截图检查；`shell.py` 通过。
没验证：四个 3D 页在手机宽度下物件和文字是否重叠只看了 walkman；Safari；线上；真机 GPU。

## 2026-12-22 · Enclosure 3 filled in from the report; the "21 formulas" figure put back where it belongs

ocr delegate preview: 7 files reviewable (assets/doc.css, enclosure-3.html, record/index.html, frozen-protocol.html, projects.html, finreason.html, then-again.html, all modified), reviewed. No findings.

- Source check, read-only on the owner's Mac. The 16-page market study confirms 16 pages, 55 distinct source IDs, prices collected on 2026-08-19, three price bases, the 100 to 499 dollar band, seven local institutions in three cities, a 90-day plan in four stages and three budget scenarios. Enclosure 3 now states these. The client brand, the campaign name and all company names stay out of the page (checked by script).
- Corrected in Enclosure 3: the earlier text said the densest price band was measured over "five competing brands". The report says it is the brand's own products that are densest in that band. That sentence and the "Sample" definition are gone.
- "21 predeclared formulas" comes from the alpha research framework's small-sample diagnostic (10 CSI 300 stocks, daily data 2024-12 to 2026-08), per the owner's own portfolio note. It is not a figure of the frozen-protocol paper, whose family is fixed at 61 tests. Fixed in two places: the title on four older pages now reads "Frozen protocol for A-share factor research"; the record sheet's Projects tab lists the two as separate rows, and only the paper row links to Enclosure 4.
- assets/doc.css: two table variants (text in both columns; a wider figure column).
- Checked: Chromium at 1345 px and 390 px, both languages, no console errors, no horizontal scroll, links resolve. Wording script: 79 English sentences, none over 30 words. Not covered: Firefox, Safari, automated tests.
## 2026-12-22 then-again 视频只放进去不拿出来；前后对比图去掉拖柄并防误触；竖幅照片不裁切

范围：`then-again/o/chrome.js`（新增 `compare()`）、`o/chrome.css`、`o/story.js`、`o/story.css`、`darkroom/dr.js`、`index.html`、`img/hero-walkman.{webm,mp4,jpg}`；全部 `?v=` 升到 19。

做了什么
- 首页视频重渲染：前 3.2 秒磁带放进去、舱门合上，后 6 秒机身轻微摆动、带盘转动。去掉 `loop`，播完后跳回 3.2 秒只重复后半段，所以不会再出现“拿出来”。编码时在 3.2 秒强制了关键帧。
- 前后对比图（九个物件页底部一张、暗房介绍页首屏一张和七张卡片各一张）：中间的竖线和圆形拖柄不再显示；改为直接按住图片左右拖。防误触规则在 `compare()` 里：点一下不动；手指先上下移动超过 10px 就放弃，让页面正常滚动；横向移动超过 10px 且明显大于纵向（1.5 倍）才开始拖；拖动是相对位移，不会跳到手指位置。隐藏的 range 输入框保留给键盘方向键，聚焦时图片有蓝色外框。
- 物件页图片卡片：竖幅照片改为完整显示（`object-fit:contain`），不再裁掉上下。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：暗房介绍页首屏的对比图有自动来回演示，`compare()` 内部记的位置和它不同步，按下时会从 50% 跳。已在 `pointerdown` 时先读当前 `--x`。
- Medium：视频“跳回 3.2 秒”依赖服务器支持 Range 请求。不支持时浏览器会从头播，也就是会再看到一次放进去，但不会出现倒放。GitHub Pages 支持 Range。
- Low：去掉拖柄后，第一次看到的人没有“可以拖”的视觉提示，只有鼠标变成抓手和左右两个标签。
- 已证伪：本地 `python -m http.server` 下视频播完回到 0 而不是 3.2——是本地服务器不支持 Range 导致的，换 RangeHTTPServer 后播完 1.2 秒时 currentTime 为 4.2，逻辑正确。

测试：物件页和暗房页各测一张对比图——点击后仍是 50%，纵向拖 60px 后仍是 50%，横向拖四分之一宽后到 72.5%，拖柄 `display:none`；14 个页面 × 2 个宽度无 JS 报错、无横向溢出；四个 3D 页 390 宽截图物件和文字不重叠；`shell.py` 通过。
没验证：真手机触摸（只用鼠标事件模拟）；Safari；线上；真机 GPU。

## 2026-12-22 then-again 用户说“没改”：视频被浏览器缓存；卡片行补上用手拖动和防误触

范围：`then-again/index.html`、`o/chrome.js`（新增 `dragScroll()`）、`o/chrome.css`、`o/story.js`；视频三个文件改名为 `img/hero-walkman-2.*`；全部 `?v=` 升到 20。

排查（在用户自己的 Chrome 里打开线上站）
- 物件页：新版式和无拖柄的对比图都已生效。
- 首页视频：页面脚本是新的（`loop=false`），但 `video.duration` 是 6 秒，也就是旧文件。原因是上一轮新视频沿用了旧文件名 `hero-walkman.webm`，浏览器直接用缓存。更糟的是新脚本播完会跳回 3.2 秒，在旧视频里那正是“磁带往外拿”的一段，所以用户看到的仍然是放进去又拿出来。
- 修法：视频文件改名，URL 变了就一定重新下载。以后替换图片、视频这类不带 `?v=` 的资源，一律改文件名。

另外补做
- 上一轮把“最下面那个可以用手滑的”只理解成物件页底部的前后对比图。首页最下面其实是横向卡片行，这句话也可能指它，所以这次两种都做了：首页卡片行和物件页图片行可以用鼠标按住左右拖（触屏本来就能滑）；拖动超过 8px 后松手不会触发卡片上的 “+” 或链接；没有滚动条；拖动时暂时关掉吸附，松手后吸附到最近一张。

审查结论（ocr delegate preview，手工看）
- High：上一轮的视频缓存问题属于发布失误，已按上面修掉。
- Medium：`dragScroll()` 在 `index.html`（内联脚本）和 `o/chrome.js`（模块）各有一份，内容相同，改的时候要两处一起改。
- Low：鼠标拖动距离不到半张卡片时，松手会吸附回原位，看起来像“没拖动”。这是吸附的正常结果。

测试：视频 `duration` 9.2 秒、地址为 `hero-walkman-2.webm`；首页卡片行从 “+” 按钮上起手横拖 300px，滚动 50→442，没有卡片被展开，之后单击 “+” 正常展开；物件页图片行横拖 450px 后滚动并吸附；`shell.py` 通过。
没验证：推送后的线上页面要等 Pages 部署和 10 分钟的 HTML 缓存过期后才能确认；真手机触摸；Safari。

## 2026-12-22 then-again 物件页和暗房页加 Apple 产品页那样的本页导航条；暗房介绍页首屏和效果卡片按同一套重做

范围：`o/chrome.css`（卡片行和本页导航条的共用样式）、`o/story.js`、`o/story.css`、`darkroom/dr.js`、`darkroom/dr.css`、`index.html`；全部 `?v=` 升到 22。参照：apple.com/airpods-pro。

做了什么
- 本页导航条 `.lnav`：贴在站点顶栏下面，52px 高，磨砂底。左边是当前页名字（物件标题或 “Darkroom”），右边是本页的几个段落链接和唯一的蓝色按钮（物件页 “Try the look”，暗房页 “Open the darkroom”）。手机上只留名字和蓝色按钮。
- 站点顶栏：进入物件页或暗房页时隐藏顶栏里那颗蓝色 “Open the darkroom”（`.topbar.insub .cta`），避免同屏两颗一样的按钮；顶栏里物件标题的面包屑不再显示，由本页导航条承担。
- 暗房介绍页首屏：对比图居中，“The darkroom / Seven years. One photo.” 在左下，右下磨砂胶囊 “Free, in your browser / Open the darkroom”。原来的说明段落和 “See the looks” 按钮去掉。
- 暗房介绍页的七个效果：从白色卡片网格改成和首页同一套灰色圆角卡片行，“+” 展开说明、出处物件和 “Open this look”；最后一张是 “Your own photo”。卡片行可用手拖，带防误触。卡片下方保留一行说明和来源脚注。
- 卡片行样式从 `index.html` 内联抽了一份到 `o/chrome.css` 给暗房页用。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：卡片行样式现在 `index.html` 内联一份、`o/chrome.css` 一份。首页没有加载 `chrome.css`，所以不冲突，但改样式要两处一起改。
- Medium：物件页左下标题和右下胶囊在窄桌面宽度会顶到一起。给标题块加了 `max-width: calc(100% - 2*gut - 360px)`（暗房页 440px），1300 / 1024 / 390 三个宽度下检测不相交。
- Low：暗房介绍页每张卡片里原来的 “Before” 切换按钮随网格一起去掉了，卡片上现在只看得到处理后的图；前后对比只在首屏那一张上。
- Low：测试脚本 `shell.py` 里点击 “Open this look” 的选择器随改版更新。

测试：15 个页面 × 3 个宽度无 JS 报错、无横向溢出、标题不压胶囊；进入物件页后顶栏蓝色按钮隐藏、回首页恢复；本页导航条的段落链接能滚动到对应位置且不改变外层地址；`shell.py` 全部步骤通过。
没验证：线上；真手机触摸；Safari；真机 GPU。

## 2026-12-22 then-again 暗房工具改成浅色；工具里的对比也去掉拖柄并防误触；时间线和 About 小修

范围：`then-again/index.html`（样式末尾追加一段、工具对比拖动的脚本、两句时间线文字、`navMark`），`?embed&v=` 升到 23。

做了什么
- 暗房工具（`#machine`）从深色改成和全站一致的浅色：页面底 #f5f5f7，左侧面板白色，照片区 #e8e8ed，边线 #d2d2d7，文字深灰。做法是用脚本读出所有 `.dk*` 规则里的 22 种颜色，按属性（文字 / 背景 / 边线）和明度映射成浅色，生成 39 条覆盖规则追加在样式末尾。曲线图、直方图、色表图这几块画布保持深色底，因为它们的线条是在 JS 里用浅色画的。
- 进工具时顶栏不再变深色。
- 工具里的 “Compare”：去掉中间竖线和圆形拖柄，改为按住照片左右拖；点一下不动，上下移动不动，横向超过 10px 且明显大于纵向才开始，相对位移。修了一处我自己引入的问题：`pointerup` 只清了 `drag` 没清起点，鼠标松开后再移动会继续拖，已统一走 `dkEnd`。
- 时间线：说明文字原来写 “blue dot / green dot”，但两种点现在都是蓝色，改成 “first dot / second dot”；行分隔线从 1.5px 黑线改成细灰线，悬停高亮从黄绿色改成浅灰。
- About 和时间线里的链接改成蓝色、不带下划线，悬停才出现下划线。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：浅色覆盖是生成的，原来的深色规则还留在前面，样式层叠又多了一层。压平时应以这段为准，把前面的深色值删掉。
- Medium：自动映射后有三类文字对比度不够，已逐个修：蓝底按钮和选中页签上的深色字（改白）、“The story behind it” 的蓝色小标签（改白）、“What this look is made of” 数据值的白字落在浅灰底上（改深灰）。用脚本扫了一遍工具里“浅色字 + 浅色底”和“深色字 + 蓝底”的组合，现在只剩蓝底白字。
- Low：工具里几块深色画布在浅色面板里是深色小窗，和周围不完全一致。

测试：工具对比——点击后 0.5 不变，纵向拖 70px 不变，横向拖 20% 宽变为 0.65，松开后再移动鼠标保持 0.65；9 个地址 × 2 个宽度无 JS 报错、无横向溢出；`shell.py` 通过。
没验证：工具的 Edit / Frame 两个页签只看了截图，没逐个控件操作；导出功能没重测；线上；真手机；Safari。

## 2026-12-22 作品集站试做页：行情板（try/board/）

范围：新增 `try/board/index.html`，单文件，样式和脚本都内联，不引用任何外部资源。别的文件没动。

做了什么
- 照电脑版看盘软件做的黑底行情页：左边报价表，右边个股盘口（现价、今开最高最低昨收、总手现手、涨停跌停、分时图、成交明细、买入卖出）。手机宽度下拆成两层，点一行进个股页。
- 规则：发行价 10.00，每个访客 100 手额度，买 1 手涨 0.01，卖 1 手跌 0.01，只能卖自己持有的，涨跌停按昨收的 10% 四舍五入到分。日界线和显示时间都用北京时间。
- 成交记录只存在访客自己浏览器的 localStorage（键 `luca.board.tape.v0`），这是试做页的做法。正式版要改成读写他自己 Cloudflare 上的接口。
- 上板的是线上能直接打开的四个作品。FuelWorth、FairShare、3D 选座三行标成待上市，不能点。
- 键盘：直接敲代码、拼音首字母或英文名弹出查找框，回车跳转；上下键和翻页键换股。
- 中英切换沿用全站的 `luca.lang`。带 noindex。没有 Kaggle 链接，没有指向 `desk/` 的链接。

审查结论（ocr delegate preview，1 个文件，手工看）
- High：无。
- Medium：现在的行情是单机的。每个访客只看得到自己的成交，接上线上接口之前不能当成真实行情对外说。
- Medium：成交价存的是成交后的绝对价格，排序靠本机时钟。本机时间被改过或两个标签页几乎同时下单时，重放顺序可能和实际顺序不一致。正式版要由服务端给时间戳并计算价格。
- Medium：电脑宽度下，焦点不在输入框时敲字母或数字会被查找框接走。键盘用户按到字母键会弹出查找框，按 Esc 关闭。
- Low：报价表的行是可聚焦的 `tr`，不是原生链接，读屏软件只能读到表格内容，读不到“可点击”。
- Low：三行待上市属于占位，等三个作品上线后换成正常行。
- 已修：localStorage 里的成交记录原先只查类型，NaN 和小数手数能混进来。现在要求时间有限、价格和手数是正整数、代码在上市名单里，不合格的整条丢掉。
- 已证伪：有一次手机截图出来是英文而且没有成交记录，怀疑 localStorage 没存住。那次是用 `file://` 打开的。改用本地 http 服务后连跑 4 次都正常，`file://` 再跑也没复现。线上是 https，不受影响。

测试（Chromium，本地 http 服务，脚本在仓库外）
- 规则：新票全仓 100 手后 11.00、+10.00%，买入键变成涨停并禁用，可用为 0；卖 40 手后 10.60；另一只票买 25 再卖光回到 10.00；四只票 10.60、10.12、10.07、10.00 时综指 1019.75。
- 界面：1345 宽和 390 宽都没有脚本报错、没有横向滚动；手机上买入键在首屏内，返回后回到列表且地址栏不带 #；查找框敲 pol 回车选中 000004；按涨幅排序、持仓分页正常；切到中文后刷新仍是中文，价格还在。
- 存储：写入 NaN、缺字段、未知代码、小数手数各一条加一条正常记录，只有正常那条生效；存储内容不是 JSON 时页面照常打开。
没验证：Firefox、Safari、真手机触摸、读屏软件。仓库里没有自动化测试。
## 2026-12-22 then-again 物件页图片行改成 Apple “highlights” 那样自动翻页的图集

范围：`then-again/o/story.js`、`o/story.css`、`o/chrome.css`、`index.html`（各加一条 `scroll-padding-left`）；全部 `?v=` 升到 25。参照：apple.com/airpods-pro 的 “Get the highlights”。

做了什么
- 每张图变成一整张宽幻灯片（最宽 1000px，圆角 28px，浅灰底）：文字在幻灯片上部（粗体小标题接正文，下面一行小字署名），图片占下半部。非当前幻灯片半透明。
- 幻灯片下方：一个胶囊里放圆点，当前那一颗拉长并有 5 秒进度条；旁边一个圆形暂停 / 播放键。每 5 秒自动翻到下一张，到最后一张回第一张。
- 不自动翻的情况：图集不在视口内；按了暂停；手指或鼠标正按在图集上；系统开了“减少动态效果”；只有一张图。
- 仍然可以用手拖，圆点可以点。原来的左右翻页键去掉。
- 修了一处旧问题：横向行带吸附时第一张会贴到屏幕最左边、盖住左边距（`scrollLeft` 初始是 65 而不是 0）。给 `.srow` 和 `.krow` 加了 `scroll-padding-left`。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：自动翻页用 `setTimeout` 加 CSS 进度动画两套计时，靠每次 `arm()` 一起重置保持同步；暂停后再播放是从头计 5 秒，不是接着走。
- Medium：正文是整段文字放进 24px 粗体，四五行，比 Apple 的一句话标题长。内容没删，只是换了位置。
- Low：`.spad` 样式和 `reveal()` 里的旧选择器成了无用代码。

测试：walkman 页 1300 和 390 宽——开始在第 1 张，5.6 秒后到第 2 张，暂停后再等 5.6 秒不动，点第 1 个圆点回到第 1 张；九个物件页 × 2 个宽度无 JS 报错、无横向溢出、第一张左边对齐页面边距；首页卡片行初始 `scrollLeft` 为 0；`shell.py` 通过。
没验证：线上；真手机；Safari。

## 2026-12-22 then-again 图集文字缩成一行标题加正文；页脚改成法律行；首页视频加地面和阴影

范围：`o/story.js`、`o/story.css`、`o/chrome.js`（`foot()`）、`o/chrome.css`、`darkroom/dr.js`、`index.html`；视频文件改名为 `img/hero-walkman-3.*`（旧的 `-2` 删除）；全部 `?v=` 升到 27。

做了什么
- 图集幻灯片的文字：原来整段正文都是 24px 粗体，现在拆成一行粗体标题（`h3`，28px）加一段 17px 灰色正文，接近 Apple highlights 一张一句话的比例。内容没删。
- 页脚：全站统一成 Apple 的法律行样式——12px 灰字，上方一条细线，左边 “Copyright © 2026 Haoyuan Luo. Design, code and text.”，右边只有一个 “About” 链接（符合“底部只留一个 About”）。
- 首页视频重渲染：镜头略微俯视，加了地面分界和物件脚下的柔和阴影，阴影随机身起伏变淡。动作不变（放进去、合上、播放，后半段循环）。视频在卡片里上移了 13%，标题不再压到机身。
- 暗房介绍页：把通知外壳“已就绪”的调用挪到画大理石底之前，减少从工具返回时的空白时间。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：再次替换视频时按上次的教训改了文件名（`-3`），没有沿用旧名。
- Low：页脚样式用 `!important` 压了两处旧规则（`chrome.css` 第 27、86 行附近的 `footer.site`）。
- Low：`.hvid` 用 `top:-13%; height:113%` 上移，画面比原来多裁掉一点左右两边。

测试：首页视频时长 9.2 秒、文件名为 `hero-walkman-3.webm`、自动播放；15 个地址 × 2 个宽度无 JS 报错、无横向溢出；`shell.py` 通过；首页首屏、图集、页脚截图检查。
没验证：返回暗房页的等待时间是否真的变短（无头浏览器里是软件渲染，不代表真机）；线上；真手机；Safari。

## 2026-12-22 行情板改成模拟盘（try/board/）

起因：用户说上一版“可玩性不够、界面太简陋”。上一版只有买入加一分、卖出减一分，没有对手，不点就不动。这次整页重写，仍是单文件。

做了什么
- 一个交易日压成三分钟，按 09:30 到 11:30、13:00 到 15:00 走钟。页面打开就开盘，切到别的标签页时暂停。
- 每只票有真的限价委托簿。几类机器人交易员挂单、撤单、吃单，买卖五档、逐笔成交、外盘内盘、委比都是撮合出来的。访客的单子进同一个簿子，大单会吃掉几档，有冲击成本。
- 公告用各作品页面上已有的事实写，一天每只票一到两条。公告一出先有一波抢买，随后大部分涨幅回落。
- 点“打开”去看作品，回来会收到一条调研纪要，内容是这只票下一条公告。
- 账户：10 万起步，佣金万三，卖出另收千分之零点五印花税，当天买的当天能卖。收盘弹交割单，列收益、综指和超额，持仓和价格带到下一个交易日。
- 界面：报价表、综指分时、个股分时和日 K、公告栏、盘口、逐笔、下单区。手机首屏是报价表加综指分时加公告。
- 三只待上市的票可以申购，发一个 8 位配号，存在本机。摇号要等作品真上线那天才做，现在只有配号。
- 地址带 `?speed=N` 可以加速，带 `?debug` 会把内部状态挂到 `window.__board`，都只用于测试。

审查结论（ocr delegate preview，1 个文件，手工看）
- High：无。
- Medium：价格是模拟出来的，不代表任何真实成交。电脑和手机上都标了“模拟盘”。上一版记的“成交存 Cloudflare”现在没有可存的真实成交，接口要等确定存什么（比如每天的交割单）再做。
- Medium：当天买的当天能卖，和真实 A 股的 T+1 不一样。三分钟一个交易日里按 T+1 就没法卖，所以没照搬。
- Medium：交易日进行到一半刷新页面，当天的买卖不保留，账户回到上一个收盘时的样子。存储里只放收盘后的账户。
- Low：第一天日 K 只有一根。
- Low：申购之后没有后续，直到作品上线。
- Low：键盘查找框仍然会在焦点不在输入框时接走字母和数字键。
- 已修：机器人只往外侧补单，买一卖一之间的缺口没人填，价差中位数到过 15 个价位。加了补缺口的做市步骤后中位数 1 个价位。
- 已修：情绪反转后原来那一侧的大单一直挂着，价格被顶住不回落。现在逆势一侧靠前三档的挂单会按比例撤掉。
- 已修：公告的涨幅没消化完就收盘时，剩下的部分被当成永久涨幅，60 天里价格平均每天涨 0.5%。现在没消化完的部分隔夜扣掉，公允价值跨日保留。
- 已修：申购时会把交易日进行中的账户写进存储。现在只改存储里的配号。
- 已修：存储里的收盘价和持仓手数原先没有上限，现在限在合理范围内，超出的丢掉。

测试（Chromium，本地 http 服务，脚本在仓库外）
- 60 个模拟交易日：日涨跌均值 +0.10%、标准差 2.37%、最大 +7.34%、最小 -5.26%，没有超过涨跌停；买卖盘没有出现过倒挂，价差中位数 1 个价位；每只票日成交约 3100 手。公告后 30 个 tick 涨幅中位数 +3.33%，240 个 tick 后回到 +1.16%。
- 页面：1440 宽和 390 宽没有脚本报错和横向滚动；买 10 手再卖 10 手亏约 30 到 40 元；点“打开”后公告栏出现一条调研纪要；申购后那一行显示配号；连跑 4 个交易日，交割单和下一日都正常，存储里是第 5 日、每只票 4 根日 K。
- 存储：不是 JSON、现金为负、手数是小数、收盘价不是数字时页面都能正常打开并回到默认账户或丢掉坏字段。
没验证：Firefox、Safari、真手机触摸、读屏软件、低配手机上的流畅度。仓库里没有自动化测试。

## 2026-12-22 行情板：报价表在 1345 宽的窗口里被切掉一列

范围：`try/board/index.html`，只动样式和报价表的列类名。

- 现象：在用户自己的 Chrome 里打开线上版（窗口 1345 宽），报价表比左栏宽，最后一列被切，表格下面出现一条白色横向滚动条。本地只在 1440 宽测过，没发现。
- 改法：三栏布局里左栏最小宽度定为 560，三栏的起点从 1100 提到 1300；单元格内边距和最小宽度各收一点；720 到 899 宽时隐藏买价卖价两列，720 到 779 再隐藏涨跌一列；滚动条改成深色细条，报价表不再横向滚动。
- 审查结论（ocr delegate preview，1 个文件，手工看）：High 无，Medium 无。Low：断点现在有四个（720、780、900、1300），以后加列要一起改。
- 测试：1920、1345、1300、1299、1100、900、899、780、779、720、719、390 十二个宽度，中英文各一遍，页面和报价表都没有横向溢出，没有脚本报错。整页检查脚本重跑通过。

## 2026-12-22 行情板：每个交易日开盘发一条规则公告

范围：`try/board/index.html`。

- 起因：用户自己打开后问“怎么玩”，随后要求加一条公告告诉别人玩法。
- 做法：公告栏最下面固定有一条 09:30 的“交易所 模拟盘交易规则”，五行，中英文各一份。它是当天第一条公告，新的公告和成交记录排在它上面。原来的“今日暂无公告”空状态用不到了，连同文案一起删掉。
- 措辞不提“左边”“右下角”这类位置，因为手机版的布局不一样。
- 审查结论（ocr delegate preview，1 个文件，手工看）：High 无，Medium 无。Low：规则每个交易日都会出现，老访客每天都会再看到一次。
- 测试：1345 宽和 390 宽、中英文各一遍，规则五行都在、没有被截断、没有横向溢出、没有脚本报错；下一笔单后成交记录排在规则上面；切换语言后规则跟着换。手机中文版首屏能看全五行，英文版最后两行要往下滑。整页检查脚本重跑通过。
## 2026-12-22 then-again 首页第二张大图也做成视频；顶部图标行改成单色线条图标

范围：`then-again/index.html`；新增 `img/hero-instant-2.{webm,mp4,jpg}`；`?embed&v=` 升到 28。参照：apple.com/airpods（第二张大图是只播一次的视频；顶部一行是单色线条图标）。

做了什么
- 第二张大图（拍立得）从静态抠图换成 5 秒视频：相机吐出相纸，画面显影。只播一次；滚出屏幕后再滚回来会从头再播；右上角按钮播完后变成“再播一次”。和第一张用同一套地面、阴影和镜头。
- 两段视频的控制代码合并成一段：有 `data-tail` 的（第一张）播完只循环后半段，没有的（第二张）播一次。
- 离线渲染页补了一个可步进的假时钟。拍立得模型的显影是按 `performance.now()` 计时的，不换时钟的话逐帧渲染时显影不会前进。渲染页放在仓库外，只在渲染时复制进来，没有提交。
- 顶部图标行：九件物件从彩色实物小图换成自己画的单色线条图标（40×32，1.5px 线宽），悬停变蓝。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：第一版拍立得视频里相机太大，相纸压到了标题。重渲染为更小、更靠上的构图，并把这张视频在卡片里的上移量从 13% 调成 9%，相机顶部不再被裁。
- Low：拍立得视频开头一秒相机从左侧滑到中间，脚下阴影没有跟着移动。
- Low：线条图标是手写路径，只求认得出，没有按实物比例画。

测试：第一张视频自动播放、时长 9.2 秒；第二张滚入视口后开始，5 秒后 `ended`，点按钮从头再播，滚走后暂停；1300 / 1024 / 390 三个宽度无 JS 报错、无横向溢出；`shell.py` 通过。
没验证：线上（这一轮 Chrome 连接断了）；真手机；Safari 自动播放。

## 2026-12-22 行情板：试玩页签、明略上板、PolicyOS 文案对齐线上

范围：`try/board/index.html`。

做了什么
- 分时和日 K 旁边多一个“试玩”页签，把作品本身用 iframe 放进中间一栏，公告栏缩到下面。打开试玩就算调研，公告栏会收到这只票下一条公告的调研纪要。离开页签、换到没有试玩的票、手机上返回列表时，iframe 会被移除，作品里的声音跟着停。
- 三只票有试玩：暗房用 `then-again/#machine`（暗房工具本身），港塔圣诞树用 `tower/`，PolicyOS 用线上地址。
- 明略作为第 8 只票上板，状态是待上市，可以申购。
- 规则公告第 4 条改成“点试玩或打开”。

审查结论（ocr delegate preview，1 个文件，手工看）
- High：无。
- Medium：说唱人格没有试玩。sbti-rap.com 返回 `X-Frame-Options: DENY`，浏览器不允许别的页面嵌它。要嵌得在那个站的服务器上放开，这里改不了。
- Medium：暗房的试玩地址依赖 then-again 首页里的 `#machine` 锚点。另一条线在改 then-again，锚点改名后试玩会停在首页而不是工具。
- Medium：PolicyOS 的简介和公告原来写“12 个国家和地区、13 条采集管线”，取自站内旧页 `policyos.html`。线上应用首页现在写的是“11 countries、13 official government sources”。行情板已改成和线上一致，旧页没动，两处现在不一致，等用户确认哪个对。
- Low：港塔圣诞树在 iframe 里开不了摄像头，页面自己会改成自动播放，这是它原有的逻辑。
- Low：明略的英文名 Minglue 是音译，不是用户定的名字。
- 已修：新加的状态变量叫 `frame`，和画图用的函数重名，整页脚本不执行、报价表是空的。改名为 `stage`。
- 已修：手机上试玩框只有 110 高。电脑版给试玩框的伸缩规则在手机的纵向布局里把它压到了最小高度，手机上改回固定高度后是 515。

测试：1345 宽下，暗房有三个页签、说唱人格只有两个；点试玩后 iframe 地址正确、大小 468×529、公告栏出现调研纪要；行情继续跳动时 iframe 没有被重建；切到说唱人格和切回分时后 iframe 都被移除，分时图恢复。390 宽下试玩框 390×515，返回列表后 iframe 被移除。两个宽度都没有脚本报错和横向溢出，原有的整页检查脚本重跑通过。
没验证：iframe 里的作品在真手机上能不能正常操作；Safari 对跨站 iframe 的限制；PolicyOS 在 iframe 里登录之类的深层功能。
## 2026-12-22 then-again 首页按 apple.com/airpods 的实测尺寸逐项对齐

范围：`then-again/index.html`（样式末尾追加一段、加一行 ribbon 文案），`o/story.css`、`o/chrome.css`（章节标题和间距）；全部 `?v=` 升到 30。

实测（用户 Chrome，窗口宽 1345）和对应改动
| 项目 | Apple | 改前 | 改后 |
|---|---|---|---|
| 图标行高度 / 图标 / 文字 | 132px / 56×56 / 12px | 约 90px / 44×36 / 12px | 132px / 56×56 / 12px |
| 图标行下的提示行 | 46px 高，14px 居中文字加蓝色链接 | 没有 | 新增一行，文案指向暗房 |
| 大图卡片左右边距 / 间距 / 圆角 | 30px / 30px / 18px | 12px / 12px / 28px | 30px / 30px / 18px |
| 大图卡片高度 | 756px 固定 | min(86vh,780px) | 756px（735px 以上），手机 600px 以内 |
| 大图标题 | 80px / 84px，600，-1.2px | 最大 64px | 最大 80px，行高 1.05，-0.015em |
| 副标题 / 小字 | 21px 600 / 17px 400 | 21px 400 / 14px | 21px 600 / 17px 400 |
| 文字和按钮离卡片边 | 左 48px，下约 50px，右 48px | 按视口比例 | 左 48px，下 52px，右 48px |
| 章节标题 | 64px / 68px，600，居中 | 最大 56px | 最大 64px，居中 |
| 章节上下间距 | 100–150px | 约 60–120px | 100 / 150px |
| 对比行文字 | 14px / 18px | 12px | 14px / 18px |
| 卡片内边距 / 小标题 / 标题 | 32px / 17px 600 / 28px 600 | 28px / 14px / 21–28px | 32px / 17px 600 / 28px 600 |
| 页脚文字颜色 | rgba(0,0,0,.56) | #6e6e73 | rgba(0,0,0,.56) |

没有照搬的
- 顶栏高度 Apple 是 44px，这里是 48px。物件页的第二条导航、内嵌页的定位都按 48 算的，改它要动三个文件，这一轮没动。
- 大图标题 Apple 的产品名很短，80px 一行放得下。这里三个标题在 1345 宽时一行，更窄时按 6vw 缩小。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：第三张大图标题放大到 80px 后一度折成两行压住图片。原因是文字框上限 900px 不够，改成 82% / 1120px，并把图片区下边界从 34% 提到 36%。1345 和 1024 两个宽度下标题一行，图片底边到标题顶有 62–86px。
- Low：`.kh h2` 的居中被一条更早的规则压住，用了 `!important`。

测试：15 个地址 × 3 个宽度（1345、1024、390）无 JS 报错、无横向溢出；首页三张大图逐张截图；`shell.py` 通过。
没验证：线上；真手机；Safari。

## 2026-12-22 then-again 补：子页面的缓存版本号漏升

上一条提交改了 `o/story.css` 和 `o/chrome.css`，但九个物件页入口、`darkroom/index.html`、`story.js`、`dr.js` 里的 `?v=` 还停在 26（升版本的命令当时找的是 27，一个都没匹配到，输出了 “no input files” 我没处理）。结果是已经打开过 v=26 的浏览器不会重新下载这两份样式。现已统一升到 30。以后升版本号后要核对一次各文件里实际出现的版本。

## 2026-12-22 then-again 物件页和暗房页按 apple.com/airpods-pro 的实测尺寸对齐

范围：`o/story.css`、`darkroom/dr.css`、`o/chrome.css`；全部 `?v=` 升到 32（已核对各文件里只剩 32）。

实测（用户 Chrome，窗口宽 1345）和对应改动
| 项目 | Apple | 改后 |
|---|---|---|
| 首屏产品名 | 28px / 32px，600 | 年份行（暗房页是 “The darkroom”）最大 28px，600 |
| 首屏大标题 | 64px / 68px，600，-0.576px | 最大 64px，行高 1.0625，-0.009em |
| 首屏右下 | 价格 17px 600 加蓝色按钮 17px（内边距 8/15），后面没有底板 | 去掉磨砂胶囊底板，文字 17px 600，按钮 17px 8/15 |
| 文字离底边 | 约 70px | clamp(30px, 9vh, 76px) |
| 正文栏宽 | 窗口的 87.5% | 左右留白改成 6.25vw（上限 84px），仍以 1200px 封顶 |
| 图集标题 | 56px / 60px，600，左对齐 | 最大 56px，左对齐，和幻灯片左边对齐 |
| 图集上方留白 | 160px | 160px（735px 以上） |
| 幻灯片 | 和正文栏同宽，高 680px | 同宽（上限 1164px），高 680px |
| 圆点胶囊 / 暂停键 | 高 56px，圆角 28px / 56px 圆 | 之前已是 56px，没动 |

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：`--gut` 的覆盖第一次没生效。`story.css` 和 `dr.css` 里是 `:root{--gut}`，我在 `chrome.css` 里写的是 `html{--gut}`，优先级更低。改成 `html:root`。
- Medium：图集标题比幻灯片左边多缩进了一截，是旧的 `.sh{width:min(1200px,100%);margin:0 auto}` 和新加的左右留白叠在一起。已对 `.story .sh` 单独清掉。
- Medium：暗房页首屏的对比图在 760 高的窗口里会压到左下的文字。图的高度改成 `min(640px, 100vh - 340px)`。
- Low：`darkroom/?solo`（测试用的独立打开方式）在 1345 宽下图和文字仍重叠 29px；正常访问都走外壳，不受影响，没再调。

测试：15 个地址 × 3 个宽度（1345×760、1024×700、390×844）无 JS 报错、无横向溢出；物件页首屏图片不压文字、标题不压右下按钮；`shell.py` 通过。
没验证：真手机；Safari。

## 2026-12-22 then-again 顶栏改成 44px；拍立得视频去掉开头的横移；暗房页标题不再折行

范围：`then-again/index.html`、`o/chrome.css`、`darkroom/dr.css`；视频改名为 `img/hero-instant-3.*`（`-2` 删除）；全部 `?v=` 升到 33（已核对各文件只剩 33）。

做了什么
- 顶栏高度 48px → 44px，和 Apple 的全站导航一致。跟着它走的四处一起改：外壳里各页面的 `top`、首页滚动容器、内嵌页 iframe 的 `top` 和高度、暗房工具的高度计算；独立打开时第二条导航的吸顶位置也从 48 改成 44。
- 拍立得视频重渲染：去掉入场时的偏转，相机从头到尾在画面正中，脚下阴影对得上。上一版开头一秒相机从左滑到中间、阴影不动，原因是偏转绕的轴不在机身中心。
- 暗房介绍页首屏标题在 1345 宽下折成两行，是给右下按钮预留的宽度（440px）偏大，改成 380px 后一行放得下。

审查结论（ocr delegate preview，手工看）
- High：无。
- Medium：顶栏高度散落在 `index.html` 的多条规则和 `chrome.css` 里，都是写死的 48。这次用一段 `!important` 覆盖统一成 44，没有逐条改原规则。压平样式时应改成一个变量。
- Low：无。

测试：9 个地址 × 3 个宽度逐个量了顶栏高度和它下面内容的起点，全部是 44；无 JS 报错、无横向溢出；`shell.py` 通过；首页、暗房工具、暗房介绍页截图检查。
没验证：线上；真手机；Safari。

## 2026-12-22 then-again 线上首页对 apple.com/airpods 逐项回量

在用户 Chrome 里（窗口宽 1345）对线上首页重新量了一遍，和 Apple 的实测值并排：

| 项目 | Apple | 线上首页 |
|---|---|---|
| 顶栏高度 | 44 | 44 |
| 图标行：高度 / 起点 y / 图标 / 文字 | 132 / 44 / 56×56 / 12px | 132 / 44 / 56×56 / 12px |
| 提示行：高度 / 起点 y / 字号 | 46 / 176 / 14px | 46 / 176 / 14px |
| 三张大图：x / 宽 / 高 / 圆角 | 30 / 1270 / 756 / 18px | 30 / 1270 / 756 / 18px |
| 三张大图起点 y | 237 / 1023 / 1809 | 237 / 1023 / 1809 |
| 大图标题：x / 字号 / 行高 / 字距 | 78 / 80px / 84px / -1.2px | 78 / 80px / 84px / -1.2px |
| 副标题 / 小字 | 21px 600 / 17px 400 | 21px 600 / 17px 400 |
| 按钮：字号 / 内边距 / 高 / 距卡片顶 | 14px / 8·15 / 36 / 672 | 14px / 8·15 / 36 / 672 |
| 第一个章节标题：字号 / 行高 / 对齐 / y | 64px / 68px / 居中 / 2680 | 64px / 68px / 居中 / 2680 |
| 对比行文字 | 14px / 18px | 14px / 18px |
| 卡片：宽 / 圆角 / 底色 / 小标题 / 标题 | 372 / 18px / #f5f5f7 / 17px 600 / 28px·32px 600 | 372 / 18px / #f5f5f7 / 17px 600 / 28px·32px 600 |

回量发现并已改的两处
- 卡片高度：Apple 固定 680，线上是 581（写的是 `min(680px,78vh)`，在 689 高的窗口里被压矮）。735px 以上改成固定 680。
- 页脚文字颜色：线上仍是 #6e6e73，上一轮的覆盖没压过旧规则。改用 `footer.hfoot` 提高优先级，子页面的 `footer.site` 同样处理。

仍不同
- 大图标题距卡片顶 Apple 541，线上 546，差 5px。
- 页脚文字块 Apple 宽 980、起点 175，线上宽 1200、起点 65。
- 第二个章节标题的 y 不同（Apple 的对比区更长）。

## 2026-12-22 then-again：物件页对 apple.com/airpods-pro 线上回量（v=36）

线上实测（1345 宽，console 页）：第二条导航 52 高、名称 21px/600；首屏名称 28px/32px、标题 64px/68px、右下文字 17px/600；图库标题 56px/60px 左对齐；幻灯 1164×680；圆点条 56 高；页脚 980 宽、rgba(0,0,0,.56)。以上与 Apple 产品页实测值一致。

查出并修改三处：
- `o/story.css`：图库标题到幻灯的间距原为 26px，Apple 为 80px，已改（≥735px）。
- `o/story.css`：圆点条 `.gnav` 改为 `position:sticky;bottom:22px`，图库在屏幕内时贴着窗口底部，滚到图库末尾后停在幻灯下方 22px。容器 `pointer-events:none`，按钮自身可点。
- `o/story.css`、`darkroom/dr.css`：首屏右下按钮行高改 1.353，按钮高度由 36 变 39。

审查（ocr delegate preview，15 个文件，其中 12 个只是 ?v= 版本号）：未发现问题。
测试：shell.py 通过；console 页 1345 与 390 两个宽度下圆点条位置实测（图库中段距窗口底 22px，末尾在幻灯下方 30px）；点第二个圆点 scrollLeft 到 1171；其余 8 个物件页无报错、无横向溢出。
已排除的怀疑：`.sc` 比 `.srow` 低 36px 不是布局问题，是进场动画未触发前的 translateY(36)，进入视口后为 none。

## 2026-12-22 then-again：暗房页线上回量（v=37）

线上实测（1345 宽）：第二条导航 52 高；标题 64px/68px；右下按钮 17px、39 高；卡片 372×680、圆角 18px、内边距 32px、#f5f5f7；卡片文字 17px 和 28px；页脚 980 宽。与 Apple 一致。
首页三处修改（卡片高 680、页脚 980 宽与颜色、大图标题偏移 541）已在线上复量确认。

查出并修改一处：`darkroom/dr.css` 的 `section.looks` 上下留白原为 77px / 52px，Apple 章节留白为 150px，已在 ≥735px 时改为 150px。手机宽度不变。

审查：只有一条 CSS 规则和 ?v= 版本号，未发现问题。测试：shell.py 通过；暗房页 1345 与 390 宽无报错、无横向溢出。
注意：整页截图（full_page）下卡片区是空白的，这是进场动画没触发和固定背景画布造成的截图假象，滚动到位后正常，不用再查。

## 2026-12-22 then-again：物件页章节标题与圆点条（v=38）

对 apple.com/airpods-pro 实测：产品页所有章节标题都是 56px/60px 左对齐（x=83），章节上留白 160px。
线上物件页实测：图库标题 56px 一致；“Then and now” 和暗房段标题是 64px，不一致，已改为 56px（`o/story.css`）。`.spec` 上 160 下 80，`#dk` 上 80 下 160（≥735px）。

修掉上一提交带进来的一个问题：`.gnav` 改成 sticky 之后，图库刚从屏幕下方进入时，圆点条会被顶到章节顶部，压在标题上（线上实测圆点条 y=1864，标题 y=1878）。现在 `o/story.js` 用 IntersectionObserver 观察 `#srow`，幻灯进入视口中段时才给 `.gnav` 加 `on`，CSS 用 opacity 和 visibility 显隐。不支持 IntersectionObserver 时直接显示。

审查（ocr delegate preview）：story.css、story.js 两处实质改动，其余是版本号。未发现问题。隐藏状态用 visibility:hidden，键盘焦点不会落到看不见的按钮上。
测试：shell.py 通过；console 页 1345 和 390 宽四个滚动位置：图库刚露头时圆点条不显示，幻灯在屏幕内时显示，滚到对比表后不显示；9 个物件页 × 2 个宽度无报错、无横向溢出。

## 2026-12-22 总站：行情软件搬到根地址，录用信搬到 /offer/，加创作板（界面锁）、研报、龙虎榜

范围
- `index.html`：原 `try/board/index.html` 搬到根地址后改成总站。
- `offer/index.html`：原根地址的录用信，只改了相对路径（头像、三个附件、记录表）。
- `enclosure-1/3/4.html`、`record/index.html`：返回录用信的链接改成指向 `offer/`。附件和记录表的地址没变。
- `try/board/index.html` 改成跳到根地址，`try/offer/index.html` 改成跳到 `offer/`。
- `desk/index.html`、`desk/music.html`：开头加一行，没开通就跳回根地址的 `#czb`。
- `assets/portrait-96.webp`：头像裁成方形缩到 96px，只做了缩放，没有调色。

总站现在的结构
- 顶栏（手机上在底栏）是栏目：行情、研报、龙虎榜、求职。求职是一个新开页的链接，指向 `offer/`。
- 报价表上面一排是板块：全部、主板、新股、创作板、持仓。原来的“试玩 / 工具”筛选去掉了。
- 研报和龙虎榜开在中间那一栏（原来放分时图的位置），左边报价表和右边盘口照常走。手机上是单独一页。
- 研报 8 条、龙虎榜 8 条，文字都取自站上已有的页面（`papers.html`、`research.html`、`record/`、三个附件），没有加新的事实。FinReason 用的是附件 1 的 98.38%，旧页 `papers.html` 里还写着 90.74%，那一页没动。
- 创作板 14 只，代码 300001 起。没开通时只显示代码，名称是 ＊＊＊＊，点进去弹“创作板交易权限”。开通后和主板一样能交易，每只每天有一半机会出一条公告。
- 键盘精灵加了栏目：`hq` `yb` `lhb` `czb` `qz`。

创作板的锁（界面锁，用户自己选的）
- 页面里存的是开通码加前缀后的 SHA-256。输对了就把这个值写进 `localStorage` 的 `luca.board.cz`，然后刷新。
- 也可以用 `/#k=开通码` 的链接开通，用的是 `#` 后面的片段，不会发到服务器，开通后地址栏里的码会被去掉。
- 这把锁挡不住看源码的人：作品名和简介就在 `index.html` 里，`desk/` 两页也是明文；把 `localStorage` 那一项手动写成页面里的那串值也能开。这是界面锁本来的范围，已经在对话里跟用户说清楚。
- 开通会刷新页面，当天没收盘的模拟盘进度不保留。

审查结论（ocr delegate preview 列出 10 个可审文件；根地址和 offer 两个文件因为是搬家，实际改动是对着搬家前的版本手工看的）
- High：无。
- Medium：键盘精灵或公告里选了一只不在当前板块的票，报价表里看不到选中行，下一次重画还会把选中的票换成板块里的第一只。这是搬家前就有的问题（原来的“试玩 / 工具”筛选下一样），这次板块变多更容易碰到。改成选到板块外的票时自动切回“全部”。
- Medium：研报、龙虎榜第一版是占满整个屏幕的列表，8 行下面全是黑的。改成开在中间一栏。
- Medium：手机顶栏放不下四个栏目加时钟和语言键，英文下语言键被挤出屏幕 49px。栏目挪到底栏，顶栏只留头像、名字、第几日、时钟、语言键。
- Medium：研报的“发布处”一列不换行，最长的一条有 380px，在 720 到 780 宽时把列表撑出横向滚动。这一列从列表里去掉，放到下面的阅读区。
- Low：综指有时显示成绿色的 “-0.00 -0.00%”。差值先四舍五入到两位再判断颜色，`pctText` 里把负零归零。
- Low：浏览器禁用存储时，输对开通码也会提示“开通码不正确”，因为写不进去就当作没开通。没有单独做提示。
- Low：开通码的弹窗没有做焦点圈定，Tab 键能走到弹窗后面的按钮上。Esc 和点遮罩能关。

查过没问题的怀疑
- `desk/` 跳回根地址会不会来回跳：不会，根地址不做跳转。
- 没开通时作品名会不会进到页面的 DOM 里：不会，行里写的是 ＊＊＊＊（源码里有，见上）。
- 18 只票一起跑会不会出错：`?speed=400` 连跑 3 天无报错，每只票 4 根日线都在。

测试
- `/tmp/gen/total_check.py`：栏目、板块、锁（错码、Esc、正确码、链接开通、`desk/` 两页的跳转和放行）、研报和龙虎榜（选行、方向键、键盘精灵、中英文）、手机 390（顶栏、底栏、板块条、弹窗、列表和详情互不串）、12 个宽度 × 2 种语言 × 3 个栏目无横向溢出、搬家后的录用信（头像、四个链接、三个附件和记录表的返回、两个旧地址的跳转）无 404、无 JS 报错。
- `/tmp/gen/sim_check.py`、`/tmp/gen/try_check.py`（原有的模拟盘和试玩检查）在新地址上通过。
- 截图看过：1440 的首页、弹窗、研报、龙虎榜、开通后的创作板；1345 和 1100 的研报；手机四张。

没验证：线上（推送后只查了地址能打开）；真手机；Safari 和 Firefox；读屏软件。

还没做：学业指数（等用户给课程、学分、成绩）。`policyos.html`、`papers.html` 等旧版子页的“首页”链接现在会回到总站，这些页面本身没动。

## 2026-12-22 papers.html：FinReason 的开发阶段准确率改成 98.38%

用户确认后改的。`papers.html` 里中英文各一处 90.74% 改成 98.38%，和附件 1、记录表、总站研报一致。全站再搜 `90.74` 已经没有。这一页是旧版式，论文标题和其余文字没动。

审查结论（ocr delegate preview，1 个文件，手工看）：只改了两个数字，无 High / Medium / Low。

## 2026-12-22 FuelWorth 网页版上板；取景课进新股；上市当天给配号开奖

范围
- 新文件 `fuelworth/index.html`：FuelWorth 的网页版。来源是用户电脑上的 iOS 工程 `~/Projects/FuelWorth/Fuelworth`（只读，提交 f523478，2026-03-16），没有改那边的任何文件。
- `index.html`：000005 FuelWorth 从待上市改成已上市，“打开”和“试玩”都指向 `fuelworth/`；新股里加 000009 取景课（Shotwise）；加了上市当天的配号开奖。

网页版照搬了什么
- 算法逐行对应 `FuelCalculationService.swift`：油价差额节省 =（附近油价 − 远处油价）× 加油量；绕路油耗成本 = 额外里程 ÷ 油耗 × 远处油价；净节省是两者相减。净节省大于 0.5 美元是“值得去”，0 到 0.5 是“刚好打平”，小于 0 是“不值得去”。
- 结果页的标题、金额、副标题按 `ResultView.swift` 用净节省的正负号判断，所以净节省 0.40 美元时标题是“建议前往”、标签是“刚好打平”，和 App 里一样。
- 两条提示（远处并不更便宜、差额不到 1 美元）的触发条件和 App 一样。
- 界面文字全部取自 App 的 `Localizable.strings`，中英文各一套。

和 App 不一样的地方
- App 是填完点“立即计算”跳到结果页，网页版是边填边出结果。窄屏下结果在输入上面，免得改数字时看不到结果。
- 多了一行“打平的额外里程”，是同一个公式反解出来的（油价差额节省 × 油耗 ÷ 远处油价）。站上的项目页一直写着这个模型给出盈亏平衡点，App 的结果页里没有单独显示这一行。
- 三个示例场景的名字是 App 里的，数值是我填的示例（App 里只定义了场景的结构，没有写数值）。页面上标的是“示例场景”。
- “重置所有数值”在 App 里是清空，网页版是回到第一个示例。
- 没做的：行程规划、地图找油站、查实时油价、车型查油耗、历史记录、车辆管理。这些要用定位、地图和外部接口。

配号开奖（用户之前选过要打新）
- 访客在新股里申购过的票，等它上市后第一次打开页面时开奖。中签尾号三个，由代码末位推出（000005 是 1、5、8），配号末位在里面就中签，按发行价 10.00 配 10 手，钱不够就配买得起的手数。
- 开完立刻写回存储，申购记录随之清掉，刷新不会重复配。公告栏当天多一条“交易所 FuelWorth 上市”。

审查结论（ocr delegate preview，3 个可审文件，手工看）
- High：无。
- Medium：窄屏第一版结果卡片排在输入下面，在总站的试玩框里（563×658）改数字时看不到结果。改成窄屏下结果在最上面，并把卡片压成一行。
- Low：中签但现金为 0 时，公告会写“中签，获配 0 手”。
- Low：窄屏下结果区用了 `display:contents`，个别浏览器里读屏可能不再把它当成会自动播报的区域。
- Low：提示条的底色用了 `color-mix`，旧浏览器里没有底色，文字仍然可读。

查过没问题的怀疑
- 开奖会不会重复配：不会。测过中签和未中签各一次，刷新后现金和持仓不变，公告不再出现。
- 网页版的数字和公式对不对得上：三个示例和四组手填的数用 Python 另算了一遍，逐项一致。

测试
- `/tmp/gen/fw_check.py`：默认值、三个示例、远处不便宜、刚好打平、小额正数、五种输入错误的先后、重置、中英文、深色模式、390 / 470 / 320 宽无横向溢出；在总站里选 000005 点“试玩”能打开；开奖两种情况。
- `/tmp/gen/sim_check.py`、`/tmp/gen/try_check.py`、`/tmp/gen/total_check.py` 重新跑过，无报错、无横向溢出。

没验证：线上；真手机；Safari 和 Firefox。
## 2026-12-22 then-again：物件页加“The years in between”一段，3D 模型加细节（v=39）

内容：`o/story.js` 每个物件新增 `m`（四条事实：大字标签、小标题、一句说明、脚注号）和 `src2`（新增来源）。模板在图库和对比表之间加 `<section class="btw" id="years">`，第二条导航加 “In between”。Notes 列表改为 `src` 接 `src2` 连续编号，原有脚注号不变。
每条事实都挂脚注，来源是 Wikipedia、Fujifilm、D23、Museum of Flight、HistoryLink、Time、Irish Times、GSMArena、SCMP、Statista、Fortune、MTV News 等公开页面；只取事实，句子自己写，没有引文。
样式：`o/story.css` 末尾 `.btw`，四栏，≤1068px 两栏，≤734px 一栏。

模型：`o/models.js` 倒角分段 3→5、曲线分段 8→14；随身听加窗框、四颗螺丝、蓝银接缝、侧面七道散热槽、播放键；拍立得镜头改成凸面玻璃加两圈金属环和滚花、加面板、背带扣、出片口框、闪光灯纹理。没有加任何品牌字样。

审查（ocr delegate preview）：
- 中：新段最初用了 `.years` 这个类名，和首屏 “1985 → 2016” 那一行的 `.hero-t .years` 撞名，首屏年份被缩进。已改名 `.btw`，截图确认恢复。
- 低：`December 1949` 这类长标签在四栏下放不下，已缩写成 `Dec. 1949`，并把栏宽改成 `minmax(0,1fr)`。
- 未发现其他问题。脚注号用脚本核对过：9 页每个脚注号都落在该页 Notes 条数以内。
测试：shell.py 通过；9 页 × 4 个宽度（1345、1100、900、390）无报错、无横向溢出、标签不溢出；随身听和拍立得物件页的实时 3D 截图正常。
未做：新增来源的链接没有逐条点开核对是否可访问。

## 2026-12-22 涨跌和作品挂钩：在“试玩”里做的事会推动这只票；新股加五只

更正上一条：上一条写的“3 个可审文件”不对，ocr 列出的是 2 个（`fuelworth/index.html`、`index.html`）。

起因：用户指出涨跌和项目本身没有关系。原来的涨跌只来自机器人随机买卖和随机时间放出的公告。

先查过、放弃的做法：用提交记录画日 K。本站仓库里 `then-again/` 只有 2 天有提交，`tower/` 只有 1 次，FuelWorth 的工程也只有 1 次，画不出东西。

这次做的
- `fuelworth/index.html`：嵌在本站页面里时，访客每改出一组新数值，稳定 0.7 秒后把结论（值得去 / 刚好打平 / 不值得去）用 `postMessage` 发给外层。页面刚打开时的默认值不发。
- `tower/index.html`：在影片时钟那一段加了 `tellStep()`，嵌在本站页面里时把点亮到第几步（1 到 6）发给外层。单独打开时什么都不发。
- `index.html`：
  - 只收同源、且来源是当前“试玩”那个框的消息，字段逐项检查，对不上就丢。
  - FuelWorth 值得去 +1.2%，不值得去 −1.2%，刚好打平只记一条。港塔每亮一步 +1%，第 6 步直接到涨停价（一天一次）。同一只票一天内每多触发一次，幅度乘 0.75。涨上去的和原来的公告一样会回落大部分。
  - 没法汇报内部操作的作品（暗房、PolicyOS）按停留算：试玩框每开满 30 秒 +0.3%，一天最多 5 次。点“打开”每只票每天算一次，+0.5%。
  - 试玩时图表上方显示这只票的规则。公告栏多一种“异动”，写明是哪件事触发的。规则公告从 5 条改成 6 条。
  - 公告支持带日期的真实更新，先放了一条“2026.12.22 FuelWorth 网页版上线”。
  - 新股加 NearU、HoverLingua、法律突破口、vibecut、ml-sharp 工具（000010 到 000014）。
  - 报价表名称一栏在 720 到 1599 宽时最多 104px。

审查结论（ocr delegate preview，3 个可审文件，手工看）
- High：无。
- Medium：加了五只新股后英文界面的报价表在 1300 到 1500 宽时撑出横向滚动（“Legal Breakthrough”比原来最长的名字宽）。名称栏加了宽度上限，超出的用省略号。
- Medium：港塔影片可以重播，每次播到第 6 步都会再涨停一次。改成一天只有第一次到涨停，之后按普通的一步算。
- Low：暗房还没有接“冲出一张照片”这个事件，现在按停留时间算。`then-again/` 另一条线正在改，等那边停下来再接。
- Low：港塔在试玩框里不会自己开始，要点一下里面的“自动播放”。

查过没问题的怀疑
- 页面自己给自己发一条伪造的消息会不会被当真：不会，来源不是试玩框就丢掉，测过。
- 同一组数值反复点会不会刷出很多次异动：不会，数值没变不发。

测试
- `/tmp/gen/act_check.py`、`/tmp/gen/act_check2.py`：FuelWorth 值得去之后价格上行、不值得去之后下行（−1.70%）；重复触发递减；港塔 1/6 到 6/6 依次出现，6/6 之后当日最高价到涨停价 11.00，随后回落；PolicyOS 停留两次各记一条；“打开”点两次只记一次；伪造消息被忽略。
- 原有的 `sim_check.py`、`total_check.py`、`fw_check.py` 重新跑过无报错。13 个宽度 × 2 种语言 × 创作板开关两种状态无横向溢出。

没验证：线上；真手机；Safari 和 Firefox。

## 2026-12-22 补：“异动”那一行的样式撞名

上一条提交里，公告栏的“异动”行用的类名是 `act`，和买入卖出按钮外层的 `.act` 重名，结果这一行被套上了两栏网格和 32px 高的按钮样式，行距比别的公告大。看截图发现的。类名改成 `mv`，改后“异动”行和其他公告一样是 21px 高、13px 字。

审查结论（ocr delegate preview，1 个文件，手工看）：Medium 一条，即上面这个，已修。测试：`act_check2.py` 重跑通过。
## 2026-12-22 then-again：首页两段视频重新渲染（v=40）

离线渲染器（`/tmp/gen/_render.html`，不入库）改动：暗室加柔光箱的环境贴图；主光和顶光都投真实阴影（VSM，1024 和 512），地面用 ShadowMaterial 接阴影，去掉原来那块假的椭圆影子；每帧渲染 6 次，每次抖动光源位置和半个像素的镜头偏移，再求平均，得到软阴影和抗锯齿。
新文件 `img/hero-walkman-4.{webm,mp4,jpg}`（9.2 秒，3.2 秒后循环）、`img/hero-instant-4.{webm,mp4,jpg}`（5 秒，播一次）；旧的 -3 文件删除。换了文件名，不受缓存影响。
`index.html` 末尾加四条规则：两段视频在卡片里的高度和上移量按新画面重设，卡片底色设成渲染地面色 #dfe2e8，视频没盖到的底边不露缝。

审查：只有 CSS 和文件名替换，未发现问题。
测试：shell.py 通过；首页 1345、1024、390 三个宽度截图，物件和相纸都在标题上方，不压字；两段视频加载的是 -4 文件，随身听 9.2 秒循环播放，拍立得 5 秒播完停住。
已知：阴影远端还能看出 6 层叠影；要更干净得把每帧采样数加到 16 以上，这台机器渲染一遍约 1.5 小时。唱片机和翻盖手机的模型这一轮没加细节。

## 2026-12-22 NearU 和 FairShare 从新股转成已上市

用户指出 NearU 这类项目本来就有网站，可以直接放。查到两个：
- NearU：公开仓库 `lucaluo925/NearU`（Next.js，`vercel.json`），代码里写的线上地址是 `https://davis-explorer.vercel.app/`。打开正常，首页标题 “NearU — Your campus. Your city.”，能嵌进别的页面。
- FairShare：公开仓库 `lucaluo925/fair-division-lab`，README 里的 Live Demo 是 `https://fairdivisionlab-fd6majrlizgnvoa3y5fnui.streamlit.app/`。我打开时它处于休眠（Streamlit 免费托管闲置后会睡），点了页面上的唤醒按钮，约 30 秒后正常运行。加 `?embed=true` 可以嵌入。

改动（只动 `index.html` 的数据）
- 000010 NearU、000006 FairShare 去掉待上市，加上“打开”和“试玩”的地址、一句简介和各 5 条公告。
- NearU 的公告取自线上首页和仓库：六个分类、四个每日抓取的来源（`scripts/ingest/sources/`）、清理规则（`app/api/cron/cleanup`，开始时间早于两天前的删掉）、传海报由 AI 填表、筛选项。
- FairShare 的公告取自它的 README：报价、匈牙利算法、SLSQP、零和补偿，以及线上页面上的两种租金模式。
- 两只票的涨跌规则都是“试玩里每停留半分钟涨一点”，因为它们在别的域名上，看不到里面的操作。

审查结论（ocr delegate preview，1 个文件，手工看）：只加了数据，无 High / Medium。
- Low：FairShare 的演示闲置后会再睡，访客在试玩框里会先看到 Streamlit 的休眠页，要点一下唤醒再等半分钟。根治办法是照 FuelWorth 的做法把它做成本站的静态网页版，源码已经拿到，这次没做。

测试：两只票在总站里选中后点“试玩”，框里分别读到 NearU 首页和 FairShare 页面的文字；`sim_check.py` 重跑无报错；11 个宽度 × 2 种语言无横向溢出。
没验证：线上；真手机；Safari 和 Firefox。

## 2026-12-22 then-again：唱片机、翻盖手机模型加细节；内容再加一段；来源核对（v=41）

模型（`o/models.js`）：唱片机机身和面板改圆角，加四只脚、唱臂托架、调速推杆、45 转适配器、转盘垫纹、唱臂万向环和配重环、唱头壳；翻盖手机加屏幕边框、外屏窗和镀边、摄像头环、铰链盖、下巴、麦克风孔、充电口、侧键。无品牌字样。
内容（`o/story.js`、`o/story.css`）：图库后加 `.stat` 一段，把每个物件已有的 `n`（一个大数字和一句说明，来源是该页 Note 1）放大居中；对比表每个物件加一行，用的都是页内已有脚注的事实。

来源核对（WebFetch 逐页打开）：Wikipedia 的 NES、Disposable camera、Happy Days、LP record、Polaroid SX-70、Polaroid B.V.、Walkman，以及 Statista、SCMP 共 9 条能打开，内容与页面写法一致。查出三处并已改：
- 随身听：Wikipedia 写卡带机共约 2.2 亿台，页面原写 “about 200 million”，已改成 220。
- 游戏机：1985 年 10 月只是纽约试销，全美是 1986 年，原句 “In 1985 it went on sale in North America” 已改写。
- Fortune 链接原用了搜索结果里的 dc.fortune.com 跳转地址，已换成 fortune.com 的正式地址；这一条换完后没有再打开确认。
其余来源（D23、Yesterland、Museum of Flight、HistoryLink、Fujifilm、GSMArena、Irish Times、MTV、Time、Disposable America、Wisconsin 101）取自搜索结果摘要，没有逐页打开。

审查（ocr delegate preview）：未发现问题。测试：shell.py 通过；9 页 × 3 个宽度无报错、无横向溢出，大数字不溢出，对比表都是 4 行；唱片机和翻盖手机页实时 3D 截图正常、控制台无报错。

## 2026-12-22 FairShare 网页版、NearU 实时活动数、查私有项目的线上地址

用户答复三件事：线上地址自己去搜；FairShare 的静态网页版做；NearU 加一行让本站读它的实时数字。

### 1. 私有项目的线上地址（只查，没改代码）

查了本机五个仓库（calculus-heart、aggie-advisor、ran-fan-site、mythos-react、rap-expert，只读）和 Vercel 发来的邮件。
- 五个仓库的代码、README、配置里都没有写线上地址，本机也没有 `.vercel` 目录。
- Vercel 邮件里部署过的只有 `davis-explorer`（NearU）和 `policyos` 两个项目。2026-09-01 Vercel 把 ran-fan-site、rap-expert 等列为“可导入”，说明当时没有在这个账号上部署。
- 按项目名试了默认地址。calculus-heart、aggie-advisor、rap-expert 是 404。mythos-react 和 mythos 两个地址打开是别人的页面。ran-fan-site.vercel.app 能打开，标题和他仓库里的一样（Ran Cursor），但没法确认是他账号上的部署，而且页面主体是别家动画角色，他自己传 GitHub 时已经把角色图删掉了。
- 结论：这一轮没有新的票上板。已证伪的怀疑：“这五个项目里有已上线但没挂上来的”，查不到证据。

### 2. NearU 实时活动数

NearU 仓库那边的改动记在它自己的 `docs/CODE_REVIEW.md`（`/api/items` 成功返回时带 `Access-Control-Allow-Origin: https://lucaluo925.github.io`，提交 23e75db，线上已生效）。

本站 `index.html`：
- 页面加载后请求一次 `…/api/items?category=events&time=this-week`，8 秒超时，不带 cookie、不带来源页地址。
- 数法和 NearU 首页的徽标一致：开始时间在此刻到七天后之间的已通过活动；50 场以上按它自己的写法显示成“50+”这种整十数。
- 拿到数字后给 000010 加一条带当天日期的公告“本周 N 场活动”，并让这只票涨 N × 0.1%（封顶 5%），之后像别的公告一样回落。一次访问只主动播一次；如果回复在收盘后才到，留到下一次开盘播。之后这条公告进入 NearU 的公告轮换，轮到时涨幅仍按活动数算（`openDay` 里公告可自带 `u`）。
- 请求失败、超时、返回不是列表、活动数为 0，都不做任何事，行情照常。

### 3. FairShare 网页版（新文件 `fairshare/index.html`）

算法照 `fair-division-lab/app_v2.py` 的 `compute_envy_free_allocation`：
- 分房：原版用匈牙利算法求总估值最高的分法。最多 4 人只有 24 种分法，网页版直接全部比一遍，结果相同。
- 定价：原版用 SLSQP 求“价格之和等于总租金、没有人更想要别人的房间、价格不为负、离均摊最近”的一组价格。网页版对同一个问题求精确解：最优解最多同时压在 n−1 条约束上，把这些组合逐个投影、留下不违反任何约束且离均摊最近的一个（4 人时 697 次小计算）。
- 两种模式、估值总和必须等于总租金、称呼必填、补偿 = 算法公平价 − 合同价，都照原版。界面文字取自原版的中英文字符串，说明那句去掉了冒号。
- 和原版不同的地方：没有后端，几个人在同一个页面上依次填，前面的人交了之后数字不再显示；没有房间的面积、采光等描述项；“看一个例子”用的是我编的示例数字；结果页多了一张“估值减房租”的表，每行最高的那格就是本人住的那间。
- 嵌在总站里时，算出一次结果会告诉总站，000006 涨 1.2%，同一天重复算效果递减。000006 的“打开”和“试玩”都改指 `fairshare/`，页脚留了 Streamlit 原版和源码的链接。公告里“匈牙利算法”“SLSQP”两条改成不点名工具的说法，另加一条带日期的“网页版上线”。

### 审查结论（ocr delegate preview，2 个文件，手工看）

- High：无。
- Medium（已修）：估值默认值原来按未取整的均摊存、按两位小数显示，1000 元 3 间房时看到的是三个 333.33，改一格就会被判“总和不对”。改成按分取整，余数给最后一间（333.33、333.33、333.34）。
- Medium（已修）：实时数字如果在收盘后才到，原来这次访问里就不再主动播。改成留到下一次开盘。
- Low：分法并列最优时，网页版取排在前面的那种，可能和 scipy 取的不一样（630 组随机数据里出现 1 次，两种分法总估值相同）。
- Low：有 4 组数据原版的 SLSQP 报失败、网页版给出了解；另有 2 组确实无解（要有房间价格为负才行），两边都报算不出。
- Low：四舍五入用的是 `Math.round`，和 Python 的 `round` 在恰好半分的地方可能差 0.01。
- Low：在本机测试地址上，实时请求会被浏览器按跨域拦下并在控制台留一条提示（NearU 只放行正式域名），旧的检查脚本因此多出这条已知提示，没有别的新报错。

### 测试

- 方法对照（`/tmp/gen/fs_check.py`）：2、3、4 人各 210 组随机估值，和 Python 原函数逐组比。分法一致 627 组，并列最优 1 组，无解 2 组；价格最大相差 0.0049（两位小数取整造成）；网页版结果全部满足无嫉妒、总和等于总租金、无负价。
- 界面：示例、两人模式 A 手填、三人模式 B 手填（含改房间名、称呼为空、总和不对两种报错）、中英文切换；560、470、390、320 四个宽度 × 两种语言 × 四人模式 B 全流程无横向溢出（320 宽时对照表自己横向滚动）。
- 总站（`/tmp/gen/live_check.py`）：用假回复测了 19 场、1 场、73 场（显示 70+，涨幅封顶）、0 场、500、返回网页、连接中断、收盘后才到这几种情况；FairShare 在试玩框里加载、点示例后 000006 上涨并出现异动行、第二次涨幅变小、伪造的同页消息被忽略。
- 旧脚本 sim_check、try_check、act_check、act_check2、fw_check、total_check 重跑，除上面那条已知提示外无报错。

没验证：真实域名下的跨域读取要等推送后在线上看；真手机；Safari 和 Firefox；DIN 字体只在 Mac 和 Windows 上有，其他系统回退到系统黑体。

## 2026-12-22 FairShare 网页版，补偿金额的颜色

线上看截图发现模式 B 里“建议补贴 / 建议获得补偿”的金额是白色，本意是橙色（整页唯一的强调色留给要动钱的那个数）。原因是 `.deal p b` 的白色盖过了 `.hot`。改成 `.deal p b.hot` 单独指定颜色。只改这一条 CSS，`fs_check.py` 重跑通过。
## 2026-12-22 then-again：首页视频换成阴影更平滑的一版（v=42）

渲染器只改参数：VSM 模糊半径 5→10、模糊采样 8→16，光源抖动半径 1.5→0.9，每帧仍渲染 6 次。上一版阴影远端的几层叠影消失。
新文件 `img/hero-walkman-5.*`、`img/hero-instant-5.*`，-4 文件删除；`index.html` 只换文件名。画面构图没变，卡片里的定位规则不用动。
审查：只有文件名替换，无问题。测试：shell.py 通过；首页 1345、1024、390 三个宽度截图，物件不压标题。

## 2026-12-22 then-again：首页视频底边的接缝（v=43）

线上截图里，拍立得那张卡片在视频结束的位置（按钮那一行上方）有一条横向色差：编码后的地面色和卡片底色 #dfe2e8 差一点。`index.html` 给两段视频加了向下渐隐的遮罩（82% 到 99%），接缝消失。本地 1345 宽截图确认。shell.py 通过。

## 2026-12-22 then-again：其余来源逐页核对；四个 3D 物件的图库加“In motion”一张（v=44）

来源核对（WebFetch 逐页打开 14 条）：D23、Yesterland、Disneyland fact sheet、Museum of Flight、HistoryLink、Wikipedia Aerocar、Fujifilm QuickSnap、Disposable America、GSMArena、Wikipedia Razr V3、Irish Times、Time、Wisconsin 101 共 13 条能打开且内容一致。查出并改了四处（`o/story.js`）：
- MTV News 那条链接现在打开是 MTV 首页，没有原文。已删掉这条来源，“1988 年 CD 超过黑胶”改引 Wikipedia LP record，后面两条脚注号顺移（4→3、5→4）。
- Yesterland 没有明说 1998 年回来的火箭比原来小，页面和对比表里的 “smaller copy” 改成 “a copy”。
- GSMArena 只说上市两年后卖到 5000 万台，没说 7 月，“Sold by July 2006” 改成 “Sold by 2006”。
- 对比表火箭一行改成 “Removed in 1966 / Rebuilt as a copy”。
至此本轮新增的来源全部打开过一遍。

内容：随身听、拍立得、唱片机、翻盖手机四页的图库各加一张 “In motion”，放离线渲染的视频（前两页复用首页那两段，后两页新渲染 `img/motion-record-1.*`、`img/motion-flip-1.*`，各 6 秒）。说明文字写明是为本站用代码画的、不是任何真实产品的模型。视频滑到图库正中才播放，滑走暂停，系统设了减少动效时不自动播。翻盖手机画面偏高，改成完整显示并在左右渐隐。

审查（ocr delegate preview）：未发现问题。视频 `preload="none"`，不进图库不会下载。
测试：shell.py 通过；9 页 × 2 个宽度无报错、无横向溢出、无图片或视频加载失败，脚注号都在 Notes 条数以内；四页点到 “In motion” 那个圆点后视频在播。
已知：图库每 5 秒自动翻页，停在 “In motion” 时视频播不完就会翻走，要看完需要点暂停。

## 2026-12-22 then-again：图库停在视频那张时等视频播完再翻（v=45）

`o/story.js` 自动翻页的间隔原来固定 5 秒。现在当前这张里有视频时，间隔取视频时长加 0.4 秒（时长还没读到时取 7 秒），圆点里的进度条用 `--dur` 跟着变（`o/story.css`）。
测试：唱片机页不带 still 参数实测，前两张各停 5 秒，“In motion” 停 7 秒后回到第一张；shell.py 通过。
已排除：带 `?still` 参数时图库不会自动翻，这是测试参数本来的行为，不是问题。
已知：随身听那段 9.2 秒，时长没读到时按 7 秒翻走，后半段是原地循环，不影响看到放带的过程。

## 2026-12-22 PolicyOS 的票跟着真实巡检结果走

用户说三件事都按我推荐的做，这是第一件。

- PolicyOS 仓库（`lucaluo925/policyos`，线上是 policyos-one.vercel.app）那边的改动记在它自己的 `CODE_REVIEW.md`：`/api/pipeline` 成功返回时带 `Access-Control-Allow-Origin: https://lucaluo925.github.io`，提交 21ec273，线上已生效。那边 195 个测试、类型检查、lint 都过了。
- 查过另一个部署 policyos-hackathon.vercel.app：它没配数据库，`/api/system-status` 回的是 `dbConfigured: false`，没有真实巡检数据。所以行情板继续指 policyos-one，没换。
- 本站 `index.html`：把上一轮只给 NearU 写的读数逻辑改成一张表 `LIVE`，每项是“哪只票、问哪个地址、怎么把回复变成一句公告和一个涨幅”。NearU 的行为没变。新增 PolicyOS 一项：数最近一次巡检成功且在 26 小时内的来源个数 n，和其中页面有变动的个数 c，公告是“过去一天查了 n 个官方来源，c 个检出变动”，涨幅 n × 0.1% + c × 0.5%，封顶 5%。
- 文案写“检出变动”不写“政策变动”，因为那个字段只说明来源页变了。失败的巡检不显示也不计入，n 为 0 时不发公告。

审查结论（ocr delegate preview，1 个文件，手工看）：无 High / Medium。
- Low：两个站各请求一次，互不影响，任何一个失败都只是少一条公告。
- Low：26 小时这个窗口是照它每天 00:00 UTC 起跑、前后两小时多跑完来定的；如果它改了跑的时间，这个数要跟着看。

测试（`/tmp/gen/live_check.py`，假回复）：11 个成功其中 3 个有变动、另有失败、过期、从没跑过各一条，得到“11 个，3 个检出变动”，中英文各一遍；只有 1 个成功且无变动；全部过期；回复不是预期结构。NearU 的原有用例和 FairShare 的用例重跑通过，`sim_check.py` 无新报错。
没验证：真实域名下的读取，推送后在线上看。

## 2026-12-22 3D 选座搬到本站，000007 上市

第二件。动手前我说的是“11 张照片全部撤掉”，读了页面之后改了做法，原因写在下面。

### 照片来源：查了，10 张对得上，1 张对不上

- 页面（claude.ai 上的“温布利选座”，564 行）里本来就给每张照片记了维基共享资源的文件名、作者和许可，还有一个“照片来源”面板。之前说“来源没核实”是我没读页面。
- 用共享资源的接口逐张查：10 张的作者和许可与页面记的完全一致（CC BY 2.0 五张，CC BY-SA 2.0 两张，CC BY-SA 3.0、3.0 DE、4.0 各一张）。
- `w51.jpg` 记的文件名在共享资源上查不到（接口返回 missing）。没法确认就不用：从照片表和俱乐部层边线的配图里删掉，那个位置现在只配 `w21`。之后接口被限流，没能再去找它是不是改了名。
- 站上放的 10 张不是从旧页面拷的，是直接从共享资源按文件名下载的 1280 像素版，所以文件和署名对应的就是同一个文件。拿其中两张和旧页面里的拷贝比过，是同一张图（缩到 96×72 后相关系数 0.9998）。10 张都拼成联系表看过一遍，都是球场内景和航拍。
- 署名补了一处：许可名现在链接到许可原文（CC 许可要求给出许可的地址），全屏说明和来源面板两处都改了。“已缩小”的说明原来就有。

### 页面本身（`seat/index.html`，不是我写的，读完后只改了 6 处）

读完确认：没有网络请求（除字体），不读写本地存储，没有登录和支付，只有选座到“确认这张票”为止，确认后提示“非官方演示，不会扣款，也不出票”；左下角常驻“非官方演示，照片来源”。`innerHTML` 拼的都是页面自带的常量和数字。

改动：加 `noindex`；three.js 改用同目录下的 `three.min.js`（r128，和原来 cdnjs 上那个文件逐字节相同，附了它的 MIT 许可文本）；删 `w51`；加许可链接；确认座位时告诉总站。

### 总站（`index.html`）

000007 从待上市改成已上市，打开和试玩指 `seat/`，6 条公告。规则是“选定一个座位就涨，俱乐部席涨得多”（普通席 1%，俱乐部席 2%，同一天重复递减）。之前申购过 000007 的访客，下次打开时按原有的开奖逻辑结算。

### 审查结论（ocr delegate preview，2 个可审文件，手工看）

- High / Medium：无。
- Low：选座页只有中文，总站默认英文，英文访客点进去看到的是中文界面。这次没做双语。
- Low：页面的字体从 Google Fonts 加载，访问不了 Google 的地方会先卡一下再用系统字体。站上其他旧页面也是这样，这次没动。
- Low：许可链接靠一张 5 项的对照表，以后要是加了别的许可的照片而没补表，链接会坏。

### 测试（`/tmp/gen/seat_check.py`）

单页：WebGL 起得来，从航拍点到座位出票根、全屏看实拍、确认、提示语；来源面板 10 条，每条两个链接；10 张图都能加载；390 宽无横向溢出。总站里：000007 在列表里有价格，试玩框里选定一个座位后出现“异动 3D选座 选定一个座位”并上涨。旧的六个脚本重跑无新报错。
没验证：真手机上的拖动手感；Safari 和 Firefox；线上。
## 2026-12-22 then-again：五个物件的图库各加一张授权照片（v=46）

新增图片（Wikimedia Commons，逐张看过，画面里都没有人）：
- `img/x-console-famicom.webp`：Nintendo-Famicom-Console-Set-FL.jpg，Evan-Amos，Public domain
- `img/x-record-lp.webp`：12in-Vinyl-LP-Record-Angle.jpg，Evan-Amos，Public domain
- `img/x-instant-sx70.webp`：Polaroid SX-70.jpg，Cburnett，CC BY-SA 3.0
- `img/x-flip-v3i.webp`：Motorola RAZR V3i 01.JPG，OptoScalpel，Public domain
- `img/x-walkman-cassette.webp`：Compactcassette.jpg，Thegreenj，CC BY-SA 3.0
作者和授权取自 Commons API 的 extmetadata。图片只缩到 1600px 并转 webp，没有别的改动。每张在幻灯上和页底 “Sources and picture credits” 里都有作者、授权和原文件链接。

`o/story.js`：`extra` 每项多了三个可选字段（一句说明、脚注号、是否整张显示）；模板相应输出说明和脚注。说明里的事实（Famicom 1983、LP 每面约 23 分钟、SX-70 1972）都指向该页已有的 Wikipedia 来源。翻盖手机那张照片是 V3i，说明里写明是后来的版本，没有当成 2004 年那台。
`o/story.css`：`.sc.pfit` 白底整张显示。
另：视频那张幻灯的停留时间改成按片长写死（随身听 9.6 秒、拍立得 5.4 秒、其余 6.4 秒），解决上一条记的“随身听 7 秒翻走”。

审查（ocr delegate preview）：未发现问题。
测试：shell.py 通过；9 页 × 2 个宽度无报错、无横向溢出、无加载失败，幻灯和年份段的脚注号都在 Notes 条数以内；五张新幻灯截图看过；随身听视频那张的停留时间实测为 9600ms。
没做成：还想加的 NES 卡带图（NES-Cartridge.jpg，Evan-Amos，Public domain）下载时被 Commons 限流（429），没拿到。相机、Tomorrowland、电视、飞行汽车四页这次没有加图：Commons 搜索接口同样被限流，没法查到确认无人且授权清楚的文件。

## 2026-12-22 K线训练

第三件。数据的取法是我定的：用美联储 H.10 的每日汇率合成周K，不用个股行情。

### 数据（新文件 `assets/fx-weekly.json`，37 万字节，压缩后约 10 万）

- 来源：美联储官网 H.10 的每日历史汇率页（`federalreserve.gov/releases/h10/hist/dat00_xx.htm`），12 个币种各一页，直接从官网下载，2000-01-03 到 2026-12-18，页面注明最后更新 2026-12-21。
- 能不能用：美联储网站的版权说明原话是 “Unless otherwise indicated, information on Board's website is in the public domain and may be copied and distributed without permission.” 训练页下方标了数据来源并链到官网。
- 做法：取 2005-07-25 以后的数据（人民币汇改之后），按周合并。一周里第一个报价是开盘，最后一个是收盘，最大最小是最高最低；不足三个报价的周留空（实际没有这样的周）。共 1117 周。
- 报价方向照各页自己写的单位：澳元、欧元、英镑是“每一单位值多少美元”，其余九个是“一美元换多少”。中英文名称按这个方向起（欧元兑美元、美元兑日元等）。
- 解析校验：四个已知时点对得上。2015-08-11 人民币 6.2094 到 6.3232；2011-10-28 日元 75.72；2016-06-24 英镑 1.48 到 1.3639；2015-01-15 瑞郎 1.0172 到 0.893。

### 玩法（`index.html`）

- 顶栏和手机底栏多一个栏目“K线训练”（英文 Drill），地址 `#kx`，键盘精灵输入 `kx` 也能到。第一次进去才下载数据。
- 随机抽一个币种的一段 82 周。先给 52 周历史，名字不显示，价格换算成起点 100（不然看价位就猜得出是哪个币）。之后 30 周一根一根出，每根之前选“买入 / 观望”或“卖出 / 持有”。只能做多，满仓或空仓，按收盘价算，不计手续费。
- 30 周走完后揭晓币种和起止日期，给出你的收益和这 30 周一直持有的收益。
- 抽样时跳过整段高低点相差不到 6% 的行情（盯住汇率的平段没法练）。
- 图是原来的日K函数加了一个选项：不画成交量，下面那一栏改画买卖点（B、S）和持有区间，虚线标出开始操作的位置。
- 720 到 1299 宽的窗口里，训练时把下方公告栏收起来，把高度让给图。

### 审查结论（ocr delegate preview，2 个可审文件，手工看）

- High / Medium：无。
- Low：操作按钮在左、观望或持有在右且保留焦点，连按回车只会往前走时间，不会误买误卖。这是有意的，记一笔。
- Low：数据是静态文件，停在 2026-12-18，不会自己更新。要更新就重跑一遍下载和合并。
- Low（原来就有，不是这次引入）：320 宽、英文界面下顶栏超出 9 像素，行情页也一样。这次没动。

### 测试（`/tmp/gen/kx_check.py`）

- 按固定的买卖计划走完一局，页面显示的两个收益和我用数据文件另算的一致（例如“欧元兑美元 2019.02.18 至 2020.09.11 你 +2.30% 一直持有 +9.15%”）。
- 揭晓之前页面上找不到币种名称。连抽 400 局：每局数据完整、没有平段、12 个币种都抽到过。
- 数据文件取不到时显示“行情没有载入，刷新再试”，无报错。
- 回车三次只前进三周、仓位不变；中途切语言、切到研报和行情再回来，进度都还在。
- 10 个宽度 × 2 种语言走完一局：无横向溢出，导航不挤，图高不低于 120 像素（320 宽英文那条见上）。
- 旧的七个脚本重跑无新报错。
没验证：真手机；Safari 和 Firefox；线上，推送后看。

## 2026-12-22 选座页加英文

用户同意上一条里记的那个缺口：选座页只有中文，而总站默认英文。

改动（只动 `seat/index.html`）
- 页面里所有给人看的字收进一张中英对照的词表，共 44 项。看台名、层名、区排座、票根、全屏说明、确认提示、来源面板、两条出错提示都在里面。原来散在各处的中文句子改成从词表取。
- 语言跟站上其他页面共用 `luca.lang`，默认英文。左下角“非官方演示，照片来源”旁边加了一个切换按钮。
- 嵌在总站里时，总站切语言，选座页不用刷新也跟着切（监听同一个存储项）。票根或全屏视角开着的时候切换，会按新语言原地重出。
- 原来单独存的四个看台名和三个层名没有别处在用了，删掉，免得和词表各说各的。
- 英文句子比中文长，320 宽时底部那张卡片会伸出屏幕 6 像素。改成这张卡片最宽不超过屏幕、放不下就换行，右边的价格不换行。

没动的：选座逻辑、三维模型、照片和署名、价格仍按人民币显示。

审查结论（ocr delegate preview，1 个文件，手工看）
- High / Medium：无。
- Low：词表里带参数的句子是函数（区、排、座的拼法中英文语序不同），调用处少传一个参数会拼出 undefined。逐处对过，测试里各条句子都真的显示过一遍。
- Low：英文的 “1 seats left” 这种单复数只在“余 N 座”一处做了处理，顶部那句总数是五万多，不会是 1。

测试（`/tmp/gen/seat_lang_check.py`）
- 英文下走完选座、票根、全屏、确认、来源面板，每一屏都查过页面上没有剩下的中文。
- 票根开着时切到中文再切回，内容原地换语言，票根不关。
- 563、470、390、320 四个宽度 × 两种语言走完同一流程：没有东西伸出屏幕，左下两个按钮和右下提示不重叠。
- 总站里：总站切语言后，试玩框里的选座页跟着变。原来的 `seat_check.py` 重跑通过，选定座位后 000007 照常上涨。
没验证：真手机；Safari 和 Firefox；线上，推送后看。

## 2026-12-22 收尾：窄屏顶栏，和没能放回去的那张照片

- 顶栏：320 宽、英文界面下顶栏内容比屏幕宽 9 像素，右上角的语言按钮被裁掉一点。这是之前就有的，上一条记过。现在 360 宽以下把顶栏的间距从 14 收到 8、左右留白从 10 收到 6。320、340、360、390 四个宽度 × 两种语言 × 行情、研报、K线训练三个栏目都量过，语言按钮完整显示，无横向溢出。只加了一条 CSS。
- `w51` 仍然没放回去。云端这边访问共享资源的接口一直被限流（429）；按文件标题和 geograph 编号搜也没搜到对应的文件页。查不到来源就不用，这个结论不变。以后要是找到了它在共享资源上的确切文件名，核对作者和许可后可以加回 `PHOTOS` 和俱乐部层边线的配图。
- 暗房的“冲出一张照片就涨”这次仍然没接：另一个会话 27 分钟前还在推 `then-again/`，同时改会撞。

审查结论（ocr delegate preview，1 个文件，手工看）：一条媒体查询，无 High / Medium / Low。`sim_check`、`total_check`、`kx_check` 重跑无新报错，`kx_check` 里原来那条 320 宽英文的记录消失。

## 2026-12-23 then-again：补齐上次没拿到的四张授权照片（v=47）

上次因 Wikimedia 对云端出口 IP 限流（429）没拿到的图，这次经用户同意改从他的 MacBook Pro 下载（存在 ~/Downloads/then-again-images，再传到云端）。候选 7 张，逐张原尺寸看过，用了 4 张，画面里都没有人：
- `img/x-console-cartridge.webp`：NES-Cartridge.jpg，Evan-Amos，Public domain
- `img/x-camera-quicksnap.webp`：Fujifilm QuickSnap Flash.jpg，Jud McCranie，CC BY-SA 4.0
- `img/x-tomorrow-moonliner.webp`：Moonliner III.jpg，Scottb211，CC BY 2.0
- `img/x-flying-car-aerocar.webp`：Aerocar - AirVenture 2008 01.jpg，Michael Pereckas，CC BY 2.0
作者和授权取自 Commons API 的 extmetadata。图片只缩到 1600px 并转 webp。
没用的 3 张：Aerocar 2024.jpg 背景里有一个人；Utsurundesu Slim 1000.JPG 和 Moonliner (7492780116).jpg 是备选，没用上。
`o/story.js` 四个物件的 `extra` 各加一项；说明里的事实取自 Commons 文件描述（相机 2003 年、火箭照片 2018 年、Aerocar 照片 2008 年）或页内已有脚注。
电视（点唱机）那页没加：Commons 上查到的 Wurlitzer 1015.jpg 只有 486 像素宽，放大会糊；另一条搜索返回“搜索服务太忙”。

审查（ocr delegate preview）：未发现问题。
测试：shell.py 通过；9 页 × 2 个宽度无报错、无横向溢出、无加载失败，脚注号都在 Notes 条数以内；四张新幻灯在电脑和手机宽度下截图看过。
已知：相机那张在电脑宽度下按裁切显示，底部 “QuickSnap” 字样被圆点条挡住一部分。

## 2026-12-23 then-again：电视（点唱机）页加两张授权照片（v=48）

仍从用户的 MacBook Pro 下载（同一个 ~/Downloads/then-again-images 文件夹，新增 c8–c10 三张候选）。逐张原尺寸看过，用了两张，画面里没有人：
- `img/x-television-seeburg.webp`：Seeburg Select-o-matic jukebox detail 01A.jpg，Joe Mabel，CC BY-SA 3.0
- `img/x-television-price.webp`：Seeburg AY160 Jukebox (53997812791).jpg，Ethan Long，CC BY-SA 2.0
没用的一张：Seeburg Jukebox 1-2, Bowery Diner, NYC.jpg，画面右侧有一张带人像的唱片海报。
说明文字只写照片里看得见的和 Commons 文件描述里有的（西雅图 2008 年、康涅狄格州的电台博物馆）。
审查（ocr delegate preview）：未发现问题。测试：shell.py 通过；9 页 × 2 个宽度无报错、无横向溢出、无加载失败；两张新幻灯在电脑和手机宽度下截图看过。
至此九个物件页的图库都比原来多了至少一张授权照片。

## 2026-12-23 then-again：顶上只留一个条；WebKit 测试（v=50）

用户指出：Apple 顶上从来没有两个条。物件页和暗房页原来在站点顶栏下面还有一条页内导航（`.lnav`）。
改动：
- `o/story.js`、`darkroom/dr.js`：删掉 `nav.lnav`。`o/chrome.css`：`.lnav{display:none!important}`，首屏原来为了垫在第二条下面的 `margin-top:-52px` 归零。
- 第二条里那个蓝色按钮并进顶栏：`o/chrome.js` 的 `embedInit` 多一个参数 `cta`，随 `ready` 消息发给外壳；`index.html` 的 `setCta()` 据此改顶栏蓝色按钮的文字和去向（物件页是 “Try the look”，暗房页和其他页是 “Open the darkroom”），离开子页时还原。外壳只接受 `machine`、`machine/<a>`、`machine/<a>/<b>` 这种 hash，文字截断到 24 个字符。
- 顶栏 “Objects” 悬停时向下展开一个面板，照 Apple 顶栏的做法：左列九个物件（大字），右边两列是暗房和其他页面；下面的页面模糊变暗。离开、按 Esc、点任何一项或点阴影都会收起；键盘聚焦到 Objects 也会展开。≤900px 或触屏不出面板，仍用原来的菜单按钮。
- 页内的 “Pictures / In between / Then and now / Darkroom” 四个锚点链接随第二条一起去掉了，没有搬到别处。

另：相机那张照片改成整张显示，两侧补照片边缘的台面色（#d6cdb6）。

WebKit：装了 playwright 的 WebKit 26.6，用 iPhone 13 配置和桌面 Safari 宽度各跑 9 个地址（首页、4 个物件页、暗房页、暗房工具、时间线、About）：无报错、无横向溢出，首页视频在播。这是引擎层面的检查，不等于真机。

审查（ocr delegate preview）：
- 中：`setCta` 的输入来自同源 iframe 的消息，已校验 origin 和 source；hash 用正则限制，文字用 textContent 写入，不会注入标记。
- 未发现其他问题。
测试：shell.py 通过；10 个子页 × 2 个宽度：只有一个条、首屏顶到条下、标题在首屏内、无横向溢出；悬停 Objects 展开、Esc 收起、点暗房页蓝色按钮进入工具。

## 2026-12-23 then-again: bar and panels rebuilt at apple.com's measured values (v=51)

Scope: `then-again/index.html` (bar CSS, panel markup, panel script). The other 12 files change only `?v=50` to `?v=51`. Reviewed 13/13 files via `ocr delegate preview`; rules read, diff reviewed by hand.

Measured on apple.com/airpods at 1345 wide: bar 44px, solid rgb(250,250,252), position absolute, no blur, content 1024px; items 12px/400, rgba(0,0,0,.8), spread evenly. Panel: background rgb(250,250,252), transition .24s cubic-bezier(.4,0,.6,1), content 1024px with padding 40px top and 84px bottom; column label 12px #6e6e73; first column links 24px/600 #333336, other columns 12px/600; curtain rgba(232,232,237,.4) with blur(20px). Every bar item opens its own panel.

Changes
- At 834px and wider the bar is solid #fafafc with no border, 1024px content, brand at the left and the four links and two icons spread evenly; links are 12px. The blue button, the page title crumb and the menu button are hidden at that width (apple.com's bar has none of them). The object page's own hero button still opens the look.
- Each of Objects, Darkroom, Timeline and About opens a panel with its own columns. Moving between items swaps the content without closing. The look names in the panel are read from the seven cards already on the home page, so there is one list.
- Below 834px and on touch devices nothing changes: no panel, menu button as before.

Findings: none at High or Critical. `innerHTML` in the panel takes only strings from `CASES` and from the page's own look cards, no user or URL input.

Checked: `shell.py` passes; 8 addresses at 1345, 900, 820 and 390 wide, bar 44px, no horizontal overflow, no page errors; hover opens each of the four panels, clicking a panel link goes to `#o/record` and closes it, Escape closes it.

Not done: the bar is `position:fixed` here and `absolute` on apple.com (theirs scrolls away). Kept fixed because the music buttons live in it.

## 2026-12-23 then-again home: two closing bands, as on apple.com/airpods (v=52)

Scope: `then-again/index.html` (markup, CSS, one script block), new `then-again/img/band-walkman-1.webp` (a square crop of our own render `hero-walkman-5.jpg`). The other files change only `?v=51` to `?v=52`. All files in `ocr delegate preview` reviewed by hand.

Measured on apple.com/airpods at 1345 wide: after the compare and "consider" sections come two bands, 480px and 515px high. Each has a small mark, a 48px/52px weight-600 headline starting at x=183, then an outline pill button (17px, radius 980px) with a text link, or a single 17px blue link; the picture sits at the right, the second one a 307px square with four coloured cards stacked behind it. Our home page stopped after the looks section, so it was two sections short.

Changes
- Band 1 "Seventy years, on one line." with "See the timeline" and "About"; picture is our record-player render. The band's background is a gradient sampled from the render's own left edge so there is no seam.
- Band 2 "Look with the sound on." with one link that turns the site music on or off (it clicks the bar's music button and follows its `aria-pressed`); picture is the walkman render as a 307px square with four cards behind it.
- Both bands are rounded cards inset 15px, like the hero tiles, so the marble ground stays visible. On apple.com they run edge to edge; this is the one deliberate difference.
- Up to 734px wide the bands stack text over picture; headline 32px.

Findings: none at High or Critical. No new external requests; both pictures are our own renders, no third-party licence involved.

Checked: 1345, 900 and 390 wide: band heights 480 and 515 on desktop, headline at x=183, no horizontal overflow, no page errors; the link starts the music and its text changes to "Pause the music"; `shell.py` passes.

## 2026-12-23 then-again: only Objects keeps a panel (v=53)

Scope: `then-again/index.html` (panel script). Other files change only `?v=52` to `?v=53`. Diff reviewed by hand.

The user called the panels added in v=51 useless. The Timeline and About panels held one link each, and the Objects and Darkroom panels repeated each other's links.

Changes
- Darkroom, Timeline and About are plain links again and open nothing on hover.
- The Objects panel keeps one column: the nine objects and "See all nine". The "Open a look" and "More" columns are gone.
- The unused code that read the look names from the home page cards is removed.

Findings: none.

Checked: hover on Objects opens the panel with 10 links; hover on the other three opens nothing; moving from Objects to Darkroom closes the panel; clicking Darkroom goes to `#darkroom`; `shell.py` passes; no page errors.

## 2026-12-23 then-again darkroom tool: full control pass, two layout fixes (v=54)

Scope: `then-again/index.html` (one CSS block). Other files change only `?v=53` to `?v=54`. Diff reviewed by hand.

Control pass (headless Chrome, 1345 and 390 wide, sample photo and an uploaded 800×600 JPEG)
- 8 year looks and 13 film presets: each click changes the picture.
- Develop, Edit and Frame tabs each show their controls; no horizontal overflow.
- Exposure slider changes the picture; Reset look changes it back; Compare shows the unprocessed photo.
- Upload through `#dkFile`: picture changes and the size label reads "800 × 600".
- Export menu, Save file: JPEG (190 KB), PNG (2.1 MB) and WebP (222 KB) all download and open at 1244×1778; file name `then-again-1998.<ext>`. JPEG also exports at 390 wide.
- No page errors throughout.

Falsified during the pass (do not re-investigate): "Export does nothing" was my test clicking the menu button and waiting for a download; "size label stale after upload" was my test using the second-photo input `#dkFile2`.

Fixed
- Toolbar padding was `14px 190px 12px 64px` on desktop and `64px` on top on phones, left over from floating buttons that are gone. It left a 60px empty strip above the toolbar on phones. Now 12px 22px, and 10px 12px up to 820px wide, where the size label is hidden.
- Slider values sat 12px outside their row (the value column was 40px, the value's min-width 52px), so "0.92" hung past the export menu's edge. The column is now 52px. 15 of 15 values are inside their rows.

Checked: `shell.py` passes.

## 2026-12-23 then-again darkroom tool: the picture fits one window; roll functions tested (v=55)

Scope: `then-again/index.html` (one CSS block, one 1-line script). Other files change only `?v=54` to `?v=55`. Diff reviewed by hand.

Tested with a three-photo roll (headless Chrome, 1345 wide)
- Three thumbnails appear; "Paste to all" shows after "Copy settings" and runs without error.
- Export with "All photos" ticked downloads three files, `then-again-1998-01.jpg` to `-03.jpg`. No page errors.

Found and fixed
- On desktop the picture area was 747px high in a 745px window that also holds the 44px bar and the toolbar, so its lower part was below the fold. With a roll loaded the toolbar grows to 143px and the frame's bottom edge was at y=799 of 745, cut off.
- Now, from 821px wide, toolbar plus picture area fill exactly one window. A ResizeObserver on the toolbar writes its height to `--dkb`; the picture's max height is the window height minus the bar, the toolbar and the padding (floor 252px).
- Measured after the fix: 1345×745 picture bottom 713 with and without a roll; 1345×600 bottom 568; 1728×1000 bottom 966 and 905; 900×700 bottom 678. Phones are unchanged.

Falsified (do not retry): `max-height:100%` on the canvas does not work here, the grid row is auto-sized so the percentage has nothing to resolve against.

Findings: none. Checked: `shell.py` passes.

Not tested: RAW files.

## 2026-12-23 then-again home: the two closing bands removed (v=56)

Scope: `then-again/index.html`; `then-again/img/band-walkman-1.webp` deleted. Other files change only `?v=55` to `?v=56`. Diff reviewed by hand.

The user was asked whether the two bands added in v=52 (timeline, soundtrack) should stay and answered "删". Their markup, CSS block and the music-link script are removed; the home page again ends with the looks section and the footer. Do not add content sections below the looks section again without asking.

Findings: none. Checked: no `.band` element at 1345 and 390 wide, sections are heros, allobj, know; no horizontal overflow, no page errors; `shell.py` passes.
