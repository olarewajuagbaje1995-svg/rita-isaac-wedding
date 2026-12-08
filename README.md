# Rita & Isaac — The Art of Forever

A premium, cinematic digital wedding invitation for **Rita Aruoriwo-Oghene** and **Isaac Tolulope**, Saturday 23rd January 2027 at AR EVENT PLACE, Agbarho, Delta State, Nigeria.

Built with HTML5, CSS3 and vanilla JavaScript — no backend, no build step, no paid APIs. Static-hosting ready (Vercel, Netlify, GitHub Pages, etc.).

---

## Project structure

```
rita-isaac-wedding/
├── index.html
├── favicon.svg
├── favicon.ico
├── .gitignore
├── README.md
├── css/
│   ├── variables.css      # design tokens (colours, typography, spacing)
│   ├── style.css          # all section styles
│   ├── animations.css     # keyframes, envelope, lightbox, puzzle
│   └── responsive.css     # mobile-first overrides
├── js/
│   ├── wedding-data.js    # single source of truth for all content
│   ├── main.js            # opening sequence, nav, scroll, music, back-to-top
│   ├── countdown.js       # timezone-aware countdown
│   ├── puzzle.js          # 3x3 sliding photo puzzle
│   ├── gallery.js         # gallery grid + lightbox
│   ├── calendar.js        # .ics "add to calendar" generator
│   ├── audio.js           # soundtrack player (user-gesture gated)
│   └── interactions.js    # programme toggle + WhatsApp RSVP links
├── assets/
│   ├── images/
│   │   ├── hero-couple.jpg
│   │   ├── couple-portrait-01.jpg
│   │   ├── couple-portrait-02.jpg
│   │   └── engagement-01.jpg
│   ├── audio/             # place your soundtrack here (soundtrack.mp3)
│   ├── icons/
│   ├── ASSET-INVENTORY.md # record of every asset and its source
└── ...
```

---

## How to run locally

No build step is required. Open `index.html` directly in a browser, or serve it with any static file server so that relative paths and modules load correctly:

```bash
# Using Node (npx http-server)
npx http-server -p 8080

# Using Python
python -m http.server 8080
```

Then open `http://localhost:8080`.

**Tip:** Always serve via HTTP rather than double-clicking `index.html`, otherwise ES modules may be blocked by the browser's file:// restrictions.

---

## Content configuration — `js/wedding-data.js`

Nearly all text is centralized in `js/wedding-data.js` as a single `weddingData` object. Edit it to personalize the invitation without touching HTML.

### Change the names

```js
couple: {
  bride: "Rita Aruoriwo-Oghene",
  groom: "Isaac Tolulope",
  display: "Rita & Isaac"
},
monogram: "R | I"
```

The `display` value is used on the opening cover and hero; `bride`/`groom` are used in the formal invitation and RSVP messages.

### Update the wedding date

```js
date: "2027-01-23",
time: "13:00",
timezone: "Africa/Lagos",
dateDisplay: "Saturday, 23rd January, 2027",
timeDisplay: "1:00 PM",
```

The countdown in `js/countdown.js` and the `.ics` calendar file in `js/calendar.js` both derive their timestamps from `weddingData.date`/`weddingData.time`/`weddingData.timezone` automatically — changing the date here updates every part of the site. No other file needs editing.

### Update the venue

```js
venue: {
  name: "AR EVENT PLACE",
  address: "Along Ewhere Road, before the Glass Church, Agbarho, Delta State, Nigeria"
},
```

The venue name/address feed the formal invitation, venue section, Google Maps link, and the `.ics` calendar file automatically.

### Change the RSVP number

```js
contact: {
  display: "0904 809 9590",
  whatsapp: "2349048099590"
},
```

The `whatsapp` value (international format, no `+`) is used to build the "Joyfully Accept" / "Unfortunately Decline" WhatsApp links via `encodeURIComponent`. The RSVP message bodies live in `weddingData.rsvp.acceptMessage` / `declineMessage`.

---

## Photographs

### Replace photographs

All images are referenced from `js/wedding-data.js` under `weddingData.images`:

```js
images: {
  hero: "assets/images/hero-couple.jpg",
  couplePortrait01: "assets/images/couple-portrait-01.jpg",
  couplePortrait02: "assets/images/couple-portrait-02.jpg",
  engagement01: "assets/images/engagement-01.jpg",
  gallery02: null,
  gallery03: null,
  storyPhoto01: null,
  closingPhoto: null
}
```

To replace a photo, overwrite the file at the same path (same name/format) or update the path here. Use portrait-oriented photos for the hero and story tiles so nothing is stretched.

Only real downloaded photographs are referenced — no stock images were substituted. `gallery02`, `gallery03`, `storyPhoto01`, and `closingPhoto` are `null` until the couple supplies the original files; the corresponding gallery/story slots render as editable placeholder tiles.

See `assets/ASSET-INVENTORY.md` for the full record of source URLs, dimensions, and extraction status.

---

## Soundtrack — `assets/audio/`

No soundtrack was supplied, so the floating music control renders in a **disabled/inactive** state ("No soundtrack"). To add music:

1. Place your licensed romantic instrumental file at `assets/audio/soundtrack.mp3`.
2. Refresh — the control becomes active and playback starts only after a guest taps it (browsers block autoplay with sound).

The music control respects the `music-btn` play/pause and mute states and shows an animated equalizer while playing.

---

## Story & programme

### Update the story

Edit `weddingData.story.stages` in `js/wedding-data.js`. Each stage has `title`, `body`, `image` (path or `null`), and `details` (placeholder note). The current story content is an **editable placeholder** — the couple should supply their real relationship story (how they met, the connection, the journey, the promise).

### Update the programme

Edit `weddingData.programme` in `js/wedding-data.js`. Only `1:00 PM — Wedding Ceremony` is confirmed; all other entries are marked `confirmed: false` with placeholder notes so they are not presented as confirmed until the family supplies them.

The "VIEW PROGRAMME / HIDE PROGRAMME" toggle expands/collapses the timeline with smooth animation.

---

## Deployment

The site is 100% static — upload the whole folder to any static host.

### Vercel

1. Push the folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), "Add New Project", import the repo.
3. Framework preset: "Other" / no build command. Output directory: the repo root.
4. Deploy. Vercel assigns a `.vercel.app` domain.

### Netlify

1. Push the folder to a GitHub repository.
2. Go to [netlify.com](https://netlify.com), "Add new site" → "Import an existing project".
3. Build command: leave blank. Publish directory: `.` (repo root).
4. Deploy. Netlify assigns a `.netlify.app` domain.

### Connect a custom domain

- **Vercel:** Project Settings → Domains → Add your domain → follow the DNS instructions (A record / CNAME).
- **Netlify:** Site settings → Domain management → Add custom domain → follow the DNS instructions.

Both platforms provision free SSL automatically.

---

## Browser support & accessibility

- Semantic HTML, keyboard-navigable controls, ARIA labels on buttons and the lightbox dialog.
- Lightbox supports arrow keys, Escape, and focus trapping.
- Respects `prefers-reduced-motion` (animations disabled).
- Mobile-first layout tested at 360px, 375px, 390px, 414px, 430px and desktop (1440px).
- Lazy-loading for below-the-fold images; the hero image is preloaded.

---

## Credits & source

Reference site researched: https://withjoy.com/rita-and-tolu (displayed as "Rita & Tolu fOREVFER").

**Important discrepancy noted:** the reference site uses the name "Tolu", while this project's authoritative couple is **Rita Aruoriwo-Oghene** and **Isaac Tolulope** ("Rita & Isaac"), wedding Saturday 23rd January 2027. The reference site published no personal relationship story, venue address, or ceremony time, so those are editable placeholders in `js/wedding-data.js` and should be confirmed by the couple before sharing publicly.

No stock or unrelated wedding photographs were used. Only photographs downloaded from the public reference site are included; missing assets are documented in `assets/ASSET-INVENTORY.md`.

---

## License

This is a custom build for Rita & Isaac. All photographs and the soundtrack (when supplied) remain the property of the couple.
