# JavaScript and Styles Audit

**Project:** Rita & Isaac — The Art of Forever (wedding invitation)  
**Date:** 2026-12-08  
**Scope:** Read-only review of all JavaScript modules and CSS variables. No code was modified.  
**Files reviewed:**
- `js/wedding-data.js`
- `js/main.js`
- `js/countdown.js`
- `js/puzzle.js`
- `js/gallery.js`
- `js/calendar.js`
- `js/audio.js`
- `js/interactions.js`
- `css/variables.css`
- `index.html` (for module wiring and element references)
- `css/style.css`, `css/animations.css`, `css/responsive.css` (for CSS variable usage)

---

## 1. Module inventory and loading order

`index.html` loads all modules as ES modules at the end of `<body>` (lines 570–577):

```html
<script type="module" src="js/wedding-data.js"></script>
<script type="module" src="js/main.js"></script>
<script type="module" src="js/countdown.js"></script>
<script type="module" src="js/puzzle.js"></script>
<script type="module" src="js/gallery.js"></script>
<script type="module" src="js/calendar.js"></script>
<script type="module" src="js/audio.js"></script>
<script type="module" src="js/interactions.js"></script>
```

`wedding-data.js` loads first, which is correct — every other module imports `weddingData` from it. `main.js` additionally imports from `audio.js`. All modules run at module-evaluation time; most self-initialize by calling their `init*()` function at the bottom of the file.

---

## 2. Per-file analysis

### 2.1 `js/wedding-data.js`

**Purpose:** Central configuration object for the entire wedding invitation. All editable content (names, date, venue, images, story, programme, calendar event, RSVP messages) lives here so it can be changed without touching HTML or other JS files.

**Important functions/responsibilities:** None — it is a data-only module exporting a single `weddingData` constant. It defines:
- `couple`, `families`, `date`, `time`, `timezone`, `dateDisplay`, `timeDisplay`
- `venue` (name + address)
- `dressCode` array
- `contact` (phone + WhatsApp)
- `scripture` text and reference
- `closing` line
- `images` (hero, portraits, engagement; several are `null` placeholders)
- `story` (heading, subheading, 5 stages — all placeholder `details` text)
- `programme` (3 items; only the ceremony is `confirmed: true`)
- `rsvp` (WhatsApp accept/decline messages)
- `googleMapsUrl`
- `calendar` (.ics event fields)
- `source` (reference URL)

**Connections:** Imported by `countdown.js`, `puzzle.js`, `gallery.js`, `calendar.js`, `audio.js` (indirectly), and `interactions.js`. It is the single source of truth for all content.

**Issues identified:**
- Several image fields are `null` (`gallery02`, `gallery03`, `storyPhoto01`, `closingPhoto`) — flagged in comments as "not yet supplied". This is intentional and documented.
- `dressCodeHashtag` is `null` — no hashtag has been invented (documented as intentional).
- The `calendar.start`/`calendar.end` fields (`"20270123T130000"` / `"20270123T150000"`) are **not used** by `calendar.js` — `buildIcs()` hardcodes the UTC timestamps instead. This is duplication that can drift out of sync if the date changes.
- Story `details` fields are placeholder text ("Placeholder content. The couple should supply the real story.").

**Complete?** Yes — as a configuration module it is complete, though much of its content is explicitly marked as placeholder awaiting the couple's input.

---

### 2.2 `js/main.js`

**Purpose:** Controls the cinematic opening envelope sequence and all global page interactions (smooth scroll, mobile nav, scroll reveals, scroll progress, back-to-top, music control).

**Important functions/responsibilities:**
- `startOpeningSequence()` — timed sequence: seal glow → seal fade → flap opens → card rises → finish
- `finishOpening()` — hides the opening overlay, removes it from DOM, then calls `initGlobalInteractions()`
- `skipOpening()` — immediate skip of the intro sequence
- `initGlobalInteractions()` — orchestrates: smooth scroll, nav, scroll reveals, scroll progress, back-to-top, music
- `initSmoothScroll()` — anchor-link smooth scrolling with header offset
- `initNav()` — mobile menu toggle + scrolled nav state + IntersectionObserver for active section highlighting
- `initScrollReveals()` — IntersectionObserver-based `.reveal` animation triggering
- `initScrollProgress()` — scroll progress bar width
- `initBackToTop()` — show/hide + scroll-to-top
- `initMusic()` / `audioSyncUI()` — music button state sync with audio module
- `initPuzzle` re-exports `ensureAudio` (line 283)

**Connections:**
- Imports `weddingData` (unused) and several functions from `./audio.js`.
- Reads DOM elements by ID: `opening`, `btnOpen`, `skipIntro`, `waxSeal`, `envelopeFlap`, `envelopeBase`, `invitationCard`, `mainNav`, `navLinks`, `navMenuBtn`, `navMobile`, `backToTop`, `scrollProgress`, `musicBtn`, `musicLabel`, `musicControl`.
- These IDs are all defined in `index.html`.
- Calls `initGlobalInteractions()` only after the opening sequence completes or is skipped.

**Issues identified:**
- `weddingData` is imported but never used (line 6). Harmless but dead import.
- `musicPlaying` variable (line 41) is assigned in `initMusic()` and `audioSyncUI()` but never read anywhere — dead state.
- `audioSyncUI()` is called at line 256 inside `initMusic()` but defined at line 267. This works because function declarations are hoisted and `initMusic` runs at runtime after module load, but the ordering is confusing.
- `ensureAudio` is re-exported from `main.js` (line 283) though no consumer in this project imports it from there.
- `initMusic()` calls `ensureAudio()` then immediately checks `isAvailable()`. Since `ensureAudio()` creates an `Audio` element and the `canplaythrough`/`error` events are asynchronous, `hasAudio` may still be `false` at the moment of the check, even if the soundtrack file exists. This can cause the music control to be wrongly disabled. See cross-module issue #3 below.

**Complete?** Yes — the opening sequence and all global interactions are fully implemented and wired to the HTML.

---

### 2.3 `js/countdown.js`

**Purpose:** Timezone-aware countdown to Saturday, 23 January 2027, 1:00 PM Africa/Lagos.

**Important functions/responsibilities:**
- `pad(n)` — zero-pads numbers to 2 digits
- `render(days, hours, minutes, seconds)` — updates the four countdown DOM elements, adds `number-flip` animation class to changed values
- `update()` — computes diff between now and target timestamp; calls `render()` or `finishCountdown()`
- `finishCountdown()` — hides active countdown, shows "done" state, clears interval
- `initCountdown()` — guards on element existence, calls `update()` once, starts `setInterval(update, 1000)`
- `beforeunload` cleanup — clears the interval

**Connections:**
- Imports `weddingData` (unused).
- Reads DOM elements by ID: `cd-days`, `cd-hours`, `cd-minutes`, `cd-seconds`, `countdownActive`, `countdownDone` — all defined in `index.html` (lines 240–262).
- Exports `TARGET_TIMESTAMP` (no consumer in this project).

**Issues identified:**
- `weddingData` is imported but unused.
- The target timestamp is hardcoded as `TARGET_STRING = "2027-01-23T13:00:00+01:00"` rather than derived from `weddingData.date` / `weddingData.time` / `weddingData.timezone`. If the wedding date is changed in `wedding-data.js`, the countdown will not reflect it. This duplicates the date config.
- `initCountdown()` guard at line 114 uses `&&` logic: `if (!units.days && !countdownActive && !countdownDone) return;`. It only returns early when **all three** are null. If any one exists (e.g., `units.days` but not `units.hours`), execution continues and `update()` will throw when accessing a null element. In practice `index.html` defines all four unit elements, so this does not manifest, but the guard is fragile — it should use `||` or check each element individually.
- `console.debug` at line 21 logs target info — harmless in production but a debug statement left in.

**Complete?** Yes — the countdown is fully functional for the current page structure.

---

### 2.4 `js/puzzle.js`

**Purpose:** Playable 3x3 sliding photo puzzle. Starts solved, performs random legal moves to guarantee a solvable configuration, and detects completion.

**Important functions/responsibilities:**
- `selectPuzzleImage()` — picks hero image from `weddingData` with fallback path
- `buildBoard()` — creates 9 tile divs, assigns background-position slices of the source image, attaches click/touch handlers
- `randomLegalMoves(count)` — performs random legal slides from the empty tile to guarantee solvability
- `shuffle()` — resets to solved state, runs 80 random moves, resets move counter, hides completion modal
- `renderTiles()` — writes `state` permutation into DOM tile positions and background images
- `attemptMove(pos)` — validates adjacency, animates the slide via CSS custom properties (`--tile-from`, `--tile-to`), swaps state, increments moves, checks completion
- `checkCompletion()` — compares `state` to `SOLVED`, shows modal, locks board
- `initPuzzle()` — wires reset button and modal outside-click handler

**Connections:**
- Imports `weddingData` for the hero image URL.
- Reads DOM elements by ID: `puzzleBoard`, `puzzleMoves`, `puzzleReset`, `puzzleComplete` — all in `index.html` (lines 353–366).
- Exports `puzzleImage` (no consumer).
- CSS custom properties `--tile-from` / `--tile-to` are set in JS and consumed by the `tileSlide` keyframe in `animations.css` (lines 158–161).

**Issues identified:**
- `weddingData` import is used only for the image URL; if `weddingData.images.hero` is missing, it falls back to a hardcoded path — reasonable.
- `attemptMove()` accesses `board.classList.contains("lock")` (line 153). `board` is guaranteed non-null here because click/touch handlers are only attached in `buildBoard()` which returns early if `!board`. Safe in practice.
- Clicking outside the completion modal calls `shuffle()` which immediately reshuffles the puzzle. A user clicking outside to dismiss the modal may not expect a brand-new puzzle. This is a UX/design choice, not a bug.
- No keyboard accessibility for tile movement (tiles are `div` elements, not focusable). The puzzle is mouse/touch only.

**Complete?** Yes — fully implemented, playable, and solvable by construction.

---

### 2.5 `js/gallery.js`

**Purpose:** Renders a photo gallery grid with a lightbox (prev/next, close, keyboard navigation, focus trapping).

**Important functions/responsibilities:**
- `renderGallery()` — builds gallery items from `galleryImages` (non-null images from `weddingData`), adds placeholder tiles if fewer than 3 real images exist
- `injectLightbox()` — injects the lightbox HTML into `document.body` once
- `openLightbox(index)` — opens lightbox at a given image index
- `attachLightboxControls(ov)` — attaches click handlers for close/prev/next/backdrop; attaches keyboard handler once
- `closeLightbox()` — closes lightbox, removes keyboard listener, restores body overflow
- `showImage(index)` — wraps around the gallery image list
- `handleLightboxKeydown(e)` — Escape, ArrowLeft/Right, and Tab focus-trapping inside the lightbox

**Connections:**
- Imports `weddingData` for image URLs.
- Reads `galleryGrid` by ID (index.html line 381).
- Injects `#lightbox` into `document.body` at runtime.
- Exports `galleryImages` (no consumer).
- Styled by `style.css` (gallery section) and `animations.css` (lightbox keyframes and layout).

**Issues identified:**
- `galleryImages` contains exactly 4 real images (hero, couplePortrait01, couplePortrait02, engagement01). `placeholderCount = Math.max(0, 3 - galleryImages.length)` = 0, so no placeholder tiles are rendered. If fewer than 3 images were supplied, placeholders would appear — this is defensive and correct.
- `lightboxKeydownHandler` is declared at line 157, after `attachLightboxControls()` references it at line 128. Since `attachLightboxControls` is only invoked at runtime (from `openLightbox`, after user interaction), by which time the whole module has evaluated, `lightboxKeydownHandler` is in scope (initialized to `null`). No temporal dead-zone error in practice, but the forward reference is fragile.
- Lightbox nav buttons are positioned at `left: -4.5rem` / `right: -4.5rem` (animations.css lines 283–284), outside the overlay; on very small screens they may be off-canvas. `responsive.css` adjusts their position for phones ≤430px.
- The lightbox is injected into `document.body`, not into a specific container. This is fine for a full-screen overlay.

**Complete?** Yes — fully implemented lightbox with keyboard support and focus trapping.

---

### 2.6 `js/calendar.js`

**Purpose:** Generates and downloads a `.ics` calendar file for the wedding ceremony.

**Important functions/responsibilities:**
- `formatIcsDate(ts)` — formats a timestamp as `YYYYMMDDTHHMMSSZ` (UTC)
- `escapeIcs(text)` — escapes backslashes, semicolons, commas, and newlines for .ics compliance
- `buildIcs()` — constructs the full .ics file content (VEVENT + VALARM)
- `downloadIcs()` — creates a Blob, object URL, triggers a download, revokes the URL
- `initCalendar()` — attaches click handler to `#addToCalendar`

**Connections:**
- Imports `weddingData` (only `c.uid` is used from `weddingData.calendar`; title/description/location come from `weddingData.calendar`, but start/end are hardcoded).
- Reads `#addToCalendar` by ID (index.html line 404).
- The calendar section in `index.html` (lines 388–407) also contains a static table (`#calendarTable`, `#calendarWeekdays`, `#calendarDays`) that is **never populated by any JavaScript**.

**Issues identified:**
- `buildIcs()` hardcodes `Date.UTC(2027, 0, 23, 12, 0, 0)` and `Date.UTC(2027, 0, 23, 14, 0, 0)` instead of deriving them from `weddingData.calendar.start`/`end` or `weddingData.date`/`weddingData.time`. The `weddingData.calendar` fields `start: "20270123T130000"` and `end: "20270123T150000"` are defined but unused. If the wedding date changes in `wedding-data.js`, the .ics file will not update. This is duplication of config.
- `weddingData.calendar.timezone` (`"Africa/Lagos"`) is defined but not used in the .ics output (the file stores UTC only, which is correct behavior, but the timezone field is unused).
- The `.ics` DTSTART/DTEND are 12:00–14:00 UTC (= 13:00–15:00 Lagos), which matches the intent but is hardcoded.
- The calendar table in `index.html` (`calendarTable`, `calendarWeekdays`, `calendarDays`) has no JS to populate it — it renders as an empty static table. Missing functionality.

**Complete?** Partially — the .ics download works, but the date is hardcoded (not driven by `weddingData`), and the calendar grid table in the HTML is never populated.

---

### 2.7 `js/audio.js`

**Purpose:** Audio manager for the wedding soundtrack. Creates (but does not autoplay) an `Audio` element on first user interaction. Gracefully deactivates if no soundtrack file exists.

**Important functions/responsibilities:**
- `ensureAudio()` — lazily creates `new Audio(AUDIO_SRC)`, sets up `canplaythrough`/`error`/`play`/`pause` listeners
- `getAudio()` — returns the audio element, creating it if needed
- `isAvailable()` — returns `hasAudio` (true once `canplaythrough` or `play` fires)
- `isPlaying()` — `!audioEl.paused && !audioEl.ended`
- `play()` / `pause()` / `toggle()` — playback control with promise-catch for blocked autoplay
- `mute()` / `unmute()` / `setMuted()` / `isMuted()` — mute state
- `setVolume(v)` — clamps volume to [0, 1]

**Connections:**
- Imported by `main.js` (functions: `ensureAudio`, `isAvailable`, `isPlaying`, `play`, `pause`, `toggle`, `setMuted`, `isMuted`).
- `AUDIO_SRC = "assets/audio/soundtrack.mp3"` — no such file is referenced elsewhere in the project; no audio file is supplied (documented in `wedding-data.js` header).
- Exports all functions plus `AUDIO_SRC`.

**Issues identified:**
- Race condition with `main.js`: `initMusic()` calls `ensureAudio()` then immediately `isAvailable()`. Since `canplaythrough` fires asynchronously, `hasAudio` is likely still `false` at check time, so even a present soundtrack would show the control as inactive on first load. The control only becomes active after a `canplaythrough` or `play` event, but `initMusic` has already returned by then. This means the music control is effectively always inactive unless the user interacts and some other path re-checks availability. (No re-check exists.)
- `play()` catches the autoplay-blocked promise silently — correct behavior per browser policy.
- `pause` event listener is empty (no state change) — harmless.

**Complete?** Yes as a graceful-degradation audio manager, but the music control will appear inactive even when a soundtrack file exists due to the timing race described above.

---

### 2.8 `js/interactions.js`

**Purpose:** Expand/collapse programme timeline toggle and WhatsApp RSVP links.

**Important functions/responsibilities:**
- `createWhatsAppLink(message)` — builds `https://wa.me/<phone>?text=<encoded>` link
- `initRsvpLinks()` — sets `href` on `#rsvpAccept` and `#rsvpDecline` from `weddingData.rsvp`
- `setExpanded(state)` — toggles `.open` class on `#programmeCollapse`, updates button text and `aria-expanded`
- `initInteractions()` — wires toggle button click, sets initial collapsed state, initializes RSVP links

**Connections:**
- Imports `weddingData` for WhatsApp phone and RSVP messages.
- Reads `#toggleProgramme`, `#programmeCollapse`, `#rsvpAccept`, `#rsvpDecline` by ID — all in `index.html` (lines 421, 424, 524, 532).
- Exports `setExpanded` and `expanded`. Note: `expanded` is a primitive boolean exported by value, so consumers get a snapshot, not a live binding (no current consumers anyway).

**Issues identified:**
- `setExpanded(false)` is called at init (line 52), which sets the button text to "VIEW PROGRAMME" and removes `.open`. The CSS `.programme-collapse { display: none; }` / `.programme-collapse.open { display: block; }` handles visibility. Correct.
- `initRsvpLinks()` guards on `weddingData.rsvp` existence and on button existence — defensive and correct.
- The `expanded` export is a primitive; if any future module imports it expecting reactivity, it will be stale. No current consumer.

**Complete?** Yes — fully implemented for the current page structure.

---

## 3. Cross-module and cross-file issues

| # | Issue | Files involved | Severity |
|---|-------|---------------|----------|
| 1 | Wedding date hardcoded in `countdown.js` (`TARGET_STRING`) and `calendar.js` (`Date.UTC(...)`), duplicated from `wedding-data.js`. Changing the date in one place won't propagate. | `countdown.js`, `calendar.js`, `wedding-data.js` | Medium (maintainability) |
| 2 | `calendar.js` does not use `weddingData.calendar.start`/`end` or `timezone`; the .ics DTSTART/DTEND are hardcoded. | `calendar.js`, `wedding-data.js` | Medium |
| 3 | Audio availability race: `initMusic()` checks `isAvailable()` immediately after `ensureAudio()`, before the async `canplaythrough` event can set `hasAudio = true`. Music control may show inactive even with a valid soundtrack. | `audio.js`, `main.js` | Medium (functional) |
| 4 | Calendar table (`#calendarTable`, `#calendarWeekdays`, `#calendarDays`) in `index.html` is never populated by JS. | `calendar.js`, `index.html` | Low (missing feature) |
| 5 | `weddingData` imported but unused in `main.js`, `countdown.js`, `calendar.js`. | `main.js`, `countdown.js`, `calendar.js` | Low (dead code) |
| 6 | `expanded` exported as a primitive from `interactions.js` — not a live binding. | `interactions.js` | Low (future hazard) |
| 7 | `gallery.js` forward-references `lightboxKeydownHandler` (declared after the function that uses it). Works at runtime but is fragile. | `gallery.js` | Low |

---

## 4. CSS variables audit

### 4.1 Variables defined in `css/variables.css`

| Variable | Value | Used elsewhere? |
|---|---|---|
| `--plum` | `#321624` | Yes |
| `--plum-dark` | `#211019` | Yes |
| `--plum-light` | `#4A293B` | Yes |
| `--burgundy` | `#681E35` | Yes |
| `--burgundy-light` | `#873D55` | Yes |
| `--dusty-rose` | `#B76E79` | Yes |
| `--rose-light` | `#E9C9D0` | Yes |
| `--rose-pale` | `#F4E3E4` | Yes |
| `--champagne` | `#D6B77A` | Yes |
| `--champagne-light` | `#E9D8B6` | **No** |
| `--ivory` | `#FFF8F0` | Yes |
| `--cream` | `#F6EEE6` | **No** |
| `--white` | `#FFFFFF` | Yes |
| `--text-dark` | `#38242C` | Yes |
| `--text-muted` | `#897780` | Yes |
| `--font-serif` | `"Cormorant Garamond", serif` | Yes |
| `--font-script` | `Allura, cursive` | Yes |
| `--font-sans` | `"Montserrat", sans-serif` | Yes |
| `--space-xs` | `0.5rem` | **No** |
| `--space-sm` | `1rem` | Yes |
| `--space-md` | `1.75rem` | Yes |
| `--space-lg` | `3rem` | Yes |
| `--space-xl` | `5rem` | Yes |
| `--radius-sm` | `0.5rem` | Yes |
| `--radius-md` | `1rem` | Yes |
| `--radius-lg` | `2rem` | Yes |
| `--transition-fast` | `0.25s ease` | Yes |
| `--transition-base` | `0.4s ease` | Yes |
| `--transition-slow` | `0.8s ease` | Yes |
| `--shadow-soft` | `0 10px 30px -10px rgba(0,0,0,0.35)` | Yes |
| `--shadow-deep` | `0 25px 60px -15px rgba(0,0,0,0.45)` | Yes |
| `--max-width` | `1024px` | Yes |

### 4.2 Variables used but NOT defined

None found. Every `var(--...)` reference in `style.css`, `animations.css`, `responsive.css`, and `variables.css` itself resolves to a variable defined in `variables.css`.

### 4.3 Variables defined but NOT used

Three variables are defined in `variables.css` but never referenced by `var()` anywhere in the stylesheets:

1. **`--cream`** (`#F6EEE6`) — defined at `variables.css:23`, never used.
2. **`--champagne-light`** (`#E9D8B6`) — defined at `variables.css:20`, never used.
3. **`--space-xs`** (`0.5rem`) — defined at `variables.css:35`, never used.

These are harmless (unused custom properties do not break rendering), but they are dead definitions that could be removed or put to use.

### 4.4 Custom properties set dynamically in JS

`--tile-from` and `--tile-to` are set via `tile.style.setProperty()` in `puzzle.js` (lines 172–173) and consumed with fallback values in `animations.css` (lines 159–160). This is intentional and correct.

---

## 5. Completeness summary

| File | Purpose | Complete? | Notes |
|---|---|---|---|
| `js/wedding-data.js` | Central config | Yes | Much content is placeholder (marked) |
| `js/main.js` | Opening sequence + global interactions | Yes | Minor dead code (unused import/var) |
| `js/countdown.js` | Timezone-aware countdown | Yes | Date hardcoded; fragile element guard |
| `js/puzzle.js` | 3x3 sliding puzzle | Yes | Touch/click only, no keyboard |
| `js/gallery.js` | Gallery + lightbox | Yes | Forward reference to handler var |
| `js/calendar.js` | .ics download | Yes (partial) | Date hardcoded; calendar table unpopulated |
| `js/audio.js` | Audio manager | Yes | Race condition keeps control inactive |
| `js/interactions.js` | Programme toggle + RSVP links | Yes | Primitive export (no live binding) |
| `css/variables.css` | Design system tokens | Yes | 3 unused variables |

### Overall assessment

The JavaScript implementation is well-structured, uses ES modules correctly, loads in the right dependency order, and gracefully degrades when assets (audio, images) are missing. Every module is wired to the corresponding IDs in `index.html`. All CSS variables used across the stylesheets are defined in `variables.css`; there are no undefined variable references.

The main issues are **config duplication** (wedding date hardcoded in `countdown.js` and `calendar.js` instead of being read from `wedding-data.js`), an **audio availability race condition** that can leave the music control permanently inactive, and an **unpopulated calendar table** in the HTML. None of these prevent the page from functioning, but they are worth addressing before launch.

---

*This report was prepared by reading the source files only. No code was executed, modified, or tested.*