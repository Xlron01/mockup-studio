# UI_WIREFRAME.md — Studio Canvas
> مرجع بصري دقيق مبني على تحليل Figma UI مباشرة.
> الـ AI يقرأ هذا الملف قبل لمس أي HTML أو CSS متعلق بالـ layout.
> كل قياس هنا مقصود ومبني على مصدر حقيقي — لا تغيره بدون سبب.

---

## 1. LEFT PANEL — التشريح الكامل

### الأبعاد:
```
Width:      240px (fixed, not resizable in our implementation)
Height:     100vh - titlebar height (32px)
Background: #1e1e1e
Border-right: 1px solid #2c2c2c
```

### الهيكل من أعلى لأسفل:

```
┌─────────────────────────────────────────┐  ← 0px
│                                         │
│  [⊞ logo ▾]              [□□ layout]   │  ← Title Bar (32px)
│                                         │    bg: #1e1e1e
│  Untitled        ▾                      │  ← File name (20px height)
│  Drafts  [Free]                         │  ← subtitle chips (16px)
│                                         │
├─────────────────────────────────────────┤  ← 68px
│  [File]  [Assets]              [🔍]    │  ← Tab Bar (36px)
│   ↑ active tab = underline accent       │    "File" tab selected by default
│   font: 11px medium                     │    bg: #1e1e1e
├─────────────────────────────────────────┤  ← 104px
│                                         │
│  Pages                           [+]   │  ← Section Header (32px)
│  ↑ font: 11px, color: #999             │    padding: 0 8px 0 16px
│                                         │
│  ┌─────────────────────────────────┐   │  ← Page Item (28px)
│  │  Page 1                         │   │    bg: #2c2c2c (selected)
│  └─────────────────────────────────┘   │    border-radius: 4px
│                                         │    padding: 0 8px 0 12px
│                                         │    font: 12px regular
├─────────────────────────────────────────┤  ← 164px
│                                         │
│  Layers                                 │  ← Section Header (32px)
│  ↑ font: 11px, color: #999             │    padding: 0 8px 0 16px
│                                         │
│  ┌─────────────────────────────────┐   │  ← Layer Item (28px)
│  │ [□] Rectangle 1                 │   │    bg: #3b4a6b (selected = blue tint)
│  └─────────────────────────────────┘   │    border-radius: 4px
│                                         │    padding: 0 8px 0 8px
│                                         │
│  (empty space below)                    │
│                                         │
└─────────────────────────────────────────┘
```

### Layer Item — التشريح الدقيق:

```
┌──────────────────────────────────────────┐  height: 28px
│ [▶] [□icon] [name text ──────────────]  │
│  ↑     ↑         ↑                       │
│  8px  16px    12px from icon             │
│                                           │
│  expand     type      layer name          │
│  arrow      icon      font: 12px regular  │
│  (only      (14×14)   color: #e0e0e0     │
│   groups)   color:    selected: #ffffff   │
│             #999      truncated w/ …      │
└──────────────────────────────────────────┘

Padding breakdown:
  left total:  8px (row padding) + 8px (icon) + 4px (gap) = 20px to text
  right:       8px

Nested layer (child):
  adds 16px padding-left per depth level
  max depth shown: 4 (beyond that, just indent without icon change)

States:
  default:    bg transparent,   text #a0a0a0
  hover:      bg #2a2a2a,       text #e0e0e0
  selected:   bg #2d3a5c,       text #ffffff,  left border: 2px solid #0C8CE9
  locked:     🔒 icon appears on right,        text #666
  hidden:     opacity: 0.4 on whole row
```

### Section Header — التشريح:

```
┌──────────────────────────────────────────┐  height: 32px
│  Section Name                    [icon] │
│  ↑                                   ↑  │
│  padding-left: 16px              right: 8px
│  font: 11px                             │
│  font-weight: 500                       │
│  color: #999999                         │
│  letter-spacing: 0.02em                 │
│  text-transform: none (NOT uppercase)   │
└──────────────────────────────────────────┘
```

---

## 2. RIGHT PANEL — التشريح الكامل

### الأبعاد:
```
Width:      260px (fixed)
Height:     100vh - titlebar (32px)
Background: #1e1e1e
Border-left: 1px solid #2c2c2c
overflow-y: auto (scrollable)
```

### الهيكل من أعلى لأسفل:

```
┌─────────────────────────────────────────┐  ← 0px
│  [Design]  [Prototype]       [100% ▾]  │  ← Tab Bar (40px)
│     ↑ active tab underlined             │    bg: #1e1e1e
│     font: 12px medium                   │
├─────────────────────────────────────────┤  ← 40px
│                                         │
│  Rectangle          [⊞] [◑] [⊡] [⊞]  │  ← Element name + quick actions (40px)
│  ↑ selected element name                │    font: 12px medium
│    font: 12px medium, color: #e0e0e0   │    icons: 16×16, color: #999
│                                         │
├─────────────────────────────────────────┤  ← 80px (divider: 1px #2c2c2c)
│                                         │
│  Position                               │  ← Section label
│                                         │
│  Alignment                              │  ← Alignment row (32px)
│  [|←] [⊞] [→|]  [↑] [⊞] [↓]         │    6 icon buttons, 24×24 each
│   ←align  center  →    ↑    ↓          │    gap: 4px between icons
│                                         │
│  Position                               │  ← Position label
│  ┌──────────────┐  ┌──────────────┐   │  ← X/Y inputs (28px height each)
│  │ X  -309      │  │ Y  -206      │   │    bg: #2c2c2c
│  └──────────────┘  └──────────────┘   │    border: 1px solid #3a3a3a
│   ↑ label 10px      label color: #999  │    border-radius: 4px
│   ↑ value 12px      value color: #fff  │    padding: 0 8px
│                                         │
│  Rotation                               │
│  ┌──────────┐   [↺] [↔] [╪]          │  ← rotation input + flip buttons
│  │ ↺  0°    │                           │    height: 28px
│  └──────────┘                           │
│                                         │
├─────────────────────────────────────────┤  (divider)
│                                         │
│  Layout                                 │  ← Section label
│                                         │
│  Dimensions                             │
│  ┌──────────────┐  ┌──────────────┐   │  ← W/H inputs
│  │ W  648       │  │ H  350       │   │    same style as X/Y
│  └──────────────┘  └──────────────┘   │
│                                    [⊡] │  ← constrain proportions icon (right)
│                                         │
├─────────────────────────────────────────┤  (divider)
│                                         │
│  Appearance                     [👁] [◈]│  ← section + visibility + blend icons
│                                         │
│  Opacity          Corner radius         │  ← two-column row
│  ┌──────────────┐  ┌──────────────┐   │
│  │ ⊡  100%      │  │ ⌒  0         │   │
│  └──────────────┘  └──────────────┘   │
│                                    [□] │  ← per-corner radius toggle (far right)
│                                         │
├─────────────────────────────────────────┤  (divider)
│                                         │
│  Fill                           [⊞] [+]│  ← section + icons
│                                         │
│  ┌──┐ D9D9D9    100   %   [👁]  [─]   │  ← fill row (32px)
│  │  │ ↑          ↑                      │    color swatch: 16×16
│  └──┘ hex input  opacity input          │    border-radius: 2px
│        font:12px  font:12px             │    border: 1px solid #444
│                                         │
├─────────────────────────────────────────┤  (divider)
│                                         │
│  Stroke                             [+]│  ← collapsed by default (no stroke)
│                                         │
├─────────────────────────────────────────┤  (divider)
│                                         │
│  Effects                            [+]│  ← collapsed by default
│                                         │
├─────────────────────────────────────────┤  (divider)
│                                         │
│  Export                             [+]│  ← collapsed by default
│                                         │
└─────────────────────────────────────────┘
```

### Input Field — المعيار الموحد:

```
┌──────────────────────────┐  height: 28px
│ [prefix-icon]  value     │  bg: #2c2c2c
└──────────────────────────┘  border: 1px solid transparent
                               border-radius: 4px
                               font-size: 12px
                               color: #e0e0e0
                               padding: 0 8px

On hover:
  border-color: #444444

On focus:
  border-color: #0C8CE9
  bg: #1e1e1e
  outline: none

Prefix icon:
  color: #666666
  font-size: 10px
  margin-right: 4px
  (X, Y, W, H, ↺, etc.)
```

### Section Divider:

```
height: 1px
background: #2c2c2c
margin: 0  (no vertical margin — sections touch the divider directly)
```

### Section Label:

```
font-size: 11px
font-weight: 500
color: #999999
padding: 12px 16px 8px 16px
letter-spacing: 0.01em
```

---

## 3. PRIMARY TOOLBAR — الأهم

### الموضع:
```
position: fixed  ← عايم فوق الـ canvas تماماً
bottom: 24px
left: 50%
transform: translateX(-50%)  ← centered بالظبط
z-index: 1000

⚠️ مش في أسفل الصفحة — عايم فوق الـ canvas
⚠️ مش attached للـ left أو الـ right panel
⚠️ لو ضيّق الـ viewport، يظل centered في الـ canvas area فقط
   (مش centered في الـ full page width اللي بتشمل الـ panels)

left calculation:
  left: calc(240px + (100vw - 240px - 260px) / 2)
  transform: translateX(-50%)
```

### الشكل:

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  [↖▾] [□▾] [□▾] [✒▾] [T▾] [○] [⊞⁺]  │  [✏] [⊡] [</>]     │
│                                          │                       │
└─────────────────────────────────────────────────────────────────┘

bg: #2c2c2c
border: 1px solid #3a3a3a
border-radius: 10px
padding: 6px 8px
display: flex
align-items: center
gap: 2px
box-shadow: 0 4px 16px rgba(0,0,0,0.5)

Separator (│):
  width: 1px
  height: 20px
  background: #3a3a3a
  margin: 0 6px
```

### كل Tool Button:

```
┌──────────┐  width: 32px
│  [icon]  │  height: 32px
└──────────┘  border-radius: 6px
              bg: transparent
              icon-size: 16×16
              icon-color: #e0e0e0

On hover:
  bg: #3a3a3a

Active (selected tool):
  bg: #0C8CE9  ← solid blue fill
  icon-color: #ffffff

The ▾ arrow (dropdown indicator):
  font-size: 8px
  color: #666
  position: absolute bottom-right of button
  some tools have sub-tools (shown on long-press or click ▾)
```

### الأدوات بالترتيب من اليسار:

```
Group 1 — الأدوات الرئيسية:
  1. [↖ ▾]  Move / Select tool (V)     ← الـ active tool = blue bg
  2. [□ ▾]  Frame tool (F)             ← has dropdown: Frame types
  3. [□ ▾]  Shape tool (R)             ← has dropdown: Rect/Circle/Line/Arrow
  4. [✒ ▾]  Pen / Vector tool (P)      ← future implementation
  5. [T ▾]  Text tool (T)             ← has dropdown: Text options
  6. [○  ]  Component tool             ← future implementation
  7. [⊞⁺]  Resources / Plugins         ← future implementation

[── separator ──]

Group 2 — الأدوات الثانوية (يمين):
  8. [✏ ]  Hand-drawn / Sketch mode   ← future
  9. [⊡ ]  Dev mode toggle            ← future
  10.[</>]  Code / Dev panel           ← future
```

### Dropdown Behavior (لما الـ ▾ يُضغط):

```
Frame tool dropdown:
┌──────────────┐
│ 📱 Phone     │  ← 28px height per item
│ 💻 Tablet    │
│ 🖥 Desktop   │
│ 📺 TV        │
│ ─────────    │
│ 📄 Custom    │
└──────────────┘
bg: #2c2c2c
border: 1px solid #3a3a3a
border-radius: 8px
box-shadow: 0 8px 24px rgba(0,0,0,0.6)
padding: 4px
font-size: 12px
appears ABOVE the toolbar (not below)

Shape tool dropdown:
┌──────────────┐
│ □ Rectangle  │
│ ○ Circle     │
│ △ Triangle   │
│ ╱ Line       │
└──────────────┘
```

---

## 4. TITLE BAR — الشريط العلوي

```
┌──────────────────────────────────────────────────────────────┐
│ height: 48px                                                  │
│ bg: #1e1e1e                                                   │
│ border-bottom: 1px solid #2c2c2c                             │
│                                                               │
│ LEFT:                                                         │
│  [⊞▾]  logo + menu (32×32 area)                             │
│   ↑ clicking opens app menu                                   │
│                                                               │
│ CENTER:                                                       │
│  [Untitled ▾]                                                │
│   ↑ file name, clickable → rename inline                     │
│   font: 12px medium, color: #e0e0e0                          │
│   ▾ opens: Rename / Move to project / Share options          │
│                                                               │
│ RIGHT:                                                        │
│  [▷▾]  [Share button]                                        │
│   ↑ play/present   ↑ bg: #0C8CE9, border-radius: 6px        │
│                       font: 12px medium, color: #fff         │
│                       padding: 6px 16px                      │
└──────────────────────────────────────────────────────────────┘
```

---

## 5. CANVAS WORKSPACE

```
bg: #111111
  + subtle checkerboard (shows transparency):
    background-image: repeating-conic-gradient(
      #1a1a1a 0% 25%,
      #111111 0% 50%
    );
    background-size: 16px 16px;

Canvas element itself:
  position: absolute
  transform-origin: top left
  box-shadow: 0 0 0 1px rgba(255,255,255,0.1),
              0 8px 40px rgba(0,0,0,0.6)
  (subtle outline + shadow يفصله عن الـ workspace)
```

### Selection Outline على الـ layer:

```
border: 2px solid #0C8CE9
الـ handles: مربعات 8×8px, bg: #0C8CE9, border: 1px solid white
corner handles: على الـ 4 أركان
edge handles: على منتصف كل ضلع

Distance indicators (Figma red numbers):
  font: 11px, color: #ff4d4d
  يظهروا لما Shift مضغوط أثناء hover على layer تاني
  (future implementation)
```

---

## 6. SPACING SYSTEM — النظام الكامل

```
Base unit: 4px

Panel padding:        12px (--panel-padding)
Section label top:    12px
Section label bottom:  8px
Input height:         28px
Row height:           28px
Icon size (toolbar):  16×16
Tool button:          32×32
Layer item height:    28px
Section header:       32px
Tab bar height:       40px (right panel), 36px (left panel)
Divider:               1px

All gaps between inputs in same row: 8px
All gaps between rows in same section: 4px
```

---

## 7. TYPOGRAPHY SYSTEM

```
All text: font-family: 'Inter', system-ui, -apple-system, sans-serif

Section labels:   11px / 500 weight / #999999 / tracking: 0.01em
Input values:     12px / 400 weight / #e0e0e0
Input prefix:     10px / 400 weight / #666666
Layer names:      12px / 400 weight / #a0a0a0 (default) / #ffffff (selected)
Tab labels:       12px / 500 weight / #999999 (inactive) / #e0e0e0 (active)
Element name:     12px / 500 weight / #e0e0e0
Button text:      12px / 500 weight
```

---

## 8. COLOR REFERENCE — كل لون بمكانه

```
#111111  workspace background
#1e1e1e  panels background (left + right + title bar)
#2c2c2c  page item selected bg, input bg, toolbar bg, dividers
#2d3a5c  layer item selected bg (blue tint)
#3a3a3a  hover states, borders, separator lines
#444444  input border on hover
#666666  prefix icons, disabled text, ▾ arrows
#999999  section labels, tab inactive, layer icons
#a0a0a0  layer name default
#e0e0e0  input values, tab active, general text
#ffffff  selected layer name, active tool icon, button text

#0C8CE9  accent (selected tool bg, focus border, selection outline, Share btn)
#ff4d4d  distance indicators (future)
#30d158  success states
#ff9f0a  warning states
```

---

## 9. IMPLEMENTATION RULES للـ AI

```
RULE 1: الـ toolbar عايم فوق الـ canvas بـ position:fixed.
        left يُحسب بالمعادلة:
        left: calc(240px + (100vw - 240px - 260px) / 2)
        transform: translateX(-50%)
        NEVER: bottom toolbar attached to page bottom.

RULE 2: الـ left panel لا يحتوي على أي controls غير الـ Layers والـ Pages.
        NEVER: Add button, Upload button, Canvas settings في الـ left panel.

RULE 3: كل input في الـ right panel له prefix icon صغير (X, Y, W, H, ↺, إلخ).
        الـ icon color: #666666, size: 10px, يسبق الـ value.

RULE 4: الـ section dividers هي 1px lines بدون أي margin vertical.
        الـ sections تلتصق بالـ divider مباشرة.

RULE 5: الـ selected layer في الـ left panel له:
        bg: #2d3a5c + left border: 2px solid #0C8CE9
        NEVER: فقط bg change بدون الـ left border.

RULE 6: الـ active tool في الـ toolbar له:
        bg: #0C8CE9 (solid blue), icon-color: #ffffff
        NEVER: فقط border أو underline.

RULE 7: الـ toolbar dropdowns تظهر فوق الـ toolbar (upward) مش تحته.
        bg: #2c2c2c, border-radius: 8px, padding: 4px.

RULE 8: الـ canvas له subtle shadow يفصله عن الـ workspace:
        box-shadow: 0 0 0 1px rgba(255,255,255,0.1), 0 8px 40px rgba(0,0,0,0.6)

RULE 9: لا text-transform: uppercase على أي label.
        Figma بتستخدم mixed case دايماً.

RULE 10: الـ Share button في الـ title bar:
         bg: #0C8CE9, border-radius: 6px, padding: 6px 16px, font: 12px/500
```
