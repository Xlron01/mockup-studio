# PROJECT_AUDIT.md — Mockup Studio
> آخر تحديث: مبني على قراءة `mockup_studio.html` كاملاً (6614 سطر).
> كل Feature اتفحصت في الكود الفعلي — مش افتراضات.

---

## 🗂️ LEGEND
| رمز | معنى |
|-----|-------|
| ✅ | مكتمل ويشتغل صح |
| ⚠️ | موجود لكن ناقص أو فيه مشكلة |
| ❌ | معمول غلط أو مكسور |
| 🔲 | موجود في الـ UI بس الـ Logic مش مكتمل |
| 🚫 | مبدأش اتعمل خالص |

---

## 1. CANVAS (منطقة الرسم)

### 1.1 Dimensions & Presets
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Canvas size 1600×1200 default | ✅ | `state.canvas = { width:1600, height:1200 }` |
| Preset selector (dropdown) | ✅ | `presetSelect` → يغير W/H مع `saveHistorySnapshot()` |
| Custom W/H inputs | ✅ | `canvasW`, `canvasH` مربوطين |
| Fit to Window auto-zoom | ✅ | `state.fitToWindow` + `fitZoom()` |
| Resize listener | ✅ | `window.addEventListener('resize', ...)` |

### 1.2 Zoom
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Zoom In / Out buttons (±25%) | ✅ | `state.zoom * 1.25` / `/ 1.25` |
| Zoom 100% | ✅ | `setZoom(1)` |
| Fit button | ✅ | `fitZoom()` |
| Zoom display chip | ✅ | `zoomChip` يتحدث في `renderCanvas()` |
| Zoom range 5%–400% | ✅ | `Math.max(0.05, Math.min(4, z))` |
| Pinch-to-zoom (trackpad/touch) | 🚫 | مفيش `wheel` event handler خالص |
| Scroll-wheel zoom | 🚫 | مش مبني |

### 1.3 Background
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Gradient presets grid | ✅ | `.bg-swatch` cards مربوطة |
| Solid color picker | ✅ | `canvasSolidColor` input |
| BG Image picker (3-col grid) | ✅ | `renderBgImagePicker()` من `/api/images` |
| BG Image upload | ✅ | `FileReader` + `state.bgLayer` |
| BG Image drag & position | ✅ | `renderLayerEl` + drag handler على `bg-stage` |
| BG Match Resolution button | ✅ | `_updateMatchBgResButton()` موجود |
| BG URL input | ✅ | `urlInput` في الـ sidebar |
| BG Video support | ✅ | `isVideoSrc()` + `<video>` tag |
| BG blur slider (0–40px) | ✅ | `state.bgBlur` → `filter:blur()` |
| BG noise slider (0–100%) | ✅ | `state.bgNoise` → SVG turbulence overlay |
| BG remove (clear) | ✅ | `state.bgLayer = null; state.bgGradient = null` |

### 1.4 Canvas FX Overlays
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Shadow Scene: none/shadow/shapes | ✅ | `state.shadowScene` + `_sceneDataUrl()` |
| Scene position: underlay/overlay | ✅ | `z-index` 1 أو 999 |
| Scene strength slider | ✅ | `shadowSceneStrength` → `opacity` |
| VFX: vignette | ✅ | CSS radial-gradient overlay |
| VFX: grain | ✅ | SVG turbulence |
| VFX: chromatic aberration | ✅ | `filter: blur + hue-rotate` مع offset |
| VFX: tilt_shift | ✅ | `backdrop-filter: blur` على top/bottom |
| VFX: none | ✅ | `state.vfx = 'none'` → الـ div ميتعملش |

### 1.5 Empty Canvas State
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Hint message (no layers) | ✅ | `#emptyHint` يظهر/يخفى في `renderCanvas()` |

---

## 2. LAYERS SYSTEM

### 2.1 Layer Data Model
| Property | Status | ملاحظة |
|----------|--------|---------|
| id, x, y, width, height | ✅ | موجودين في كل layer object |
| rotate (degrees) | ✅ | `-180 → +180` |
| scale (0–4×) | ✅ | |
| z (z-index) | ✅ | يتعيد فرز بعد reorder |
| opacity (0–100) | ✅ | → `style.opacity` |
| locked | ✅ | يمنع drag + resize + keyboard |
| hidden | ✅ | مش بيتعمل `render` ومش بيظهر في الـ list |
| name (custom) | ✅ | fallback لـ `_autoName()` |
| frame type | ✅ | browser/phone/laptop/tablet/none/bg |
| image / video src | ✅ | |
| crop { top,right,bottom,left } | ✅ | percentages |
| radius (border-radius) | ✅ | |
| radiusCorners (per-corner) | ⚠️ | الـ property موجود بس **مفيش UI** يعدله |
| shadow preset | ✅ | none/sm/md/lg/xl |
| style preset | ✅ | default/glass_light/glass_dark/liquid_glass/inset_light/inset_dark/outline/border |
| fillColor, fillOpacity, fillVisible | ✅ | للـ shapes والـ text |
| borderWidth, borderColor | ✅ | |
| textLayer, text | ✅ | |
| fontFamily, fontWeight, fontSize | ✅ | |
| lineHeight, letterSpacing | ✅ | |
| textAlign, verticalAlign | ✅ | |
| effects [] | ⚠️ | Only `drop-shadow` type مبني — باقي types (blur, inner-shadow) **مش بتشتغل** |
| shapeType | ✅ | rectangle/circle/line/triangle |
| isGroup, groupName, parentId | ⚠️ | موجودين لكن **Group rendering ناقص** (شرح تالت) |
| imageBox | ✅ | للـ crop البصري على صور الـ background |

### 2.2 Layer Operations
| Operation | Status | ملاحظة |
|-----------|--------|---------|
| Add Layer (+ button) | ✅ | `addLayer()` → frame:'browser' default |
| Upload Image (button) | ✅ | `handleImageUpload()` |
| Upload Image (drag & drop on canvas) | ✅ | `viewport.addEventListener('drop')` |
| Delete Layer | ✅ | `deleteLayer(id)` + undo snapshot |
| Duplicate Layer | ✅ | `duplicateLayer(id)` + offset +20/+20 |
| Lock / Unlock | ✅ | `toggleLayerLock()` |
| Hide / Show | ✅ | `toggleLayerVisibility()` |
| Rename (double-click) | ✅ | `renameLayer()` → inline input |
| Move Z: Bring to Front | ✅ | `moveLayerToFront()` |
| Move Z: Bring Forward | ✅ | `moveLayerZ(id, +1)` |
| Move Z: Send to Back | ✅ | `moveLayerToBack()` |
| Move Z: Send Backward | ✅ | `moveLayerZ(id, -1)` |
| Group Selection (Ctrl+G) | ✅ | `createGroupFromSelection()` |
| Ungroup (Ctrl+Shift+G) | ✅ | `ungroupLayer()` |
| Frame Selection (Ctrl+Alt+G) | ✅ | `frameSelection()` → creates group with frame:'browser' |
| Drag & Drop reorder (in layer list) | 🚫 | **مش مبني** — الـ layer list ليها drag events في الـ CSS بس مفيش JS logic للـ reorder |
| Multi-select (click list) | ✅ | `state.selectedIds[]` |
| Multi-select (Shift+click) | ⚠️ | مبني في بعض الأماكن بس مش consistent |

### 2.3 Layer Drag & Resize (on canvas)
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Drag to move | ✅ | `mousedown` → `mousemove` + RAF |
| Resize (8 handles: NW/N/NE/E/SE/S/SW/W) | ✅ | `attachResizeHandles()` |
| Resize respects crop region | ✅ | handles مبنية بناءً على `layer.crop` |
| Selection outline (dashed) | ✅ | `.layer-outline` div |
| Selection outline on multiselect | ✅ | secondary outline على الـ غير-primary |
| Locked layer: no drag | ✅ | `if (!isLayerLocked(id)) ...` |
| Locked layer: no resize handles | ✅ | handles مش بتتعمل لو locked |
| Shift+drag = constrain axis | 🚫 | مش مبني |
| Alt+drag = duplicate | 🚫 | مش مبني |

### 2.4 Crop Mode
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Enter crop mode (✂ button) | ✅ | `enterCropMode()` |
| Crop handles (N/E/S/W) | ✅ | `attachCropHandles()` |
| Drag crop handles | ✅ | percent-based with `layer.crop` |
| Crop sliders panel (T/R/B/L) | ✅ | `cropS_top/right/bottom/left` |
| Done button | ✅ | `exitCropMode({commit:true})` |
| Cancel button | ✅ | `exitCropMode({commit:false})` → snapshot restore |
| Crop snapshot on enter | ✅ | `state.cropSnapshot` |
| Esc cancels crop | ✅ | في الـ keydown handler |
| Panel hides other controls in crop mode | ✅ | `state.cropMode` → `renderLayerControls()` يعرض crop-only panel |

### 2.5 Groups
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Group data structure | ✅ | `isGroup:true, parentId, expanded` |
| Auto-naming | ✅ | `'Group'` أو `'Frame N'` |
| Group في layer list | ⚠️ | `renderLayerList()` بتعمل tree لكن **الـ children مش بتتعرض nested** صح في الـ HTML |
| Group expand/collapse | ⚠️ | `layer.expanded` property موجود بس **مفيش toggle button** في الـ rendered list |
| Group move (drag all children) | 🚫 | **مبني غلط** — drag على الـ group ما بيحركش الـ children |
| Group resize (scale all children) | 🚫 | مش مبني |
| Group delete → delete children | ✅ | `deleteLayer()` بتحذف الـ children |

---

## 3. FRAMES (Device Mockups)

| Frame Type | Renders | كامل |
|-----------|---------|-------|
| browser | ✅ | ✅ بار + dots + URL |
| phone | ✅ | ✅ notch + screen |
| laptop | ✅ | ✅ screen + base |
| tablet | ✅ | ✅ |
| none (raw) | ✅ | ✅ |
| bg (background) | ✅ | ✅ |

---

## 4. TEXT LAYERS

| Feature | Status | ملاحظة |
|---------|--------|---------|
| Insert text (T tool) | ✅ | click on canvas → creates text layer |
| Inline text edit (double-click layer) | ✅ | `_enterTextEdit()` → contenteditable div overlay |
| Font family selector | ✅ | loaded from `/api/fonts` |
| Font weight selector | ✅ | |
| Font size | ✅ | |
| Line height | ✅ | |
| Letter spacing | ✅ | |
| Text align: left/center/right | ✅ | |
| Vertical align: top/middle/bottom | ✅ | |
| Fill color (text color) | ✅ | |
| Text wrapping | ✅ | `white-space:pre-wrap` |
| Text overflow (no auto-resize) | ⚠️ | لو النص طول الـ layer ما بتكبرش تلقائياً |
| Inline text bold/italic shortcuts | 🚫 | مش مبني |
| Multiple text styles in one layer | 🚫 | مش مبني |

---

## 5. SHAPES

| Feature | Status | ملاحظة |
|---------|--------|---------|
| Rectangle | ✅ | |
| Circle | ✅ | |
| Line | ✅ | fixed 4px height |
| Triangle | ✅ | CSS borders trick |
| Fill color | ✅ | |
| Fill opacity | ✅ | |
| Fill visible toggle | ✅ | |
| Shape outline stroke (border) | ✅ | `borderWidth` + `borderColor` |
| Gradient fill | 🚫 | مش مبني |
| Custom polygon | 🚫 | مش مبني |

---

## 6. RIGHT SIDEBAR (Properties Panel)

### 6.1 Transform Section
| Feature | Status | ملاحظة |
|---------|--------|---------|
| X, Y position inputs | ✅ | `lc_x`, `lc_y` |
| Width, Height inputs | ✅ | `lc_w`, `lc_h` |
| Rotate slider (-180 → +180) | ✅ | snap-to-zero at ±2° |
| Rotate reset (click value) | ✅ | `lc_rv_wrap` click |
| Scale slider (10–400%) | ✅ | snap-to-100 at ±3 |
| Scale reset | ✅ | |

### 6.2 Appearance Section
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Opacity slider (0–100%) | ✅ | |
| Corner radius slider | ✅ | global radius |
| Per-corner radius (TL/TR/BR/BL) | ⚠️ | `radiusCorners` property موجود بس **مفيش UI** |
| Shadow presets (none/sm/md/lg/xl) | ✅ | |
| Style presets (8 cards) | ✅ | glass/liquid/inset/outline/border |
| Border preset row (Solid/Dashed/Dotted) | 🔲 | الـ CSS classes موجودة بس **الـ JS logic مش complete** — بيحط solid border بس مش بيغير style |

### 6.3 Fill & Stroke
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Fill color swatch (opens native picker) | ✅ | |
| Fill hex input | ✅ | validate `#RRGGBB` |
| Fill opacity input | ✅ | |
| Fill visible toggle (eye) | ✅ | |
| Stroke/border width slider | ✅ | |
| Stroke color swatch | ✅ | |
| Stroke hex input | ✅ | |
| Gradient fill toggle | 🚫 | مش مبني |

### 6.4 Effects
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Add effect button | ✅ | adds `drop-shadow` type |
| Effect toggle (enable/disable) | ✅ | `enabled` flag |
| Effect delete | ✅ | `splice` من الـ array |
| Drop-shadow effect | ✅ | `offsetX, offsetY, blur, color` |
| Inner shadow | 🚫 | type موجود في الـ plan بس مش مبني |
| Blur effect | 🚫 | مش مبني |
| Edit effect parameters (sliders) | 🚫 | **مفيش UI لتعديل الـ offsetX/Y/blur/color** — بيضيف الـ effect بس مش ممكن تغير قيمه |

### 6.5 Image Controls (when image layer selected)
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Image picker grid (3×n) | ✅ | |
| Upload new image | ✅ | |
| URL input | ✅ | |
| Crop mode button (✂) | ✅ | |
| BG Remove (Magic ✨) | ⚠️ | الـ button موجود والـ library بتتحمل، بس بتحتاج server path `/static-ai/` — **بتفشل locally بدون backend** |
| Frame type switcher | ✅ | |

### 6.6 Typography Controls (text layers only)
| Feature | Status | ملاحظة |
|---------|--------|---------|
| Edit text button | ✅ | |
| Font family dropdown | ✅ | |
| Font weight dropdown | ✅ | |
| Font size | ✅ | |
| Line height | ✅ | |
| Letter spacing | ✅ | |
| Text align buttons | ✅ | |
| Vertical align buttons | ✅ | |
| Fill color / hex / opacity | ✅ | |

---

## 7. TOOLS (Bottom Toolbar)

| Tool | Key | Status | ملاحظة |
|------|-----|--------|---------|
| Select/Move | V | ✅ | default tool |
| Draw Frame | F (قديم) / # | ✅ | click on canvas → frame layer |
| Insert Shape | R | ✅ | click → shape picker |
| Insert Text | T | ✅ | click on canvas → text layer |
| BG Remove | ✨ | ⚠️ | triggers `magicBgRemoveBtn.click()` — يشتغل بس محتاج backend |
| Active state styling | — | ✅ | `.active` class |

---

## 8. KEYBOARD SHORTCUTS

| Shortcut | Action | Status |
|----------|--------|--------|
| V | Select/Move tool | ✅ |
| T | Text tool | ✅ |
| R | Shape tool | ✅ |
| F | Frame tool | ✅ |
| Escape | Deselect / Cancel crop | ✅ |
| Delete / Backspace | Delete layer(s) | ✅ |
| Arrow keys | Nudge 1px | ✅ |
| Shift + Arrows | Nudge 10px | ✅ |
| Ctrl+Z | Undo | ✅ |
| Ctrl+Shift+Z / Ctrl+Y | Redo | ✅ |
| Ctrl+D | Duplicate | ✅ |
| Ctrl+C | Copy layer(s) | ✅ |
| Ctrl+V | Paste (offset +20,+20) | ✅ |
| Ctrl+G | Group | ✅ |
| Ctrl+Shift+G | Ungroup | ✅ |
| Ctrl+Alt+G | Frame Selection | ✅ |
| Ctrl+R | Rename | ✅ |
| ] | Bring Forward | ✅ |
| [ | Send Backward | ✅ |
| Ctrl+] | Bring to Front | ✅ |
| Ctrl+[ | Send to Back | ✅ |
| Ctrl+Shift+L | Lock/Unlock | ✅ |
| Ctrl+Shift+H | Hide/Show | ✅ |
| Escape in input | Blur input | ✅ |

**❌ Shortcuts in Context Menu that DON'T match actual behavior:**
- `]` في الـ menu label كـ "Bring to Front" بس في الكود `]` = Forward (بس +1)
- Context menu بيعرض `Ctrl+]` = Bring Forward بس في الكود `Ctrl+]` = Bring to Front

---

## 9. UNDO / REDO

| Feature | Status | ملاحظة |
|---------|--------|---------|
| History stack (max 50) | ✅ | `state.history.past` |
| Undo | ✅ | `undo()` |
| Redo | ✅ | `redo()` |
| Snapshot: canvas + layers + bg + fx | ✅ | `saveHistorySnapshot()` |
| Snapshot: clipboard / selectedId | ❌ | مش بيتحفظ في الـ snapshot — بعد undo الـ selection ممكن تبقى stale |
| Undo history persisted to server | 🚫 | in-memory فقط |

---

## 10. EXPORT

| Feature | Status | ملاحظة |
|---------|--------|---------|
| Export PNG | ✅ | `html-to-image` → `toCanvas()` |
| Export removes selection handles | ✅ | `updateCanvasSelection()` before snapshot |
| Export at 1× pixel ratio | ✅ | `pixelRatio:1` |
| Export at 2× (Retina) | 🚫 | مش مبني — hardcoded `pixelRatio:1` |
| Export WebM video (5s) | ✅ | `MediaRecorder` + 100 frames @ 20fps |
| Export with correct filename | ✅ | `mockup-WxH-timestamp.png` |
| Export disables crop mode temporarily | ✅ | `state.cropMode = false` في `withFullSizeCanvas()` |
| Export to clipboard | 🚫 | مش مبني |
| Export SVG | 🚫 | مش مبني |
| Export JPEG (quality setting) | 🚫 | مش مبني |

---

## 11. DRAFTS & PERSISTENCE (Server-dependent)

| Feature | Status | ملاحظة |
|---------|--------|---------|
| Save draft (POST /mockup-studio/api/folders) | ✅ | `saveCurrentAsDraft()` |
| Load draft (click in tree) | ✅ | `_applyCanvasState()` |
| Delete draft | ✅ | `_api('DELETE', '/drafts/' + draftId)` |
| Rename draft | ✅ | `_api('PATCH', ...)` |
| Create folder | ✅ | `createFolder()` |
| Rename folder | ✅ | in tree events |
| Delete folder | ✅ | in tree events |
| Draft thumbnail (240px) | ✅ | `_captureThumbnail()` |
| **Auto-save** | 🚫 | **مش مبني — manual save فقط** |
| LocalStorage fallback | 🚫 | **مفيش fallback لو السيرفر مش شغال** — كل حاجة تتضيع على refresh |
| Draft re-folder | ✅ | folder picker |
| Pages system (multi-page) | 🔲 | في الـ HTML في `pages-section` بس **static placeholder فقط** — مفيش logic للـ multiple pages |

---

## 12. LEFT SIDEBAR (Layers Panel)

| Feature | Status | ملاحظة |
|---------|--------|---------|
| Layer list render (z-order, reversed) | ✅ | highest z → top of list |
| Layer thumbnail preview | ✅ | `background-image` on `.layer-thumb` |
| Layer auto-name | ✅ | `_autoName()` |
| Layer type icon | ✅ | 📄/🖼/▶/T/⬜/📦 |
| Layer hidden state (dim) | ✅ | `.layer-hidden` class → `opacity:0.35` |
| Layer locked badge | ✅ | 🔒 badge على الـ item |
| Right-click context menu | ✅ | 14 actions |
| Double-click to rename | ✅ | `renameLayer()` |
| Layer selection highlight | ✅ | `.active` class |
| Multi-select highlight | ✅ | |
| Drag & Drop reorder in list | 🚫 | **مش مبني** — في الكود الحالي مفيش draggable attribute أو drop zone على الـ list items |
| Hierarchy indentation (depth) | ✅ | `data-depth` attribute |
| Group expand/collapse toggle | 🚫 | expanded property موجود بس مفيش toggle UI |

---

## 13. BUGS مؤكدة

| Bug | درجة الخطورة | تفاصيل |
|-----|-------------|---------|
| Context menu shortcut labels غلط | Medium | `]` label = "Bring to Front" بس behavior = "Forward +1" |
| Effect params غير قابلة للتعديل | High | بتضيف drop-shadow بـ defaults جامدة، مفيش UI لتغيير `offsetX/Y/blur/color` |
| Group drag لا يحرك children | High | drag على group layer في الـ canvas بيحرك الـ group object بس الـ children مش بتتحرك |
| Group expand/collapse | Medium | `layer.expanded` موجود بس مفيش زرار |
| Per-corner radius | Low | property موجود بس مفيش UI |
| Draft loss on refresh | High | لو البراوزر اتقفل بدون save كل الشغل يتضيع |
| BG Remove يحتاج backend | Medium | يفشل locally بسبب `/static-ai/` path |
| `fillVisible` logic معكوس | Low | `layer.fillVisible = layer.fillVisible === false` → logical NOT غلط عند initial state |

---

## 14. MISSING FEATURES (الأهم للإضافة)

بالأولوية:

1. **Scroll-wheel zoom** على الـ canvas
2. **Layer list drag & drop reorder**
3. **Effect params editor** (offsetX, offsetY, blur, color per-effect)
4. **Group rendering & move** (children يتحركوا مع الـ parent)
5. **LocalStorage fallback** للـ draft persistence
6. **Auto-save** كل X دقايق
7. **Per-corner radius UI**
8. **Export 2× Retina PNG**
9. **Gradient fill** للـ shapes
10. **Shift+click multi-select** consistent في الـ canvas
