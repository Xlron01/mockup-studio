<div align="center">

<br>

```
░  ░░░░  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
░░  ░░  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
░░░    ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
```

# Mockup Studio

**A multi-layer composer for designers who ship.**

Drop screenshots into device frames, stack them on a designer-grade canvas, add depth with Bg Effects and Shadow Scenes, then export a portfolio-grade PNG or a 5-second WebM loop. Local-first, browser-native, zero subscriptions.

[Live demo](#) · [Quick start](#quick-start) · [Self-host](#deployment) · [Why this exists](#why-this-exists)

<br>

</div>

---

## Why this exists

Designers who freelance face the same chore every week: take a screenshot of the site you built, drop it into a browser frame, place it on a Dribbble-grade composition, export. Existing tools either:

- charge ~$20/month for the privilege of a glorified canvas,
- assume you live in Figma and want yet another plugin, or
- give you a half-baked free tier that watermarks the output.

Mockup Studio is the open-source answer: **a single Flask app you run locally** (or self-host for your team), with the features the paid tools gate behind subscriptions — multi-layer composition, real device frames, video layers, drafts, crop-on-canvas, FX overlays, and high-resolution PNG / WebM export.

---

## Features

### Composition

| Feature | Notes |
| :--- | :--- |
| **Multi-layer canvas** | Up to 1600×1200 (default) or any custom size including 4K / 6K. Drag, resize, rotate, scale with GPU-smooth transforms. |
| **Device frames** | Browser (with URL bar), iPhone-style phone (notch), MacBook-style laptop (base + bezel), iPad-style tablet, raw image (no frame). |
| **Image & video layers** | PNG, JPG, WebP, GIF, SVG for stills; MP4, WebM, MOV, M4V for video. Videos autoplay muted+loop on the canvas. |
| **Auto aspect-fit on import** | Drop an image and the layer reshapes to match its natural aspect ratio, capped to canvas dims. No more squished screenshots. |

### Cropping that actually works

The crop UX is modeled on Photoshop's "Crop tool" — modal, focused, and **bakes the result into layer geometry on exit**.

1. Click the `✂` button in the quick-actions row → enters crop mode.
2. All other layer controls disappear; 4 amber crop handles + a dashed visible-region overlay appear on the canvas.
3. Drag the handles (or use the side-panel sliders).
4. Hit **Done** → the crop folds into the layer's width/height/x/y. Layer behaves like it was freshly added at the new size. Resize handles land at the right place — no floating handles in negative space.
5. **Cancel** or `Esc` restores the pre-crop snapshot.

### Visual treatment per layer

- **8 STYLE presets**: Default, Glass Light/Dark, Liquid Glass, Inset Light/Dark, Outline, Border
- **Border system**: master radius 0–400px + per-corner overrides (TL/TR/BL/BR) + stroke width 0–40px + colour picker
- **Drop shadows**: 5 alpha-aware presets (none / sm / md / lg / xl)
- **Rotation snap-to-0**: within ±2° rounds to 0. Click the value label to instant-reset
- **Scale snap-to-100%**: same UX, click value to reset

### Canvas-level effects

- **Bg Noise** — monochrome SVG turbulence overlay (0–100%)
- **Bg Blur** — CSS filter on the bg layer only (0–40px); gradient bg is unaffected
- **Shadow Scene** — soft diagonal shadow swathes OR abstract floating blobs, with underlay/overlay z-position and 0–100 strength
- **VFX preset** — Vignette / Grain / Chromatic / Tilt-shift (single overlay div, preset-specific CSS bundle)
- **Match BG resolution** — one-click bumps canvas to bg image's native dimensions so a 4K screenshot renders 1:1

### Drafts & Folders

Every composition is server-persisted. The full canvas state (canvas dims, bg, layers, all FX) plus a small thumbnail are saved as a row in SQLite. Organize into folders, reload any draft with one click, never lose work to a browser refresh.

### Export

| Format | What you get |
| :--- | :--- |
| **PNG** | Full-resolution rasterized via [`html-to-image`](https://github.com/bubkoo/html-to-image) — SVG `foreignObject` rendering, no transform distortion, captures CSS effects |
| **WebM** | 5-second loop (100 frames @ 20fps) recorded from the live canvas via `MediaRecorder` + `captureStream`. Video layers continue playing during capture |

### Keyboard shortcuts

| Key | Action |
| :--- | :--- |
| `↑↓←→` | Nudge selected layer 1 px |
| `Shift + ↑↓←→` | Nudge 10 px |
| `Ctrl + D` | Duplicate layer |
| `Del` / `Backspace` | Delete layer |
| `Esc` | Exit crop mode (cancel), then deselect |
| Click value label | Reset rotate / scale / radius to default |

---

## Quick start

### Prerequisites

- Python **3.11+** (tested on 3.14)
- Modern Chromium-based browser for export (Safari works for PNG, recent versions only for WebM)

### Run locally

```bash
# 1. Clone
git clone https://github.com/<you>/mockup-studio.git
cd mockup-studio

# 2. Virtualenv
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate

# 3. Dependencies
pip install -r requirements.txt

# 4. Generate a secret key
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
# Paste into .env as CONTROLROOM_SECRET_KEY=...

# 5. Init the database
alembic upgrade head

# 6. Run
python run.py
```

Open <http://localhost:5000/mockup-studio> and you're in.

### Project layout

```
mockup-studio/
├── app/
│   ├── __init__.py            # Flask factory
│   ├── config.py              # env + Fernet for secret storage
│   ├── db/
│   │   ├── models.py          # MockupFolder + MockupDraft
│   │   ├── session.py         # WAL pragmas, sessionmaker
│   │   └── migrations/        # Alembic
│   ├── routes/
│   │   └── mockup.py          # the studio blueprint + drafts API
│   └── templates/
│       └── mockup_studio.html # the entire single-page composer
├── images/                    # drop your screenshots here, served at /mockup-studio/images/
├── tests/                     # pytest (12 cover the blueprint)
├── alembic.ini
├── requirements.txt
└── run.py
```

### Drop your screenshots

`mockup-studio/images/` is the source folder for the studio's image picker. Drop any `.png`, `.jpg`, `.webp`, `.gif`, `.svg`, `.mp4`, `.webm`, `.mov`, or `.m4v` files there and they appear in the picker on next page load, newest first.

For privacy: this folder is local. The studio never uploads your screenshots anywhere.

---

## Deployment

Mockup Studio is a single Flask app with SQLite storage — easy to host anywhere that runs Python.

### Cloudflare-fronted self-host (recommended)

For a SaaS-style deployment with Cloudflare's free CDN + SSL + DDoS protection in front:

#### 1. Containerize

```dockerfile
# Dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN alembic upgrade head
EXPOSE 5000
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--threads", "4", "run:app"]
```

#### 2. Pick a backend host

Mockup Studio is a stateful Python app (SQLite + filesystem images), so it can't run on Cloudflare Workers directly. Use any of:

- **[Fly.io](https://fly.io)** — `fly launch` from the repo, persistent volume for the SQLite file
- **[Railway](https://railway.app)** — git-push deploy, attach a volume
- **[Render](https://render.com)** — free tier works for personal use, attach a disk
- **Your own VPS** — `docker compose up -d`, point a domain at it

#### 3. Front with Cloudflare

1. Add your domain to Cloudflare.
2. Create an `A` record → your backend host's IP, **proxied** (orange cloud).
3. SSL/TLS → **Full (strict)** for end-to-end encryption.
4. Rules → add a Page Rule to cache `/mockup-studio/images/*` and `/static/*` aggressively.
5. (Optional) Cloudflare R2 binding for storing exported PNGs/WebMs at scale.

#### 4. Production environment

```ini
# .env in production
CONTROLROOM_SECRET_KEY=<your-fernet-key>
DATABASE_URL=sqlite:////data/mockup-studio.db   # persistent volume mount
FLASK_ENV=production
```

> **Note:** Mockup Studio uses an `html-to-image` (SVG foreignObject) renderer that runs entirely in the browser. There is no server-side export pipeline — the server only needs to handle CRUD on drafts. This is what makes it cheap to host: a single CPU + 256 MB RAM container can comfortably handle dozens of concurrent designers.

### Static-frontend fork (Cloudflare Pages)

If you don't need server-persisted drafts, the studio's frontend is self-contained enough to fork into a pure static page. Drop the rendered `mockup_studio.html` into a Cloudflare Pages project and serve it from `*.pages.dev` — drafts will fall back to `localStorage` only. (Not bundled in this repo; a community fork would be welcome.)

---

## Architecture notes

These are the design decisions worth understanding before contributing.

### One template, no framework

The studio is **a single HTML file** (`app/templates/mockup_studio.html`) — Jinja shell, vanilla CSS, vanilla JavaScript. No React, no build step, no `node_modules`. Total weight under 150 KB rendered.

**Why:** the only state worth managing here is the canvas state, and that's a tiny object. A framework would add 200 KB of runtime to manage what a 30-line `state = {…}` already handles cleanly. The DOM is small and predictable.

### Surgical DOM updates

The big bug hunt of the studio's life was the "drag doesn't move until mouseup" bug (Stage 18.5). Root cause: every slider input fired a full `renderCanvas()` which removed and recreated every layer-stage in the DOM, orphaning the captured stage reference inside the drag handler.

The fix: `updateSelectedLayerStage()` touches only the affected `.layer-stage` element. No full rebuild during gesture activity. Drag closures keep their refs. This pattern is used everywhere — side-panel inputs, slider drags, FX changes — and it's the single biggest reason the app feels native.

### `bakeCrop` and `layer.imageBox`

When the user exits crop mode, the layer's width/height/x/y change to the visible region (the "bake"). To keep the image visually identical inside the smaller container, `layer.imageBox` stores fractional offsets — the image element renders at its pre-bake size + position, translated into negative space, clipped by the container.

Math:
```
newW = oldW × (1 − leftCrop% − rightCrop%)
newH = oldH × (1 − topCrop% − bottomCrop%)
layer.x = layer.x + cropLeftPx
layer.y = layer.y + cropTopPx
imageBox.x = (prev.x × oldW − cropLeftPx) / newW
imageBox.y = (prev.y × oldH − cropTopPx) / newH
imageBox.w = (prev.w × oldW) / newW
imageBox.h = (prev.h × oldH) / newH
```

Back-to-back bakes compose correctly thanks to the `prev` term. See `bakeCrop()` in the template for the full implementation.

### JSON state blob for drafts

`mockup_drafts.state` is a single JSON column, not a row of columns. The editor's state shape evolves every release — adding a new FX field, a new layer property — and a blob means **zero migrations** for those changes. Schema is versioned via `state.schema_version`; load-time upgraders can be added per version when needed.

### Export = SVG foreignObject

PNG export uses [`html-to-image`](https://github.com/bubkoo/html-to-image) which serialises the DOM into an SVG `foreignObject`, then rasterises via the browser's native SVG renderer. This was the fix to the Stage 18.6 distortion bug: `html2canvas` mishandles nested CSS transforms (`translate3d` on children of a `scale()` parent), squishing the export. SVG foreignObject delegates rendering back to the browser, so what's on screen is what hits the canvas.

WebM export pipes the same snapshot pipeline into an off-screen canvas, then feeds `captureStream()` into a `MediaRecorder` — 100 frames at 20fps = a 5-second clip that captures any video layers playing live.

---

## Tech stack

| Layer | Choice | Why |
| :--- | :--- | :--- |
| Backend | Flask 3 | Lean, well-documented, no build step |
| ORM | SQLAlchemy 2.x | Type-safe queries, declarative models |
| Migrations | Alembic | Standard, hand-editable for tricky cases |
| Storage | SQLite (WAL) | Single file, atomic backups, easy to deploy |
| Encryption | `cryptography.fernet` | Symmetric token storage at rest |
| Frontend | Vanilla JS + CSS | No bundler, no React tax |
| Image rasterisation | [html-to-image](https://github.com/bubkoo/html-to-image) | SVG foreignObject = native browser rendering |
| Video capture | `MediaRecorder` + `captureStream` | Built into every modern browser |

---

## Roadmap

Shipped:

- [x] Multi-layer canvas with drag / resize / rotate / scale
- [x] Browser / phone / laptop / tablet frames
- [x] Image + video layers
- [x] Per-layer STYLE presets, per-corner border, stroke
- [x] Drop shadow presets
- [x] Modal crop with on-canvas handles + bake-on-exit
- [x] Bg Effects (Noise + Blur)
- [x] Shadow Scene overlays (Shadow / Shapes, underlay / overlay)
- [x] VFX presets (Vignette / Grain / Chromatic / Tilt-shift)
- [x] Drafts + Folders persistence
- [x] PNG export (no distortion, captures CSS effects)
- [x] WebM export (5 s loop, captures live video layers)
- [x] Match BG resolution (4K bg support)
- [x] Auto aspect-fit when image is set

Next:

- [ ] Text layers + font picker (Stage 20)
- [ ] Animation tiers (parallax / fps), 6K image export, transparent video export (Stage 19g)
- [ ] Cloudflare R2 integration for exports + draft thumbnails
- [ ] Multi-canvas presentations (one composition with multiple shots)
- [ ] Public read-only share links (rendered server-side)
- [ ] Team mode (multi-user drafts with permissions)

---

## Contributing

This is a hand-crafted project — every commit is dual-gated (test pass + behavioural confirmation). Before opening a PR:

1. Read `app/templates/mockup_studio.html` end to end. It's one file; you'll get the model.
2. Run the test suite: `pytest tests/` — 12 should pass.
3. For UI changes, attach a before/after screenshot in the PR description.
4. For behaviour changes, add a `pytest` test or describe the manual reproduction in the PR.

Bug reports: open a GitHub issue with the smallest reproduction you can manage — a screenshot of the bad state, the steps to get there, and what browser + OS. Bonus points for a `state.layers` JSON dump from the console.

---

## License

[MIT](./LICENSE) — fork it, ship it, sell it, just don't sue the author.

---

<div align="center">
<sub>
Built in Cairo by <a href="mailto:ahmedalghra119@gmail.com">Ahmed</a>.
<br>
Runs in your browser. Respects your screenshots. Never phones home.
</sub>
</div>
