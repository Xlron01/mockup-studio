# UX_REWRITE.md — Studio Canvas
> ⚠️ هذا الملف إلزامي وصارم. أي AI يعمل على هذا المشروع يقرأه أولاً بالكامل قبل لمس سطر واحد.
> هذا ليس مشروع mockup بسيط — هذا منتج تصميم احترافي يستهدف مستوى Figma.
> كل قرار هنا مبني على هذا المعيار. لا تخفض السقف.

---

## 🎯 PRODUCT IDENTITY — من نحن فعلاً

**Studio Canvas** ليست أداة mockup. هي **بيئة إنتاج visual content احترافية** تعمل في المتصفح.

الهدف: أي مستخدم — مصمم أو غير مصمم — يفتح الأداة ويطلع منها **output بصري يبان كأنه خرج من Figma أو Photoshop**، في وقت أقل بكتير.

المعيار الوحيد للحكم على أي feature أو UI decision:
> "هل هذا يجعل الـ output النهائي يبان أكثر احترافية؟ وهل الطريق للوصول إليه طبيعية وغير مُجهِدة؟"

لو الإجابة لا على أي منهما — لا تفعله.

---

## 🏗️ LAYOUT ARCHITECTURE — البنية الجديدة الكاملة

### القاعدة الأولى والأهم: الـ Canvas ملك المستخدم

الـ canvas فراغ حر تماماً. لا يوجد "background layer" إلزامي، لا يوجد frame افتراضي، لا يوجد أي قيد على ما يضعه المستخدم أو أين يضعه.

### الهيكل الجديد:

```
┌─────────────────────────────────────────────────────────────────┐
│  TITLE BAR (32px)                                               │
│  [logo]  [file name — double click to rename]  [Share] [Export] │
└─────────────────────────────────────────────────────────────────┘
┌──────────────┬──────────────────────────────┬───────────────────┐
│  LEFT PANEL  │        CANVAS AREA           │   RIGHT PANEL     │
│   (240px)    │     (fluid — takes rest)     │    (260px)        │
│              │                              │                   │
│  LAYERS only │   [viewport / infinite-ish]  │  PROPERTIES only  │
│              │                              │                   │
│  ─ no add    │   canvas floats centered     │  of selected      │
│    button    │   on dark checkerboard bg    │  element          │
│  ─ no canvas │                              │                   │
│    controls  │                              │  ─ no canvas      │
│  ─ no drafts │                              │    settings here  │
│    mixed in  │                              │                   │
└──────────────┴──────────────────────────────┴───────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│  PRIMARY TOOLBAR (48px) — centered, floating above canvas edge  │
│  [V] [F] [R] [T] [P] [/]  ──  [Zoom−] [%] [Zoom+] [Fit]       │
└─────────────────────────────────────────────────────────────────┘
```

**المقاسات ثابتة ولا تتغير أبداً:**
- Left Panel: `240px` — LAYERS فقط
- Right Panel: `260px` — PROPERTIES فقط
- Title Bar: `32px`
- Primary Toolbar: `48px` — floating، centered فوق الـ canvas

---

## 📐 LEFT PANEL — LAYERS ONLY

### ما يوجد في الـ Left Panel:
```
┌────────────────────────────────┐
│  LAYERS          [search icon] │  ← header
├────────────────────────────────┤
│  ▼ 📦 Group 1                  │  ← group (collapsible)
│     🖼 Hero Image              │
│     T  Headline Text           │
│  ─────────────────────────     │
│  🖼 Background                 │
└────────────────────────────────┘
```

### ما لا يوجد في الـ Left Panel أبداً:
- ❌ "Add Layer" button
- ❌ "Upload" button
- ❌ Drafts tree
- ❌ Canvas size controls
- ❌ Background controls
- ❌ Pages section (تتحول لـ tab منفصل في Title Bar لاحقاً)

### Layer Item — المكونات الدقيقة:

```
[▶/▼] [thumb 20×20] [icon] [name ——————————] [👁] [🔒]
  ↑       ↑           ↑         ↑                ↑    ↑
expand  preview    type      editable          visible lock
(groups  (16×16   emoji     inline on          toggle toggle
 only)   canvas   (T/🖼/▶/  double-click
         preview) ⬜/📦)
```

**Layer Item Interactions:**
- `click` → select
- `Shift+click` → add to selection
- `double-click` on name → inline rename (input replaces name span)
- `right-click` → context menu (14 items — بدون تغيير)
- `drag` → reorder (مع drop indicator line)
- `▶/▼ icon` → expand/collapse group (groups only)
- `👁 icon` → toggle visibility
- `🔒 icon` → toggle lock

**Layer depth indentation:**
- Root level: `padding-left: 8px`
- Each nested level adds: `16px`
- Maximum visual depth: 4 levels

---

## 🎨 CANVAS AREA — الفراغ الحر

### Canvas Background (الـ workspace، مش الـ canvas نفسه):
```css
background: #111111;  /* dark neutral — يخلي الـ canvas يبرز */
/* checkerboard pattern خفيف جداً للشفافية */
background-image: repeating-conic-gradient(#1a1a1a 0% 25%, #111111 0% 50%);
background-size: 20px 20px;
```

### Canvas نفسه:
- يطفو في المنتصف
- له shadow خفيف يفصله عن الـ workspace
- أبعاده بتُحدد من الـ Title Bar أو الـ Canvas Settings (في modal منفصل)
- **لا توجد أبعاد ثابتة إلزامية** — المستخدم يختار

### Canvas Empty State:
```
[أيقونة بسيطة]
Start creating
Press F to insert a frame, T for text, R for shapes
or drag any image here
```
- لا buttons في الـ empty state — فقط hints للـ keyboard shortcuts
- الـ hint يختفي فور إضافة أي عنصر

### Canvas Interaction Rules:
- `click` on empty area → deselect all
- `double-click` on text layer → enter text edit mode (inline، بدون زرار في الـ sidebar)
- `drag file` onto canvas → creates layer automatically بحجم الصورة/الفيديو
- `scroll wheel` → zoom (Ctrl+scroll = finer zoom)
- `Space+drag` → pan (hand tool مؤقت)
- `middle mouse button + drag` → pan

---

## 🛠️ PRIMARY TOOLBAR — الأدوات

### الشكل:
```
┌──────────────────────────────────────────────────────┐
│  [V] [F] [R] [T] [P] [/]  │  [−] [42%] [+] [⊡]     │
│   ↑   ↑   ↑   ↑   ↑   ↑         ↑          ↑        │
│  Sel Frm Shp Txt Pen Line       Zoom       Fit       │
└──────────────────────────────────────────────────────┘
```

### الأدوات:
| Tool | Key | الوظيفة | Cursor |
|------|-----|---------|--------|
| Select (V) | V | تحديد وتحريك | arrow |
| Frame (F) | F | رسم frame بأبعاد حرة بالدراغ | crosshair |
| Shape (R) | R | رسم shape (يفتح shape picker) | crosshair |
| Text (T) | T | رسم text box بالدراغ | crosshair-text |
| Pen (P) | P | 🚫 placeholder — future vector tool | — |
| Line (/) | / | رسم line بالدراغ | crosshair |

### Tool Behavior القواعد الصارمة:

**كل tool بيطلب من المستخدم يرسم على الـ canvas — مش يضغط زرار:**

```
User activates Frame tool (F)
→ cursor = crosshair
→ mousedown on canvas → start drawing rectangle
→ mousemove → live preview of frame bounds (dashed outline)
→ mouseup → frame created at drawn dimensions
→ immediately opens frame picker popup (browser/phone/laptop/tablet/none)
→ tool auto-reverts to Select (V)
```

```
User activates Text tool (T)
→ cursor = crosshair-text
→ mousedown on canvas → start drawing text box
→ mouseup → text layer created at drawn dimensions
→ immediately enters inline text edit mode
→ tool auto-reverts to Select (V)
```

```
User activates Shape tool (R)
→ shape picker popup appears (rectangle/circle/triangle/line)
→ user picks shape type
→ cursor = crosshair
→ mousedown → drag → mouseup → shape created at drawn dimensions
→ tool auto-reverts to Select (V)
```

**⚠️ NEVER: أي tool يضيف element تلقائياً بدون رسم المستخدم على الـ canvas أولاً.**
**⚠️ NEVER: زرار "Add Layer" في أي مكان في الواجهة.**

---

## ⚙️ RIGHT PANEL — PROPERTIES

### المبدأ الأساسي:
الـ Right Panel بيتغير بالكامل حسب ما هو selected. هو مسؤول عن خاصية واحدة بس: **"إيه اللي تقدر تعمله للعنصر ده دلوقتي؟"**

### الحالات الثلاث:

**حالة ١: لا يوجد selection**
```
┌────────────────────────┐
│  Canvas               │
├────────────────────────┤
│  W [1600] H [1200]    │
│  [────── Presets ──]  │  ← dropdown: Mobile/Desktop/YouTube/etc.
├────────────────────────┤
│  Background           │
│  [Color] [Gradient]   │
│  [Image] [Video]      │
├────────────────────────┤
│  Canvas FX            │
│  VFX: [none ▾]        │
│  Scene: [none ▾]      │
└────────────────────────┘
```

**حالة ٢: Layer selected (Image/Frame)**
```
┌────────────────────────┐
│  [Layer name — edit]  │
├────────────────────────┤
│  TRANSFORM            │
│  X[___] Y[___]        │
│  W[___] H[___] [🔗]   │  ← lock aspect ratio
│  ↻[__°]  ⊞[__%]      │  ← rotate, scale
├────────────────────────┤
│  APPEARANCE           │
│  Opacity [────] 100%  │
│  Radius  [────]  0px  │
│  ┌TL┐┌TR┐             │
│  └BL┘└BR┘  per-corner │
│  Shadow [●○○○○]       │
│  Style  [cards grid]  │
├────────────────────────┤
│  FILL & STROKE        │
│  Fill [■] [#RRGGBB]   │
│  Stroke [■] [1px]     │
├────────────────────────┤
│  CONTENT              │  ← للـ image/video layers فقط
│  [image picker grid]  │
│  [Upload] [URL]       │
│  [✂ Crop] [✨ Remove BG]│
├────────────────────────┤
│  FRAME                │  ← للـ frame layers فقط
│  [Browser][Phone]     │
│  [Laptop][Tablet][—]  │
├────────────────────────┤
│  EFFECTS              │
│  [+ Add Effect]       │
│  ○ Drop Shadow        │
│    X[4] Y[4] B[12]    │
│    [■ color]          │
└────────────────────────┘
```

**حالة ٣: Text Layer selected**
```
┌────────────────────────┐
│  TRANSFORM            │
│  (نفس الفوق)          │
├────────────────────────┤
│  TYPOGRAPHY           │
│  Font [Inter      ▾]  │
│  Weight [Regular  ▾]  │
│  Size [16]  LH [1.5]  │
│  LS [0]               │
│  [L][C][R][J]  align  │
│  [⬆][⊞][⬇]  v-align  │
├────────────────────────┤
│  TEXT COLOR           │
│  Fill [■] [#FFFFFF]   │
│  Opacity [────] 100%  │
├────────────────────────┤
│  APPEARANCE           │
│  (نفس الفوق)          │
├────────────────────────┤
│  EFFECTS              │
│  (نفس الفوق)          │
└────────────────────────┘
```

### حالة Crop Mode (تطغى على كل حاجة):
```
┌────────────────────────┐
│  ✂ Crop Mode          │
├────────────────────────┤
│  Top    [────] 0%     │
│  Right  [────] 0%     │
│  Bottom [────] 0%     │
│  Left   [────] 0%     │
├────────────────────────┤
│  [Cancel]   [✓ Done]  │
└────────────────────────┘
```

---

## 🗂️ CANVAS SETTINGS MODAL (جديد — يحل محل الـ canvas controls في الـ sidebar)

عند النقر على أبعاد الـ canvas في الـ title bar أو بـ `Ctrl+Shift+P`:

```
┌─────────────────────────────────────────┐
│  Canvas Settings                    [✕] │
├─────────────────────────────────────────┤
│  Preset:  [Custom           ▾]          │
│                                         │
│  Width  [1600]  Height [1200]           │
│                                         │
│  Common presets:                        │
│  [1920×1080] [1280×720] [1200×628]      │
│  [1080×1080] [1080×1920] [828×1792]     │
│  [2560×1440] [3840×2160]                │
│                                         │
│  Units: [px ▾]                          │
│                                         │
│  [Cancel]              [Apply]          │
└─────────────────────────────────────────┘
```

**⚠️ NEVER: canvas size controls مدمجة في الـ sidebar مباشرة — دايماً في modal منفصل.**

---

## 📁 DRAFTS — نقلة كاملة

الـ Drafts Panel ينتقل من الـ left sidebar إلى:
**Title Bar → File Menu (dropdown)**

```
[Studio Canvas ▾]
├── New Canvas
├── ─────────────
├── Save (Ctrl+S)
├── Save as Draft
├── ─────────────
├── My Drafts...   → يفتح modal
└── Export...      → يفتح export options
```

**My Drafts Modal:**
```
┌───────────────────────────────────────────────────────┐
│  My Drafts                              [+ New] [✕]   │
├───────────────────────────────────────────────────────┤
│  [Search drafts...]                                   │
├───────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ [thumb]  │  │ [thumb]  │  │ [thumb]  │            │
│  │ Name     │  │ Name     │  │ Name     │            │
│  │ 2d ago   │  │ 5d ago   │  │ 1w ago   │            │
│  └──────────┘  └──────────┘  └──────────┘            │
└───────────────────────────────────────────────────────┘
```

**⚠️ NEVER: Drafts tree مدموج في الـ left panel مع الـ layers.**

---

## ⌨️ KEYBOARD SHORTCUTS — الكاملة

### Tools
| Key | Tool |
|-----|------|
| V | Select / Move |
| F | Frame tool |
| R | Shape tool |
| T | Text tool |
| / | Line tool |
| Escape | Deselect / Cancel / Exit text edit |
| Space+drag | Pan (temporary hand tool) |

### Canvas Navigation
| Key | Action |
|-----|--------|
| Ctrl+Scroll | Zoom in/out |
| Ctrl+0 | Zoom 100% |
| Ctrl+Shift+H | Fit to window |
| Ctrl+Shift+P | Open Canvas Settings |

### Element Operations
| Key | Action |
|-----|--------|
| Delete / Backspace | Delete selected |
| Arrow keys | Nudge 1px |
| Shift+Arrows | Nudge 10px |
| Ctrl+D | Duplicate |
| Ctrl+C | Copy |
| Ctrl+V | Paste |
| Ctrl+G | Group |
| Ctrl+Shift+G | Ungroup |
| Ctrl+Alt+G | Frame selection |
| Ctrl+R | Rename (inline) |

### Z-Order
| Key | Action |
|-----|--------|
| ] | Bring Forward |
| [ | Send Backward |
| Ctrl+] | Bring to Front |
| Ctrl+[ | Send to Back |

### Layer Visibility & Lock
| Key | Action |
|-----|--------|
| Ctrl+Shift+L | Toggle Lock |
| Ctrl+Shift+H | Toggle Visibility |

### History
| Key | Action |
|-----|--------|
| Ctrl+Z | Undo |
| Ctrl+Shift+Z | Redo |
| Ctrl+Y | Redo |

### File
| Key | Action |
|-----|--------|
| Ctrl+S | Save draft |
| Ctrl+Shift+E | Export PNG |

---

## 🎯 INTERACTION QUALITY BAR — المعيار الذي لا نتنازل عنه

كل interaction في الأداة لازم تعدي الاختبارات دي:

### ١. Zero Friction Test
المستخدم يقدر يوصل لأي feature أساسية في **أقل من 3 clicks أو keystrokes**.

الأمثلة:
- إضافة text: `T` → draw → type (3 actions)
- تغيير لون: click layer → click color swatch → pick color (3 actions)
- Export: `Ctrl+Shift+E` → 1 action

لو أي workflow بيحتاج أكتر من 3 steps، يتراجع ويتعاد التصميم.

### ٢. 60fps Drag Test
أي drag operation (move، resize، crop) لازم تشتغل بـ 60fps بدون أي lag.

القاعدة: `mousemove` → `requestAnimationFrame` → `applyLayerTransform()`
لا `renderAll()` أثناء drag. أبداً.

### ٣. Predictability Test
أي action بيحدث في الأداة، المستخدم المفروض يتوقعه قبل ما يحصل.

مثال على الفشل: "Switch to Text" button — المستخدم مش متوقع إنه محتاج يعمل كده.
مثال على النجاح: double-click on text layer → enters edit mode (متوقع جداً).

### ٤. Professional Output Test
أي screenshot للأداة أثناء الشغل المفروض يبان كـ professional design tool، مش كـ side project.

المعايير:
- الـ spacing بين عناصر الـ UI consistent (8px grid)
- الألوان من الـ design tokens فقط — لا raw hex في الكود
- الـ text legible في كل الأحجام
- الـ hover states واضحة وسريعة (120ms max)

---

## 🔴 UX VIOLATIONS — ما يجب إزالته فوراً

دي violations موجودة في الكود الحالي وتتحل في أول refactor:

### VIOLATION-01: "Add Layer" Button في الـ Left Panel
**المشكلة:** بيكسر الـ mental model. الـ left panel للـ layers، مش لإضافة elements.
**الحل:** يُحذف. الإضافة فقط عبر الـ toolbar tools.

### VIOLATION-02: "Switch to Text / Switch to Layer" Button
**المشكلة:** المستخدم مش المفروض يفكر في نوع الـ layer — هو بيرسم، مش بيختار type.
**الحل:** يُحذف بالكامل. النوع بيتحدد من الـ tool المستخدم في الرسم.

### VIOLATION-03: Canvas Controls في الـ Left Panel
**المشكلة:** بيخلط canvas settings مع layer management.
**الحل:** Canvas Settings → modal منفصل (Ctrl+Shift+P).

### VIOLATION-04: Drafts Tree مدموج مع Layers
**المشكلة:** شاشة واحدة بتعمل شغلتين — layers management ودraft navigation.
**الحل:** Drafts → File Menu في Title Bar.

### VIOLATION-05: Upload Button في الـ Left Panel Header
**المشكلة:** Upload عملية تضيف layer — تبقى في الـ toolbar، مش في الـ panel header.
**الحل:** يُحذف. Upload متاح من خلال drag & drop على الـ canvas، أو من Image picker في الـ right panel لما يكون layer selected.

---

## 🔵 DESIGN TOKENS — لا تُخالَف

```css
/* Layout */
--panel-left: 240px;
--panel-right: 260px;
--titlebar-height: 32px;
--toolbar-height: 48px;
--panel-padding: 12px;
--row-height: 28px;
--input-height: 22px;
--section-gap: 16px;

/* 8px spacing grid */
--sp-1: 4px;
--sp-2: 8px;
--sp-3: 12px;
--sp-4: 16px;
--sp-5: 20px;
--sp-6: 24px;

/* Surfaces */
--surface-0: #111111;   /* workspace background */
--surface-1: #1d1d1f;   /* panels background */
--surface-2: #272729;   /* section headers */
--surface-3: #2a2a2c;   /* inputs, cards */
--surface-4: #3d3d3d;   /* hover states */

/* Text */
--ink-1: #f5f5f7;       /* primary */
--ink-2: #a1a1a6;       /* secondary */
--ink-3: #6e6e73;       /* placeholder / labels */
--ink-4: #424245;       /* disabled */

/* Brand */
--accent: #0066cc;
--accent-on-dark: #0C8CE9;
--accent-soft: rgba(0,102,204,0.08);
--accent-glow: rgba(0,102,204,0.20);

/* Semantic */
--danger: #ff453a;
--success: #30d158;
--warning: #ff9f0a;

/* Radius */
--radius-sm: 4px;
--radius-md: 6px;
--radius-lg: 10px;

/* Transitions */
--t-fast: 120ms ease-out;
--t-med: 200ms ease-out;
```

---

## 📋 IMPLEMENTATION ORDER — الترتيب الصحيح للتنفيذ

لا تبدأ بـ feature جديدة قبل إن الـ base UX يكون صح.

```
Phase 1 — Structure (الأساس)
  ├── إزالة VIOLATION-01: "Add Layer" button من الـ left panel
  ├── إزالة VIOLATION-02: "Switch to Text/Layer" button
  ├── إزالة VIOLATION-03: Canvas controls من الـ left panel
  ├── إزالة VIOLATION-04: Drafts من الـ left panel → File Menu
  └── إزالة VIOLATION-05: Upload button من الـ panel header

Phase 2 — Canvas Drawing Tools
  ├── Frame tool: draw to create (بدل click to create)
  ├── Text tool: draw text box (بدل click to create)
  ├── Shape tool: draw shape (نفس الـ current behavior — OK)
  └── Space+drag to pan

Phase 3 — Right Panel Reorganization
  ├── Transform section (تنظيف — aspect ratio lock)
  ├── Appearance section (تنظيف)
  ├── Content section (image/video — separate from Frame)
  ├── Frame section (browser/phone/etc.)
  └── Effects section (مع params editor — موجود من قبل)

Phase 4 — Canvas Settings Modal
  └── Ctrl+Shift+P → modal بـ presets و custom dims

Phase 5 — Title Bar
  ├── File name (editable)
  ├── File menu (Drafts موجودين هنا)
  ├── Canvas dimensions chip (يفتح Phase 4 modal)
  └── Export button (يحل محل الـ FAB)
```

---

## 🚫 FINAL RULES — لا استثناءات

```
1. الـ Left Panel = LAYERS فقط. لا يوجد أي حاجة تانية.

2. الـ Right Panel = PROPERTIES فقط. لا يوجد canvas settings هنا.

3. الـ Toolbar = الطريقة الوحيدة لإضافة elements جديدة.

4. كل tool يتطلب الرسم على الـ canvas — لا "click to place at center".

5. double-click على text layer = enters edit mode مباشرة. 
   لا زرار "Edit Text" في الـ sidebar.

6. drag & drop ملف على الـ canvas = يضيف layer مباشرة.
   لا dialog، لا confirmation.

7. Escape = يطلع من أي mode (text edit / crop / tool active) إلى Select.

8. كل state mutation = saveHistorySnapshot() مرة واحدة بس على mouseup/blur.

9. لا renderAll() أثناء drag. دايماً applyLayerTransform() + RAF.

10. لا inline styles في الـ HTML. كل شيء عبر CSS variables وclasses.
```
