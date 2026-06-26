# LAYER_CONTROLS.md — دليل التحكم بالـ Layers والـ Canvas

---

## Architecture Overview

### State Schema (v2)
- `state.schema_version` — `2` (يتم الترقية تلقائياً من v1)
- `state.frames[]` — Array of frames (artboards)، كل frame ليها bgGradient/bgLayer/bgNoise/bgBlur/shadowScene/vfx
- `state.layers[]` — كل الـ layers، بتتسافلتر بـ `frameId` لتحديد_FRAME بتاعها
- `state.viewport` — `{ panX, panY, zoom }` للتنقل في الـ infinite canvas
- `state.selectedId` — primary selection (بتتسنك مع `selectedIds[0]`)
- `state.selectedIds` — multi-selection array
- `state.selectedFrameId` — الـ frame النشط حالياً

### Helper Functions
| الدالة | الوظيفة |
|--------|---------|
| `selectLayer(id, isMulti, isRange)` | بتحدد layer واحد، أو بتضيف للتحديد المتعدد (`isMulti`)، أو بحديد نطاق (`isRange`) |
| `addSelectLayer(id)` | بتضيف layer للتحديد المتعدد |
| `clearSelection()` | بتمسح كل التحديد |
| `getSelectedIds()` | بيرجع array بكل الـ IDs المحددة (بيدمج `selectedId` + `selectedIds`) |
| `getTransformTargets(ids)` | بيحول أي تحديد (حتى لو فيه Groups) لقائمة الـ leaf layers الحقيقية |
| `getLayerBounds(layer)` | بيحسب AABB مدور لـ layer واحد (بيتعامل مع Groups بالـ recursion) |
| `getSelectionBounds(ids)` | بيحسب AABB مدور لكل الـ IDs المحددة |
| `getLayerCapabilities(layer)` | SSOT للتحكم المتاح لكل نوع layer |
| `currentFrame()` | بيرجع الـ frame النشط أو fallback آمن لو مفيش frames |

---

## أنواع الـ Layers

### 1. Image/Frame Layer
**الإنشاء:** أداة Frame (F) أو سحب ملف على الـ canvas
**التمييز:** `textLayer: false` و `shapeType: null`
**الاستخدام:** عرض صور وفيديو داخل frame (browser/phone/laptop/tablet/none)

### 2. Text Layer
**الإنشاء:** أداة Text (T)
**التمييز:** `textLayer: true`
**الاستخدام:** نصوص مع تحكم كامل في الخط والحجم واللون والمحاذاة
**التعديل:** Double-click على الـ layer يدخل وضع الكتابة المباشر (WYSIWYG)

### 3. Shape Layer
**الإنشاء:** أداة Shape (R)
**التمييز:** `shapeType` = rectangle / circle / line / triangle
**الاستخدام:** أشكال هندسية بألوان مخصصة

### 4. Group Layer
**الإنشاء:** Ctrl+G مع تحديد عدة layers
**التمييز:** `isGroup: true`
**الاستخدام:** تنظيم الـ layers في مجموعات (container منطقي فقط)
**الخزーン:** مفيش geometry مخزّن — الـ bounds بتحسب live من الأطفال عبر `getLayerBounds(group)` → `getSelectionBounds(children)`
**التحكم:** panel بسيط (اسم + Ungroup + عدد الأطفال) — مفيش Transform/Appearance/Effects

### 5. Background Layer (خاص)
**التحديد:** `state.selectedId === 'BG'`
**الخزーン:** `state.bgLayer` (مش في `state.layers`)
**الاستخدام:** صورة خلفية مثبتة عند (0,0) بحجم الـ canvas كله

---

## التحكم في كل Layer Type

### Property Applicability Matrix (per shapeType)

| الخاصية | Image | Text | rectangle | circle | triangle | line | Group | BG |
|---------|:-----------:|:----:|:---------:|:------:|:--------:|:----:|:-----:|:--:|
| **TRANSFORM** |||||||||
| X / Y position | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Width / Height | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Lock aspect ratio | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Rotate (-180 to 180) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Scale (10% to 300%) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **APPEARANCE** |||||||||
| Opacity (0-100%) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Corner radius (master) | ✅ | ✅ | ✅ | ❌ | ✅ (vertex) | ❌ | ❌ | ❌ |
| Per-corner radius (TL/TR/BL/BR) | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Drop shadow (sm/md/lg/xl) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Style preset (glass/outlined...) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **FILL & STROKE** |||||||||
| Fill color | ❌ | ✅ (bg box) | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Stroke width (0-40px) | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Stroke color | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **CONTENT** |||||||||
| Image picker / Upload / URL | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Device Skin (browser/phone...) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **TYPOGRAPHY** |||||||||
| Font family / weight / size | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Line height / Letter spacing | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Text align (L/C/R/J) | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Text color | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **EFFECTS** |||||||||
| Drop shadow / Inner shadow | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Blur (0-40px) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **INTERACTIONS** |||||||||
| Drag on canvas | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Resize handles | 8-point | 8-point | 8-point | 8-point | 8-point | **2 endpoints** | ❌ | ❌ |
| Crop mode | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Inline text editing | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

> **ملاحظات:**
> - **Circle:** مفيهوش corner radius (الدائرة مالهاش زوايا)
> - **Triangle:** corner radius واحد (vertex) بيتطبق على الرؤوس الثلاثة
> - **Line:** مفيهوش fill — بس stroke (width + color) + 2 endpoint handles
> - **Crop mode:** خاص بـ Image layer بس — باقي الأنواع مش بتتقص
> - **Text Fill:** ده خلفية صندوق النص (background box)، مش لون الحروف
> - **Text Stroke:** مُحذف — نادر الاستخدام ومُكلّف بصريًا
> - **Group:** مفيهوش transform/opacity/effects — بس container منطقي. الـ bounds بتحسب live من الأطفال

---

## Right Panel Controls — التفاصيل

### حالة ①: لا يوجد Frame (Empty State)

```
┌────────────────────────┐
│  No frames yet         │
│  Press [F] to draw     │
│  a frame, or drop      │
│  an image on canvas    │
└────────────────────────┘
```

### حالة ②: Group محدد (Group Properties)

```
┌────────────────────────┐
│  [Group name]          │  ← editable inline rename
├────────────────────────┤
│  🔒                    │  ← Lock/Unlock
├────────────────────────┤
│  [Ungroup (N layers)]  │  ← فك تجميع + عدد الأطفال
└────────────────────────┘
```

> **ملاحظة:** Group panel بسيط — مفيش Transform/Appearance/Effects. الـ bounds بتحسب live من الأطفال.

### حالة ③: لا يوجد Layer محدد (Canvas Properties)

```
┌────────────────────────┐
│  CANVAS                │
│  W [1600]  H [1200]   │  ← أبعاد الـ frame الحالي
│  Preset [Custom ▾]     │  ← Desktop/HD/Social/Square/Story/iPhone/QHD/4K
├────────────────────────┤
│  BACKGROUND            │
│  [-gradient grid]      │  ← 12 تدرج جاهز (Noir, Cyber, Sunset, Ocean...)
│  [image thumbnails]    │  ← صور مرفوعة من السيرفر
│  [Upload]              │  ← رفع صورة خلفية
├────────────────────────┤
│  CANVAS FX             │
│  Scene: [None ▾]       │  ← Soft Shadow / Abstract Shapes
│  VFX: [None ▾]         │  ← Vignette / Film Grain / Chromatic / Tilt-Shift
└────────────────────────┘
```

### حالة ④: Layer محدد واحد (Layer Properties)

```
┌────────────────────────┐
│  [Layer name]          │  ← editable inline rename
├────────────────────────┤
│  ⊕ 🔲 ⬛ ◀ ⛶ 🔒 🗑️  │  ← Quick Actions
│  dup center front back crop lock delete │
├────────────────────────┤
│  TRANSFORM             │
│  X [___]  Y [___]      │
│  W [___]  H [___] [🔗] │  ← aspect ratio lock
│  ↻ [-180 to 180]       │  ← rotate slider
│  ⊞ [10% to 300%]      │  ← scale slider
├────────────────────────┤
│  APPEARANCE            │
│  Opacity [0-100%]      │
│  Radius  [0-400px]     │
│  ┌TL┐┌TR┐              │  ← per-corner radius
│  └BL┘└BR┘              │
│  Shadow [none/sm/md/lg/xl] │
│  Style  [cards grid]   │  ← default/glass_light/glass_dark/liquid_glass
├────────────────────────┤
│  FILL (shapes & text)  │
│  [■] color picker      │
├────────────────────────┤
│  STROKE                │
│  Width [0-40px]        │
│  [■] color picker      │
├────────────────────────┤
│  CONTENT (images)      │
│  [image grid picker]   │
│  [Upload] [URL input]  │
│  [✂ Crop] [✨ Remove BG]│
├────────────────────────┤
│  DEVICE SKIN            │
│  [Browser][Phone]      │
│  [Laptop][Tablet][None]│
├────────────────────────┤
│  EFFECTS               │
│  [+ Add Effect]        │
│  ○ Drop Shadow         │
│    X[4] Y[4] B[12]     │
│    [■ color]           │
│  ○ Inner Shadow        │
│  ○ Blur [0-40px]       │
└────────────────────────┘
```

### حالة ⑤: Text Layer محدد

```
┌────────────────────────┐
│  TRANSFORM             │  ← (نفس الفوق)
├────────────────────────┤
│  TYPOGRAPHY            │
│  Font [Inter ▾]        │  ← من مكتبة السيرفر
│  Weight [Regular ▾]    │  ← 300-900
│  Size [16]  LH [1.5]   │
│  LS [0]                │  ← letter spacing
│  [L][C][R][J]  align   │
├────────────────────────┤
│  TEXT COLOR            │
│  [■] [#FFFFFF]         │
├────────────────────────┤
│  APPEARANCE            │  ← (نفس الفوق)
│  EFFECTS               │  ← (نفس الفوق)
└────────────────────────┘
```

### حالة ⑥: Multi-Select (عدد layers > 1)

```
┌────────────────────────┐
│  MULTI-SELECT (N)      │  ← عدد الـ layers المحددة
├────────────────────────┤
│  X [___]  Y [___]      │  ← bounds بتاع كل الـ layers
│  W [___]  H [___]      │
├────────────────────────┤
│  [Group]  [Ungroup]    │  ← تجميع / فك تجميع
├────────────────────────┤
│  ALIGN                 │
│  [⫷][⫿][⫸]            │  ← left / center-h / right
│  [⫠][⫡][⫢]            │  ← top / center-v / bottom
├────────────────────────┤
│  DISTRIBUTE            │
│  [⫶] [⫷]              │  ← horizontal / vertical
├────────────────────────┤
│  [Delete All]          │  ← حذف كل الـ layers المحددة
└────────────────────────┘
```

### حالة ⑦: Crop Mode

```
┌────────────────────────┐
│  ✂ Crop Mode           │
├────────────────────────┤
│  Top    [0-95%]        │
│  Right  [0-95%]        │
│  Bottom [0-95%]        │
│  Left   [0-95%]        │
├────────────────────────┤
│  [Cancel]   [✓ Done]   │
└────────────────────────┘
```

---

## Canvas Logic — منطق الـ Canvas

### الـ State (v2)

```javascript
state = {
  schema_version: 2,
  viewport: { panX: 0, panY: 0, zoom: 0.4 },  // Infinite canvas viewport
  frames: [                                      // Artboards
    {
      id: 'frame_1', name: 'Frame 1',
      x: 0, y: 0, width: 1600, height: 1200,
      bgGradient: null, bgLayer: null,
      bgNoise: 0, bgBlur: 0,
      shadowScene: 'none', shadowScenePosition: 'underlay', shadowSceneStrength: 50,
      vfx: 'none', clipContent: true,
    }
  ],
  layers: [...],                    // All layers (filtered by frameId)
  selectedId: null,                 // Primary selection (synced with selectedIds[0])
  selectedIds: [],                  // Multi-selection array
  selectedFrameId: 'frame_1',      // Active frame
  activeTool: 'SELECT_MOVE',
  zoom: 0.4,                       // Kept for backward compat
  fitToWindow: true,
  cropMode: false, cropTargetId: null,
  exportScale: 1,
  history: { past: [], future: [] },
  clipboard: null,
}
```

### Empty Start State

- الـ `state.frames` بتبدأ فاضية `[]`
- `selectedFrameId` بيبدأ `null`
- `renderCanvas()` بيخفي الـ canvas ويعرض رسالة "No frames yet"
- أول frame بيتخلق بالـ DRAW_FRAME tool (F) وبتتسما "Frame 1" تلقائياً
- `_screenToWorkspace()` بيحول screen coords لـ workspace coords عشان drag-to-create يشتغل حتى لو الـ canvas مخفي

### Migration (v1 → v2)

- `upgradeStateToV2(old)` بيحوّل drafts القديمة (single canvas) لـ v2 (viewport + frames)
- بيتأكد `state.schema_version < 2` على load وبيعمل upgrade تلقائياً
- بيحوّل `canvas.width/height` لـ `frames[0].width/height`
- بيحوّل كل الـ layers وتضيف `frameId: 'frame_1'`

### Group Geometry Cleanup

- `cleanupStaleGroupBounds(state)` بيحذف `x/y/width/height/rotate/scale` من أي Group في الـ drafts القديمة
- بيتنفذ unconditionally على load (idempotent)
- بعد التنظيف، الـ bounds بتحسب live من الأطفال عبر `getLayerBounds(group)`

### Capability System

`getLayerCapabilities(layer)` هو SSOT للتحكم المتاح لكل نوع layer:

```javascript
getLayerCapabilities(layer) → {
  fill: bool,              // rectangle/circle/triangle (NOT line)
  fillOpacity: bool,       // rectangle/circle/triangle
  strokeWidth: bool,       // all shapes
  strokeColor: bool,       // all shapes
  cornerRadius: bool,      // rectangle only
  perCornerRadius: bool,   // rectangle only
  vertexRadius: bool,      // triangle only
  resizeHandleStyle: '8-point' | 'endpoints',  // endpoints = line
  cropMode: bool,          // image only
  shadow: bool,            // all except group
  opacity: bool,           // all except group
  effects: bool,           // all except group
  textEdit: bool,          // text only
  textFill: bool,          // text only
  textStroke: false,       // always false (removed)
  textFont: bool,          // text only
  deviceSkin: bool,        // image only (not shapes)
}
```

> **ملاحظة للـ Groups:** `getLayerBounds(group)` بيحسب الـ bounds live من الأطفال. مفيش x/y/width/height مخزّنة على الـ Group.

### Infinite Canvas Rendering

`renderCanvas()` بيحتسب workspace بناءً على كل الـ frames:

1. بيحسب bounding box لكل الـ frames مع padding (200px)
2. بيحدد `wsW × wsH` (workspace width/height)
3. بيحسب `wsOffsetX/Y` عشان كل frame يظهر في مكانه الصح
4. بيعرض كل frame كـ `div.frame-container` positioned absolutely
5. كل frame فيه: bgGradient + bgLayer + bgNoise + bgBlur + shadowScene + vfx + layers
6. الـ layers بتتسافلتر بـ `frameId` — كل frame بس بيعرض الـ layers بتاعته

### Snapping During Drag

الـ snap بيتحقق أثناء سحب الـ layer:

- **SNAP_THRESHOLD:** 6px
- **بيتشيك:** edges و centers بتاع كل الـ layers التانية
- **Canvas center snap:** بيتشيك center بتاع الـ frame الحالي
- **مفيش visual guide lines:** الـ snap بيطبّق صامت من غير خطوط إرشادية مرئية

### Alignment & Distribution

#### Align (`alignSelectedLayers(alignment)`)
| الاتجاه | الوظيفة |
|---------|---------|
| `left` | بيحط كل الـ layers على شمال الـ bounds |
| `center-h` | بيحط كل الـ layers في النص أفقياً |
| `right` | بيحط كل الـ layers على يمين الـ bounds |
| `top` | بيحط كل الـ layers فوق الـ bounds |
| `center-v` | بيحط كل الـ layers في النص عمودياً |
| `bottom` | بيحط كل الـ layers تحت الـ bounds |

> **ملاحظة:** بيحتاج `ids.length >= 2`

#### Distribute (`distributeSelectedLayers(direction)`)
| الاتجاه | الوظيفة |
|---------|---------|
| `h` | بيوزّع الـ layers بالتساوي أفقياً |
| `v` | بيوزّع الـ layers بالتساوي عمودياً |

> **ملاحظة:** بيحتاج `ids.length >= 3`

### Grouping

#### `groupSelectedLayers()`
1. بيجمع كل الـ IDs المحددة (ماعدا BG)
2. بي创造 group ID جديد
3. بيأكد `parentId` على كل child
4. بي创造 Group layer جديد مع `isGroup: true` — **مفيش x/y/width/height** (الـ bounds بتحسب live)

#### `ungroupSelectedLayers()`
1. بيclear `parentId` من كل الـ children
2. بيحذف الـ Group layer
3. بيحدد الـ children اللي اتفرجت (مش بيتمسح التحديد)

#### `getLayerBounds(group)`
1. بيجمع IDs الـ children من `state.layers` (بالـ `parentId`)
2. بينادي `getSelectionBounds(childIds)` عشان يحسب الـ bounds live
3. لو الـ Group فاضي، بيرجع `null`

### Export

| الفعل | النتيجة |
|-------|---------|
| **Export Current Frame** | بيexport الـ frame الحالي كـ PNG عبر `snapshotCanvasElement()` |
| **Export All Frames** | بيiterate كل الـ frames، بيحول `selectedFrameId` لكل واحد، وبيexport كل واحد PNG منفصل |
| **WebM Video** | بيصور 100 frame @ 20fps في 5 ثانية WebM clip |

---

## Keyboard Shortcuts

### Tools

| المفتاح | الفعل |
|---------|-------|
| `V` | أداة Select/Move |
| `F` | أداة Frame (لرسم frame جديد) |
| `R` | أداة Shape |
| `T` | أداة Text |

### Selection & Transform

| المفتاح | الفعل |
|---------|-------|
| `Escape` | رجوع لـ Select / إلغاء تحديد / الخروج من Crop |
| `Delete` / `Backspace` | حذف الـ layer المحدد |
| `Arrow keys` | تحريك 1px |
| `Shift + Arrows` | تحريك 10px |
| `Ctrl+D` | تكرار الـ layer |
| `Shift+Resize` | قفل aspect ratio |
| `Alt+Resize` | resize من النص (center) |
| `Alt+Drag` | تكرار على السحب (+20px offset) |

### Edit

| المفتاح | الفعل |
|---------|-------|
| `Ctrl+C` | نسخ الـ layer المحدد |
| `Ctrl+V` | لصق |
| `Ctrl+Z` | تراجع (Undo) |
| `Ctrl+Shift+Z` / `Ctrl+Y` | إعادة (Redo) |

### Layers & Organization

| المفتاح | الفعل |
|---------|-------|
| `Ctrl+G` | تجميع الـ layers المحددة |
| `Ctrl+Shift+G` | فك التجميع |

### Navigation

| المفتاح | الفعل |
|---------|-------|
| `Space+Drag` | تمرير الـ viewport (hand tool مؤقت) |
| `Ctrl+Scroll` | تكبير/تصغير |
| `Ctrl+Shift+P` | إعدادات الـ Canvas |

---

## On-Canvas Interactions

| الفعل | النتيجة |
|-------|---------|
| **Drag layer** | تحريك الـ layer (باستخدام `applyLayerTransform()` — مفيش `renderAll()` أثناء الـ drag) |
| **Alt+Drag** | تكرار الـ layer (+20px offset) ثم سحب النسخة |
| **Resize** | 8 handles حول الـ layer (minimum: 40×30px) |
| **Shift+Resize** | قفل aspect ratio أثناء الـ resize |
| **Alt+Resize** | resize من النص (center) |
| **Crop** | 4 handles برتقالية — بتقص الصورة وتحفظها |
| **Double-click text** | وضع الكتابة المباشر (textarea inline) |
| **Space+drag** | تمرير الـ viewport (hand tool مؤقت) |
| **File drop** | إضافة صورة كـ layer جديد |
| **Drag-to-create** | رسم frame/text/shape بالماوس |

---

## Layer List (Left Panel)

الـ layer list بتعرض الـ layers بشكل شجري (tree) مرتب حسب الـ frame:

```
▸ Frame 1                    ← frame header (click لتحديد الـ frame)
  ▾ Group A                  ← group (click لتحديد)
    image_layer              ← child layer
    text_layer               ← child layer
  rectangle_layer            ← layer في الـ frame
▸ Frame 2
  circle_layer
```

### كل Layer Item فيه:

| العنصر | الوظيفة |
|--------|---------|
| **Thumb** | صورة مصغرة أو لون الـ layer |
| **Name** | اسم الـ layer (editable inline بالـ double-click) |
| **Dimensions** | `W×H` بتاع الـ layer |
| **👁 button** | إظهار/إخفاء (`hidden` property) |
| **🔒 button** | قفل/فتح القفل (`locked` property) |
| **✕ button** | حذف الـ layer |

### Interaction مع الـ Layer List:

| الفعل | النتيجة |
|-------|---------|
| **Click** | تحديد الـ layer |
| **Ctrl+Click** | تحديد متعدد (بيضيف للـ selection) |
| **Shift+Click** | تحديد نطاق |
| **Double-click** | تغيير الاسم (inline rename) |
| **Right-click** | قائمة سياق (12 أمر) |
| **Drag & drop** | إعادة ترتيب (تغيير z-order) |

---

## Context Menu (Right-Click)

| الأمر | الاختصار | الفعل |
|-------|----------|-------|
| Group Selection | `Ctrl+G` | تجميع المحدد |
| Ungroup | `Ctrl+Shift+G` | فك تجميع |
| Frame Selection | `Ctrl+Alt+G` | إطار حول المحدد |
| Bring to Front | `Ctrl+]` | نقل للأمام |
| Bring Forward | `]` | نقل للأمام بخطوة |
| Send to Back | `Ctrl+[` | نقل للخلف |
| Send Backward | `[` | نقل للخلف بخطوة |
| Rename | `Ctrl+R` | تغيير الاسم |
| Duplicate | `Ctrl+D` | تكرار |
| Delete | `Delete` | حذف |
| Lock/Unlock | `Ctrl+Shift+L` | قفل/فتح |
| Hide/Show | `Ctrl+Shift+H` | إخفاء/إظهار |

---

## Pipeline الرسم

```
renderAll()                          ← الدالة الرئيسية (تستدعي كل حاجة)
  ├── renderCanvas()                 ← إعادة بناء كل DOM بتاع الـ canvas
  │     ├── حساب workspace bounds بناءً على كل الـ frames
  │     ├── #canvasOuter → أبعاد workspace × zoom
  │     ├── #canvas → transform: scale(zoom) + خلفية
  │     └── لكل frame:
  │           ├── div.frame-container (positioned absolutely)
  │           ├── BG layer (z=0, pointer-events: none)
  │           ├── Noise overlay (z=1) — لو bgNoise > 0
  │           ├── Scene overlay (z=1 أو 999) — لو shadowScene ≠ 'none'
  │           ├── VFX overlay (z=1000) — لو vfx ≠ 'none'
  │           └── كل layer في الـ frame → renderLayerEl()
  │
  ├── renderLayerList()              ← قائمة الـ layers في الـ left panel
  │     ├── frame headers (▸ arrow)
  │     ├── BG layer لكل frame
  │     └── renderFrameLayers() — recursive tree
  │
  ├── renderGradientGrid()           ← شبكة التدرجات (dirty flag — DOM once)
  ├── renderBgImagePicker()          ← صور الخلفية (dirty flag — DOM once)
  └── renderLayerControls()          ← الـ right panel properties
        ├── empty state (No frames)
        ├── multi-select panel
        ├── canvas properties (no selection)
        └── layer properties (single selection)
```

### Zoom

| الفعل | النتيجة |
|-------|---------|
| `Ctrl + Scroll` | تكبير/تصغير (0.9/1.1 per tick) |
| زر + | تكبير ×1.25 |
| زر − | تصغير ×1.25 |
| زر 100% | zoom = 1 |
| زر Fit | zoom = fitZoom() (ملاءمة الشاشة) |
| `Ctrl+0` | zoom = 100% |
| `Ctrl+Shift+H` | Fit to window |

**النطاق:** 5% إلى 400%
**الافتراضي:** 40% (أو auto-fit أول مرة)
**الأداء:** `updateZoomTransform()` بيعدّل CSS transform بس — مش بيعيد بناء DOM (مفيش flicker)

### الخلفية (Background System) — لكل Frame

#### Gradient
- 12 تدرج جاهز: Noir, Cyber, Sunset, Ocean, MeshA, MeshB, Wine, Forest, Bone, Coal, Cream, Dawn
- بيتطبق كـ CSS `background` على الـ frame div
- بي Clears صورة الخلفية لو موجودة

#### Image Background
- `frame.bgLayer` = `{ image, x, y, width, height, rotate, scale }`
- بيتطبق عند (0,0) بحجم الـ frame كله
- **pointer-events: none** — مش بيتفاعل مع الماوس
- بيدعم blur عبر `frame.bgBlur`

#### Noise Overlay
- SVG `feTurbulence` pattern
- `mix-blend-mode: overlay`
- opacity = `bgNoise / 100`

#### Shadow Scene
- `shadow`: ظلال ناعمة (top-right, bottom-left)
- `shapes`: أشكال هندسية ضبابية (circle, rect, ellipse)
- 위치: underlay (z=1) أو overlay (z=999)

#### VFX
- `vignette`: تعتيم الأطراف
- `grain`: طبقة حبيبات
- `chromatic`: انحراف لوني (red/cyan edge bleed)
- `tilt_shift`: تعتيم أعلى وأسفل
