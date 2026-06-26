# AI_CONSTRAINTS.md — Mockup Studio
> ⚠️ هذا الملف إلزامي. أي AI يعمل على هذا المشروع يجب أن يقرأه أولاً قبل أي تعديل.
> القواعد هنا مبنية على الكود الفعلي لـ mockup_studio.html.
> مخالفة أي قاعدة = رجوع الكود للخلف أو كسر features موجودة.

---

## 🔴 NEVER DO (ممنوع بشكل مطلق)

### STATE MANAGEMENT
```
- NEVER mutate layer properties directly in the DOM — always go through state first.
- NEVER call renderAll() inside a drag/mousemove handler — use applyLayerTransform() or applyLayerVisuals() instead.
- NEVER save history snapshot during drag events — only on mouseup/pointerup.
- NEVER create a second state object — there is exactly ONE global `state` object.
- NEVER use localStorage as primary storage — the project uses a server API. localStorage is only for fallback.
```

### LAYER SYSTEM
```
- NEVER change the z-index of the bg layer (frame:'bg') above 0 — it is always z=0.
- NEVER allow drag/resize on locked layers (layer.locked === true).
- NEVER delete the bg layer — it persists forever; only clear its image/gradient.
- NEVER reorder layers by editing .style.zIndex directly on the DOM — always go through state.layers z-property and call reorderLayers().
- NEVER create a layer without a unique `id` — use _uid() function.
```

### DOM & RENDERING
```
- NEVER use innerHTML on #layerList or #canvas directly to clear and rewrite — use the reconciliation pattern in renderLayerList() and renderCanvas() that patches existing DOM nodes.
- NEVER add a new full-page modal or overlay that blocks the canvas — use the existing right sidebar panel system.
- NEVER use fixed pixel values for sidebar widths — left sidebar is always 240px, right sidebar is always 260px.
- NEVER add new <style> blocks for component-specific styles — add to the existing <style> section using the existing CSS variables.
- NEVER use inline style for colors — always use CSS variables (--accent-on-dark, --surface-2, --ink-1, etc.).
```

### EXPORT
```
- NEVER call html-to-image on the raw DOM without first calling withFullSizeCanvas() wrapper — it handles selection hiding, crop mode exit, and zoom normalization.
- NEVER set pixelRatio above 1 unless explicitly building the "Export 2x" feature.
```

### HISTORY / UNDO
```
- NEVER call saveHistorySnapshot() more than once per user action.
- NEVER save history inside loops (e.g., do not snapshot inside forEach over layers).
- NEVER push to history.past manually — always use saveHistorySnapshot().
- History max is 50 snapshots — NEVER change this limit without also updating the slice logic.
```

---

## 🟡 ALWAYS DO (إلزامي دائماً)

### WHEN ADDING A NEW LAYER PROPERTY
```
1. Add the property to the layer data model with a sensible default.
2. Add it to the _defaultLayer() factory function (or equivalent).
3. Handle it in applyLayerVisuals(id) — the function that reads state and applies to DOM.
4. Add its UI control to renderLayerControls().
5. Make sure saveHistorySnapshot() captures it (it captures state.layers[] entirely so usually automatic).
6. Document it in PROJECT_AUDIT.md under section 2.1.
```

### WHEN ADDING A NEW KEYBOARD SHORTCUT
```
1. Add the handler inside the existing keydown listener — do NOT create a new listener.
2. Check for focus-in-input guard: if (isTyping()) return;
3. Check for cropMode guard where needed.
4. Add it to the FUNCTIONAL_TREE.md section 15.
5. Add it to the .hint-bar display if it's a commonly used shortcut.
6. Update the context menu label if the shortcut appears there.
```

### WHEN ADDING A NEW TOOL (to bottom toolbar)
```
1. Add the tool button HTML inside .bottom-toolbar.
2. Add `data-tool="toolname"` attribute.
3. Add case in setActiveTool(toolName).
4. Add keydown handler case.
5. Tool MUST auto-revert to 'select' after placing an element (state.activeTool = 'select').
6. Document in FUNCTIONAL_TREE.md section 4.
```

### WHEN ADDING A NEW PANEL SECTION (right sidebar)
```
1. Section MUST collapse/expand (use existing .section-header + .section-body pattern).
2. All inputs MUST call saveHistorySnapshot() on change/blur — not on every keystroke.
3. Use existing input classes: .prop-input, .prop-label, .prop-row.
4. NEVER add a section that is visible when no layer is selected — check state.primaryId first.
5. Text-layer-only sections must check layer.textLayer === true before rendering.
6. Image-layer-only sections must check layer.image || layer.video before rendering.
```

### WHEN ADDING A NEW FRAME TYPE
```
1. Add the HTML template inside renderLayerEl() in the existing frame switch block.
2. Add the button to the frame type switcher in renderLayerControls().
3. Add frame dimensions to FRAME_DEFAULTS object if it has fixed aspect ratio.
4. Ensure the frame's screen/content slot has `position:relative` — required for imageBox positioning.
5. Add the CSS class .fr-{name} with matching styles.
```

### WHEN ADDING A NEW EFFECT TYPE
```
1. Add the type string to the effect picker dropdown.
2. Handle it in applyLayerVisuals() inside the effects loop.
3. Add its parameter sliders to the effect row in renderLayerControls().
4. Default values: { type:'typename', enabled:true, [params with safe defaults] }
```

---

## 🔵 CODE CONVENTIONS (اتبع هذا الـ Style)

### NAMING
```javascript
// Functions: camelCase, verb-first
addLayer(), deleteLayer(), renderLayerList(), applyLayerVisuals()

// State properties: camelCase
state.selectedIds, state.primaryId, state.cropMode

// CSS classes: kebab-case
.layer-stage, .layer-content, .prop-row, .section-header

// IDs: camelCase prefixed
#layerList, #panelNoSelection, #lc_x, #lc_w
// (right sidebar controls use lc_ prefix: lc = layer control)

// Constants: UPPER_SNAKE_CASE
FRAME_DEFAULTS, HISTORY_MAX, SHADOW_PRESETS
```

### LAYER ID GENERATION
```javascript
// ALWAYS use:
const id = _uid();   // returns 'l_' + random string
// NEVER use Date.now() alone — not unique enough under fast operations.
```

### ASYNC/AWAIT PATTERN
```javascript
// API calls: always use the _api() helper
const data = await _api('GET', '/drafts/' + id);
const result = await _api('POST', '/folders', { name: 'New' });
// NEVER use raw fetch() for the project's own API endpoints.
```

### EVENT LISTENER CLEANUP
```javascript
// When attaching mousemove/mouseup to document during drag:
// ALWAYS remove them in the mouseup handler.
document.addEventListener('mousemove', onMove);
document.addEventListener('mouseup', function onUp() {
  document.removeEventListener('mousemove', onMove);
  document.removeEventListener('mouseup', onUp);
  saveHistorySnapshot();
});
```

### RAF PATTERN FOR DRAG
```javascript
// Use this pattern for all drag/resize updates:
let rafId = null;
function onMouseMove(e) {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    applyLayerTransform(id);
  });
}
```

---

## 🟢 FEATURE FLAGS (المميزات اللي شغالة فعلاً)

استخدم هذه القائمة للتحقق قبل ما تضيف feature جديدة — ممكن تكون موجودة فعلاً:

```
✅ Multi-select (Shift+click in layer list)
✅ Copy/Paste layers (with +20 offset)
✅ Crop mode (enter/exit/cancel)
✅ Group/Ungroup/Frame-Selection
✅ Drag layers on canvas
✅ Resize (8 handles)
✅ Text inline edit (contenteditable overlay)
✅ Video layers (with <video> element)
✅ Background removal (@imgly/background-removal)
✅ Shadow scenes (SVG/canvas generated)
✅ VFX overlays (CSS/SVG)
✅ Export PNG (html-to-image)
✅ Export Video (MediaRecorder)
✅ Undo/Redo (50 steps)
✅ Draft save/load (server API)
✅ Font loading (Google Fonts)
✅ Context menu (14 items)
✅ Keyboard shortcuts (20+ shortcuts)
```

---

## 🔴 KNOWN BUGS — لا تحاول تصلحهم بطريقة workaround

```
BUG-01: Layer list drag & drop reorder — NOT IMPLEMENTED.
        الحل الصح: إضافة draggable="true" + dragover/drop events على .layer-item
        واستدعاء reorderLayers(fromId, toId) + saveHistorySnapshot().
        لا تحاول simulate الـ reorder بأزرار Up/Down فقط.

BUG-02: Effect params editor — لا يوجد UI لتغيير offsetX/Y/blur/color.
        الحل الصح: إضافة slider row لكل parameter داخل الـ effect row في renderLayerControls().
        لا تحاول hard-code قيم الـ effects.

BUG-03: Group move لا يحرك children.
        الحل الصح: في drag handler، لو layer.isGroup === true،
        ابحث عن كل layer حيث layer.parentId === group.id، وحرّكهم بنفس الـ dx/dy.

BUG-04: Context menu shortcut labels غلط.
        الحل: ] = "Bring Forward (+1)", Ctrl+] = "Bring to Front"
        عكسهم في الـ label بس مش في الـ handler.

BUG-05: fillVisible initial state.
        layer.fillVisible = layer.fillVisible === false بيرجع false عند أول تعديل على layer جديد.
        الحل الصح: التأكد أن _defaultLayer() بيحط fillVisible:true بشكل صريح.
```

---

## 📐 LAYOUT CONSTRAINTS (لا تغير هذه الأبعاد)

```css
/* Left sidebar — FIXED, never dynamic */
.sidebar-left  { width: 240px; }

/* Right sidebar — FIXED */
.sidebar-right { width: 260px; }

/* Bottom toolbar — centered FAB, NEVER fullwidth */
.bottom-toolbar { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); }

/* Export button — bottom-right corner */
.fab-export { position: absolute; bottom: 18px; right: 18px; }

/* Canvas — positioned absolute inside #viewport */
#canvas { position: absolute; top: 0; left: 0; transform-origin: top left; }
```

---

## 🎨 DESIGN TOKENS (CSS Variables — لا تستخدم raw colors)

```css
/* Surfaces */
--surface-1: #1d1d1f;   /* deepest bg */
--surface-2: #242426;   /* panels */
--surface-3: #2c2c2e;   /* inputs, cards */
--surface-4: #3a3a3c;   /* hover states */

/* Text */
--ink-1: rgba(255,255,255,0.92);  /* primary text */
--ink-2: rgba(255,255,255,0.55);  /* secondary */
--ink-3: rgba(255,255,255,0.30);  /* placeholder */

/* Brand */
--accent-on-dark: #2997ff;   /* Action Blue — buttons, active states, handles */
--accent: #0071e3;            /* Darker blue — pressed states */

/* Lines */
--line: rgba(255,255,255,0.08);
--line-strong: rgba(255,255,255,0.16);

/* Radius */
--r-sm: 6px;
--r-md: 10px;
--r-lg: 16px;
--r-xl: 20px;

/* Transitions */
--t-fast: 0.12s;
--ease-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);

/* Shadows */
--shadow-sm: 0 2px 8px rgba(0,0,0,0.4);
--shadow-product: 0 24px 64px rgba(0,0,0,0.6);
```

---

## 📋 PROMPT TEMPLATE (استخدم هذا عند كتابة برومبت للـ AI)

```
أنا أعمل على Mockup Studio — single-file HTML app (mockup_studio.html).
اقرأ AI_CONSTRAINTS.md + FUNCTIONAL_TREE.md قبل أي تعديل.

المهمة: [وصف المهمة]

القيود:
- لا تغير أي feature موجودة وشغالة
- استخدم CSS variables من Design Tokens فقط
- أي property جديدة للـ layer تضيفها في _defaultLayer()
- saveHistorySnapshot() على mouseup/blur/change — ليس أثناء drag
- لو بتعدل renderLayerControls() اتأكد إن الـ panel بيظهر صح في الـ 3 حالات:
  (1) no selection (2) crop mode (3) layer selected

الملفات المرجعية:
- PROJECT_AUDIT.md ← حالة كل feature
- FUNCTIONAL_TREE.md ← سلوك كل interaction
- AI_CONSTRAINTS.md ← هذا الملف
```
