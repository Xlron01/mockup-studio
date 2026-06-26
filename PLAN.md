# Mockup Studio — Development Plan & Progress

## Overview

A full-featured Figma-style mockup composer built as a single-page vanilla JS frontend
(`mockup_studio.html`) + Flask backend (`mockup.py`). Used to wrap screenshots in
browser/phone/laptop/tablet frames and stack them into Dribbble-style compositions.

---

## Architecture

| File | Role |
|---|---|
| `app/templates/mockup_studio.html` | Entire frontend (~5920 lines HTML+CSS+JS) |
| `app/routes/mockup.py` | Flask routes — fonts, images, drafts, folders |
| `app/__init__.py` | Flask app factory |
| `fonts/` | 43 font directories, 289 font files (.ttf/.otf/.woff/.woff2/.eot) |
| `package.json` | npm deps: `@imgly/background-removal@^1.7.0`, `onnxruntime-web@^1.26.0` |

---

## Layout (3-Tier Figma-Style)

```
┌──────────┬──────────────────────────┬──────────────────┐
│  LEFT    │        CENTER            │  RIGHT           │
│  SIDEBAR │                          │  SIDEBAR         │
│          │  ┌────────────────────┐  │                  │
│ Layers   │  │   CANVAS           │  │  Contextual      │
│ Tree     │  │   (zoomable)       │  │  Properties      │
│          │  │                    │  │                  │
│ + Add    │  │   ┌──Toolbar──┐   │  │  When nothing    │
│   Layer  │  │   │ V T R F ✨│   │  │  selected:       │
│          │  │   └───────────┘   │  │  - Canvas dims   │
│ Group    │  │                    │  │  - BG color      │
│ Ungroup  │  │                    │  │  - Gradients     │
│          │  │                    │  │  - Image picker  │
│          │  │                    │  │  - Effects       │
│          │  │                    │  │  - Drafts        │
│          │  └────────────────────┘  │                  │
│          │                          │  When layer      │
│          │                          │  selected:       │
│          │                          │  - Position/Size │
│          │                          │  - Typography    │
│          │                          │  - Fill/Stroke   │
│          │                          │  - Effects       │
│          │                          │  - BG Remover    │
└──────────┴──────────────────────────┴──────────────────┘
```

---

## State Object

```js
const state = {
  canvas: { width: 1600, height: 1200 },
  bgGradient: null,        // CSS background string
  bgLayer: null,           // { image, x, y, width, height, rotate, scale }
  layers: [],              // All layer objects
  selectedId: null,        // Primary selection ('BG' or 'L<n>')
  selectedIds: [],         // Multi-select array
  availableImages: [],
  availableFonts: [],      // [{family, files:[{url,weight,style,format}]}]
  activeTool: 'SELECT_MOVE', // SELECT_MOVE | INSERT_TEXT | DRAW_FRAME | INSERT_SHAPE | BG_REMOVE
  zoom: 0.4,
  fitToWindow: true,

  // Canvas Effects
  bgNoise: 0,              // 0-100%
  bgBlur: 0,               // 0-40px
  shadowScene: 'none',     // 'none' | 'shadow' | 'shapes'
  shadowScenePosition: 'underlay',
  shadowSceneStrength: 50,
  vfx: 'none',             // 'none' | 'vignette' | 'grain' | 'chromatic' | 'tilt_shift'

  // Crop Mode
  cropMode: false,
  cropTargetId: null,
  cropSnapshot: null,

  // Text Editing
  editingTextLayerId: null,
}
```

### Layer Schema

```js
{
  id: 'L1',
  frame: 'none' | 'browser' | 'phone' | ...,
  image: null | 'url',
  x: 0, y: 0,
  width: 400, height: 300,
  rotate: 0, scale: 1,
  z: 1,
  locked: false,
  radius: 0,
  shadow: 'none',
  style: 'default',
  crop: { top: 0, right: 0, bottom: 0, left: 0 },
  radiusCorners: null,
  borderWidth: 0,
  borderColor: '#000000',
  imageBox: null,
  opacity: 100,

  // Stage 20 — Text Layer
  textLayer: false,
  text: '',
  fontFamily: 'Inter',
  fontWeight: '400',
  fontSize: 32,
  lineHeight: 1.3,
  letterSpacing: 0,
  textAlign: 'left',
  verticalAlign: 'top',
  fillColor: '#ffffff',
  fillOpacity: 100,
  fillVisible: true,
  fillType: 'solid',
  effects: [],

  // Stage 20 — Shape Layer
  shapeType: null,         // 'rectangle' | 'circle' | 'line' | 'triangle'

  // Stage 20 — Hierarchy
  parentId: null,          // ID of parent group, or null for root
  isGroup: false,
  groupName: '',
  expanded: true,
}
```

---

## Completed Features

### Stage 18.x — Foundation

- [x] Canvas scaled wrapper layout (18.2)
- [x] Video layer support with preview badge (18.2)
- [x] BG image picker with thumbnails (18.2)
- [x] Surgical canvas update (don't rebuild on every edit) (18.5)
- [x] Selection-only DOM update (18.5)
- [x] Unified snapshot helper (18.6)
- [x] Export engine swap to html-to-image (18.6)
- [x] Custom drag handler replacing moveable.js (18.7/18.10)
- [x] Per-layer visual presets (18.8)
- [x] Click-away to deselect (18.8)
- [x] Keyboard shortcuts: Escape, Arrow keys, Delete (18.8)
- [x] Zoom-to-fit on boot (18.8)

### Stage 19.x — Advanced Canvas

- [x] STYLE preset grid (19a)
- [x] BORDER corner presets (19a)
- [x] Per-side crop sliders T/R/B/L (19b)
- [x] Crop clip-path on content (19b.1 → 19i)
- [x] Canvas BG Noise overlay (SVG turbulence) (19c)
- [x] Canvas BG Blur (CSS filter) (19c)
- [x] Shadow Scene textures (underlay/overlay) (19d)
- [x] VFX presets (vignette/grain/chromatic/tilt-shift) (19e)
- [x] Drafts & Folders tree (server-persisted) (19f)
- [x] BG resolution match button (19h)
- [x] Quality hint for high-res BG sources (19h)
- [x] On-canvas crop mode with amber handles (19i)
- [x] Layer content clipped wrapper (19i)
- [x] Border stroke separate from radius (19i)
- [x] Layer resize to match source media aspect (19j)
- [x] Layer stage outline (accent ring + transition) (19j)
- [x] Layer fade-in animation (19j)
- [x] Crop bake/cancel with snapshot (19k)
- [x] Per-corner radii (19i)
- [x] Export: hide selection visuals, restore zoom (19p)

### Stage 20 — Figma-Style Features (Current Session)

- [x] **ONNX Runtime import map** for background removal (importmap + named export)
- [x] **Bottom Toolbar** — 5 tools: Move(V), Text(T), Shape(R), Frame(F), BG Remove(✨)
- [x] **Tool State Machine** — `setActiveTool()`, toggle on re-click, cursor change
- [x] **Keyboard shortcuts** — V/T/R/F for tools, Escape resets to Move
- [x] **Text Layer Colors** — `getCanvasBrightness()` for high-contrast defaults
- [x] **Font Auto-Discovery** — Backend `GET /api/fonts` scans `/fonts/`, frontend `loadFonts()` injects `@font-face` CSS
- [x] **Font dropdown** — Populated dynamically from `state.availableFonts`
- [x] **Contextual Right Sidebar** — `renderCanvasControls()` when nothing selected, `renderLayerControls()` when layer selected
- [x] **Canvas Properties** — Dimensions, presets (Dribbble/IG/Twitter/YouTube/custom), solid color picker, gradients, image picker
- [x] **Canvas Effects** — Noise, Blur, Shadow Scene, VFX (all wired dynamically)
- [x] **Drafts Panel** — Save/Load/Delete drafts with server persistence
- [x] **Layer Properties** — Position, size, rotation, opacity, fill, border, radius, shadow
- [x] **Typography Panel** — Font family, weight, size, line-height, letter-spacing, alignment, vertical-align
- [x] **Fill & Stroke Controls** — Color picker, opacity, visibility toggle
- [x] **Effects List Renderer** — Add/toggle/delete effects per layer
- [x] **BG Remove Button** — "✨ Magic BG Remove" with event delegation
- [x] **Layer Hierarchy** — `parentId`, `createGroupFromSelection()`, `ungroupLayer()`
- [x] **Recursive Tree Rendering** — `renderLayerList()` with indent, toggle, group icons
- [x] **Multi-Select** — `state.selectedIds[]`, Ctrl+Click toggle, Shift+Click range
- [x] **Multi-Drag** — Drag all selected layers together
- [x] **Multi-Delete** — Delete/Backspace removes all selected layers
- [x] **Layer Tree Icons** — Text/Shape/Image/Group/Frame indicators
- [x] **Group Selection Button** — Selects entire group
- [x] **Ungroup Button** — In layer tree for group layers
- [x] **WYSIWYG Text Editing** — Inline `<textarea>` on canvas, auto-resize, Ctrl+Enter to commit, Esc to cancel
- [x] **Double-Click Text Edit** — Enter editing mode on double-click of text layer
- [x] **Edit Text Sidebar Button** — "✏️ Edit Text on Canvas" replaces old textarea
- [x] **Auto-Delete Empty Text** — Empty layers auto-deleted on commit
- [x] **DRAW_FRAME Tool** — Click-and-drag with ghost frame preview, creates browser frame layer
- [x] **INSERT_SHAPE Tool** — Dropdown menu (rectangle/circle/line/triangle), click to place
- [x] **Shape Layer Renderer** — `_shapeLayerHTML()` generates SVG/CSS for each shape type
- [x] **Background Removal Module** — ES Module with `@imgly/background-removal@1.7.0`, named export, CDN config, progress tracking
- [x] **duplicateLayer Deep Copy** — Copies `crop`, `imageBox`, `radiusCorners`, `effects`
- [x] **Syntax Fix** — Removed extra `}` at line 3473, balanced braces (1022/1022)
- [x] **State Consistency** — `addLayer()` and `enterCropMode()` update both `selectedId` and `selectedIds`
- [x] **3-Tier Layout** — Left=C_layers, Center=Canvas+Toolbar, Right=Contextual

### Backend (mockup.py)

- [x] `GET /mockup-studio` — Renders Jinja2 template
- [x] `GET /mockup-studio/api/images` — Lists images in `images/` folder
- [x] `GET /mockup-studio/images/<filename>` — Serves image files
- [x] `GET /mockup-studio/api/fonts` — Scans `fonts/` directory, derives family names, returns JSON
- [x] `GET /mockup-studio/fonts/<path>` — Serves font files with correct MIME types
- [x] Draft/Folder CRUD via SQLAlchemy (MockupDraft, MockupFolder models)

### Keyboard Shortcuts

| Key | Action |
|---|---|
| `V` | Move tool |
| `T` | Text tool |
| `R` | Shape tool |
| `F` | Frame tool |
| `Escape` | Reset tool to Move / Deselect / Cancel crop |
| `Arrow keys` | Nudge selected layers (Shift = 10px) |
| `Delete / Backspace` | Delete selected layers |
| `Ctrl+G` | Group selection |
| `Ctrl+D` | Duplicate selected layer |
| `Ctrl+Enter` | Commit text editing |

---

## Remaining Tasks

### Priority 1 — Critical Testing & Bug Fixes

- [ ] **Runtime test in browser** — Start Flask server, open in browser, verify no console errors
- [ ] **BG Removal CDN** — Verify `staticimgly.com` CDN loads correctly (was changed from `unpkg.com` due to CORS). Currently using `jsdelivr.net` — needs verification
- [ ] **Font dropdown population** — Verify `GET /api/fonts` returns correct JSON and fonts appear in dropdown
- [ ] **WYSIWYG text editing** — Test: click Text tool → canvas → type → Ctrl+Enter saves → Esc cancels
- [ ] **Double-click text edit** — Test: double-click existing text → textarea appears → edit → commit
- [ ] **Multi-select on canvas** — Test: Ctrl+Click multiple layers → drag group → outlines visible
- [ ] **Multi-select drag** — Test: drag one of multiple selected layers, all move together
- [ ] **Grouping** — Test: select 2+ layers → Ctrl+G → collapses in tree → expand/collapse works
- [ ] **Ungrouping** — Test: select group → click ungroup → children return to root
- [ ] **Shape placement** — Test: R → click dropdown → select shape → click canvas → shape appears
- [ ] **Frame drawing** — Test: F → click-drag → ghost frame follows mouse → release creates frame
- [ ] **Contextual sidebar switch** — Test: click nothing = canvas props; click text = typography panel; click image = image props
- [ ] **Export PNG** — Test: export button → renders at 1:1 → downloads PNG
- [ ] **Draft save/load** — Test: save draft → appears in tree → load restores state

### Priority 2 — Known Issues

- [ ] **Flask 500 on `/api/folders`** — Database issue, separate from frontend. Needs DB migration or fix
- [ ] **BG Removal progress UI** — Currently only logs to console. Need visible progress bar in sidebar
- [ ] **BG Removal CDN reliability** — `jsdelivr.net` CDN for `@imgly/background-removal@1.7.0` — needs runtime testing. Previous `staticimgly.com` config was for the data models, not the library itself
- [ ] **withFullSizeCanvas restore** — After export, `state.selectedId` is restored but `state.selectedIds` is not (line 5365)

### Priority 3 — Missing Figma-Standard Features

- [ ] **Undo/Redo** — No undo stack exists. Need to implement state snapshots or command pattern
- [ ] **Copy/Paste layers** — Ctrl+C/Ctrl+V not implemented
- [ ] **Alignment tools** — No align left/center/right/top/middle/bottom or distribute
- [ ] **Canvas zoom** — No scroll-wheel zoom or pinch-to-zoom (only fit-to-window)
- [ ] **Z-index drag reorder** — Layers can only be moved up/down one step, not drag-reordered in tree
- [ ] **Layer locking from canvas** — Lock icon exists in tree but no lock toggle on canvas
- [ ] **Image upload** — No drag-drop upload or file picker (relies on backend `images/` folder)
- [ ] **Smart Guides** — No snap-to-grid, snap-to-edge, or alignment guides
- [ ] **Layer names** — Layers use auto-generated IDs, no user-renamable names
- [ ] **Opacity slider on canvas** — Opacity is in sidebar but no direct manipulation on canvas
- [ ] **Resize handles** — Only basic drag resize, no proportional lock, no numeric precision
- [ ] **Multi-select with rubber band** — No marquee/lasso selection (only Ctrl+Click and Shift+Click)
- [ ] **Text wrap/fit** — Text doesn't auto-wrap to layer bounds (uses textarea overflow)
- [ ] **Gradient editor** — Only preset gradients, no custom gradient stops editor
- [ ] **Export to SVG** — Only PNG export exists
- [ ] **Touch/mobile support** — Desktop-only, no touch event handlers

### Priority 4 — Polish

- [ ] **Loading states** — No skeleton/spinner during font loading or image fetching
- [ ] **Empty state** — No welcome screen or tutorial for first-time users
- [ ] **Right-click context menu** — No context menu on layers or canvas
- [ ] **Layer search/filter** — No search box in layers panel
- [ ] **Canvas ruler** — No ruler or measurement overlay
- [ ] **Dark/Light theme toggle** — Currently hardcoded dark theme
- [ ] **Responsive sidebar** — Sidebars don't collapse on narrow screens
- [ ] **Performance** — Large numbers of layers may cause jank (no virtualization)

---

## File Change History

### This Session's Changes

1. `app/templates/mockup_studio.html` — Major rewrite (~2000+ lines added/modified)
   - ONNX importmap fix
   - Font auto-discovery + loadFonts()
   - Bottom toolbar + tool state machine
   - DRAW_FRAME click-and-drag
   - INSERT_SHAPE dropdown + placement
   - 3-tier layout restructure
   - Contextual right sidebar
   - Layer hierarchy (parentId, groups, recursive tree)
   - Multi-select (Ctrl+Click, Shift+Click, multi-drag)
   - WYSIWYG inline text editing
   - Double-click text edit
   - Edit text sidebar button
   - Syntax fix (extra brace removal)
   - State consistency fixes

2. `app/routes/mockup.py` — Font discovery routes
   - `GET /api/fonts` — Scans `fonts/` directory
   - `GET /fonts/<path>` — Serves font files with MIME types

3. `run.py` — Minor modifications (pre-existing or auto-format)

---

*Last updated: 2026-06-19*
