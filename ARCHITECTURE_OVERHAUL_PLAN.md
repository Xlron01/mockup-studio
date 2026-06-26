# ARCHITECTURE_OVERHAUL_PLAN.md
## Mockup Studio v2 — من "Canvas + Layers" بسيط إلى منطق تحكم بمستوى فيجما

> **الجمهور المستهدف لهذا المستند:** أي مطوّر (إنسان أو AI coding agent زي Claude Code/Cline) هيشتغل على الكود. كل Task فيه قابل للتنفيذ بشكل منفصل، له Acceptance Criteria واضحة، ومربوط بالـ Tasks التانية اللي يعتمد عليها أو تعتمد عليه.
>
> **الملف المرجعي المرتبط:** `LAYER_CONTROLS.md` — هذا المستند هو خطة تنفيذ التغييرات اللي لازم تتعمل على المنطق الموصوف فيه. كل Phase بتاعة فيها تحديث مطلوب على `LAYER_CONTROLS.md` نفسه فى آخرها.

---

## 0. الغرض من هذا المستند

النسخة الحالية من الـ control logic (الموصوفة فى `LAYER_CONTROLS.md`) بنية قوية لكنها فعليًا تعمل بمنطق **"إضافة عناصر على لوحة بحجم ثابت"** — مش منطق **"مساحة تصميم"** زي فيجما. الفرق ده مش تجميلي، هو فرق فى البنية تحتها:

1. **Layers محدودة وغير متجانسة منطقيًا** — فيه أنواع موصوفة (Image/Text/Shape/Group) لكن إعدادات التحكم لكل نوع فيها تعارضات (مفصّلة فى §1.1)، والفعلي المُستخدم حاليًا هو صورة أو نص بس.
2. **لا يوجد Infinite Canvas** — الكانفاس مقاس ثابت واحد، بدل مساحة عمل لا نهائية تحتوي أكتر من Frame.
3. **Group و Multi-select مفيهومش هندسة حقيقية** — تحديد عنصرين وتكبيرهم كوحدة مش موجود.
4. **لا يوجد Snapping/Align/Distribute حقيقي** — الموجود حاليًا هو "snap-to-default-value" بس (يرجع 0% أو 100%)، مش smart guides.
5. **تضارب فى التسمية** — كلمة "Frame" مستخدمة لحاجتين مختلفتين تمامًا (Device Skin زي iPhone/Browser، و artboard المفروض نضيفه).

هذا المستند بيحل الخمس مشاكل دول كخطة واحدة مترابطة، مقسّمة لـ 7 Phases، كل Phase مقسّمة لـ Tasks صغيرة قابلة للتنفيذ في جلسة واحدة أو يوم شغل.

---

## 1. تشخيص الوضع الحالي بالتفصيل

### 1.1 تضاربات منطقية فى Property Applicability Matrix الحالية

| المشكلة | الموجود حاليًا | ليه مش منطقي |
|---|---|---|
| **Crop Mode** | ✅ لـ Text و Shape | الـ Crop أصلاً مفهوم خاص بـ "قص منطقة من صورة مستطيلة". نص أو دائرة مالها معنى تتقص بنفس الآلية. |
| **Fill color** | ✅ موحّدة لكل "Shape" | شكل `line` خط مستقيم — مفهوم "تعبيه باللون" (fill) غير منطقي له، الخط بس عنده stroke. |
| **Corner radius / per-corner** | ✅ موحّدة لكل "Shape" | الدائرة (`circle`) مالهاش زوايا أصلاً عشان تتقوّس. الخط (`line`) مفيهوش زوايا. التقويس منطقي بس لـ `rectangle` و `triangle`. |
| **Per-corner radius (TL/TR/BL/BR)** | نفس التحكم لكل اللى عندهم radius | التسمية دي (TL/TR/BL/BR) خاصة بأربع زوايا — تنطبق على `rectangle` بس. الـ `triangle` عنده 3 رؤوس مش 4، فمحتاج تحكم مختلف (Vertex radius واحد بيتطبق على الرؤوس الثلاثة). |
| **Stroke فى Text** | الـ Matrix بتقول ✅ | لكن mockup حالة ③ (Text Layer panel) مفيهوش section اسمها STROKE خالص — تضارب بين الجدول والتصميم الفعلي. |
| **Fill فى Text** | الـ Matrix بتقول ✅ | لكن مفيش توضيح إن ده Fill لخلفية صندوق النص (background box) ولا لون الحروف — والـ mockup مفيهوش section اسمها FILL أو BACKGROUND للنص خالص. |
| **Resize handles (8 نقاط)** | ✅ موحّدة لكل الأنواع | شكل `line` بيُعرّف بنقطتين (بداية/نهاية)، مش بصندوق. 8 handles حول خط مستقيم تجربة استخدام غريبة. |

**الأثر:** أي مطوّر (أو AI agent) بيقرأ الـ matrix هيبني واجهة فيها أزرار وخيارات مالهاش تأثير فعلي، أو العكس — تحكم منطقي ناقص.

### 1.2 غياب Infinite Canvas

الـ state الحالي:
```javascript
state = { canvas: { width, height }, bgGradient, bgLayer, layers: [...], zoom, ... }
```
ده بيفترض **لوحة واحدة بحجم ثابت**. فيجما (والـ roadmap بتاعك نفسه فى "Multi-canvas presentations") محتاج مساحة عمل (`viewport`) لا نهائية، وجواها عدد Frames (artboards) كل واحدة مستقلة بأبعادها وخلفيتها.

### 1.3 Group/Multi-select بدون هندسة

فى الـ matrix الحالية، كل خصائص الـ Group (X/Y/W/H/rotate/scale/opacity) = ❌. يعني الـ Group حاليًا **container تنظيمي فى القائمة بس**، مش كيان له موضع وحجم على الكانفاس. ده عكس فيجما تمامًا، حيث الـ Group (والتحديد المتعدد قبل حتى ما تعمل Group) عنده bounding box واحد تقدر تـ move/resize/rotate بيه كل المحتوى كوحدة.

### 1.4 غياب Snapping/Align/Distribute

الموجود: Rotate snap-to-0 (±2°) و Scale snap-to-100%. ده مفهوم مختلف تمامًا عن Smart Guides (محاذاة لحواف/مراكز layers تانية وقت السحب) أو أزرار Align/Distribute للتحديد المتعدد. الاتنين مش موجودين خالص.

### 1.5 تضارب التسمية: "Frame"

الكلمة "Frame" مستخدمة حاليًا لـ:
- (أ) الـ Device Skin حول صورة (`browser`/`phone`/`laptop`/`tablet`/`none`) — موجودة فى الـ matrix كـ "Frame type".
- (ب) أداة الإنشاء "F" بتعمل Image/Frame layer.
- (ج) أمر الـ context menu "Frame Selection" (`Ctrl+Alt+G`) — وده فعليًا أقرب لمفهوم الـ artboard اللي إحنا رايحين نبنيه.

لو دخّلنا مفهوم Frame=Artboard من غير ما نحل التضارب ده الأول، الكود والـ state هيبقى فيه نفس الاسم لحاجتين مختلفتين تمامًا — أكبر مصدر بَلبلة متوقع فى التنفيذ.

---

## 2. المبادئ الحاكمة (Design Principles)

كل قرار فى الـ Tasks اللي جاية لازم يلتزم بالمبادئ دي:

1. **Single Source of Truth (SSOT):** أي قيمة ممكن تُحسب (bounding box لـ Group، مثلًا) **لا تُخزّن** كقيمة منفصلة فى الـ state. تُحسب runtime من القيم الأساسية. تخزين نسخة محسوبة بجانب الأصل = مصدرين للحقيقة ممكن يتفرقوا.
2. **Capability بدل Flat Matrix:** بدل جدول ✅/❌ ثابت لكل "نوع"، لازم function اسمها `getLayerCapabilities(layer)` تحسب الخصائص المتاحة بناءً على `kind` + `shapeType` (أو أي تفاصيل فرعية) مجتمعين، مش بناءً على عمود واحد فى جدول.
3. **Schema Versioning:** أي تغيير فى شكل `state` لازم يرفع `state.schema_version` ويضيف `upgrader` function بيحوّل النسخة القديمة للجديدة — ده مبدأ موجود عندك بالفعل فى المشروع، إحنا بس ملتزمين بيه بدل ما نكسره.
4. **مفيش Full Rebuild أثناء Gesture:** أي Task بتلمس الـ drag/resize/rotate لازم تحافظ على مبدأ `updateSelectedLayerStage()` (تعديل DOM مباشر، مفيش `renderAll()` وسط الحركة) — ده المبدأ اللي حل "Stage 18.5 bug" زي ما موضح فى الـ README.
5. **Backward Compatibility:** أي Draft قديم محفوظ فى SQLite لازم يفتح صحيح بعد كل Phase، عبر الـ upgrader functions. مفيش Phase تُعتبر "تمت" لو كسرت drafts قديمة.

---

## 3. خريطة التبعية العامة

```mermaid
flowchart TD
    P0["Phase 0\nTerminology + Matrix Audit"] --> P1["Phase 1\nInfinite Canvas + Frames"]
    P0 --> P2["Phase 2\nGroup / Multi-select Transform"]
    P0 --> P3["Phase 3\nCapability System + Shape/Group Completion"]
    P3 -.requires capability fn.-> P2
    P1 --> P4["Phase 4\nSnapping + Align/Distribute"]
    P2 --> P4
    P2 --> P5["Phase 5\nModifier Keys + Marquee + Drill-in"]
    P4 --> P5
    P3 --> P6["Phase 6 (اختياري)\nExpanded Shape/Vector Primitives"]
```

**خلاصة الجدول:**

| Phase | تعتمد على | ممكن تتعمل بالتوازي مع |
|---|---|---|
| 0 — Terminology + Audit | لا شيء | — |
| 1 — Infinite Canvas + Frames | 0 | 2, 3 |
| 2 — Group/Multi-select Transform | 0 | 1, 3 (لكن جزء "Multi-select panel" يستنى Phase 3) |
| 3 — Capability System | 0 | 1, 2 |
| 4 — Snapping + Align/Distribute | 1, 2 | — |
| 5 — Modifier Keys + Marquee | 2, 4 | — |
| 6 — Expanded Shapes (اختياري) | 3 | يتعمل آخر حاجة، مش حرج |

---

## Phase 0 — Terminology Fix + Matrix Audit
**الهدف:** تنظيف الأرض قبل أي بناء جديد. مفيش منطق جديد هنا، بس تصحيح وتسمية.

### Task P0-1 — إعادة تسمية Device Skin
**المطلوب:** أي حقل/متغير/UI label اسمه `frameType` (browser/phone/laptop/tablet/none) يتحوّل لـ `deviceSkin`. عنوان section الـ panel "FRAME (images)" يتحول لـ **"DEVICE SKIN"**.
**السبب:** تجنب التعارض مع Frame=Artboard فى Phase 1.
**Acceptance Criteria:** بحث شامل فى `mockup_studio.html` عن `frameType` و"Frame" فى الـ UI strings، واستبدالها. لا تأثير وظيفي — فقط تسمية. الـ drafts القديمة لسه تفتح صح (لو الحقل مخزّن فى الـ JSON باسم قديم، الـ upgrader يعمل rename للحقل).
**الحجم:** S

### Task P0-2 — تصحيح Property Applicability Matrix
**المطلوب:** إعادة كتابة الجدول فى `LAYER_CONTROLS.md` بحيث يكون **per shapeType** مش عمود واحد لـ "Shape":

| الخاصية | rectangle | circle | triangle | line |
|---|:-:|:-:|:-:|:-:|
| Fill | ✅ | ✅ | ✅ | ❌ |
| Corner radius (master) | ✅ | ❌ | ✅ (vertex radius) | ❌ |
| Per-corner radius (TL/TR/BL/BR) | ✅ | ❌ | ❌ | ❌ |
| Resize handles | 8-point box | 8-point box | 8-point box | **2 endpoint handles** |
| Crop mode | ❌ | ❌ | ❌ | ❌ |

وتصحيح صف Crop Mode عالميًا: ✅ لـ Image/Frame-kind layer بس، ❌ لكل الباقي (Text, كل أنواع Shape, Group).

**Acceptance Criteria:** الجدول الجديد فى `LAYER_CONTROLS.md` مفيهوش أي صف بيقول ✅ لخاصية بلا تأثير بصري فعلي.
**الحجم:** S (توثيق بس فى هذه الـ Task — التنفيذ الفعلي فى Phase 3)

### Task P0-3 — حسم Fill/Stroke الخاصة بالـ Text
**القرار المطلوب اتخاذه (وكتابته فى `LAYER_CONTROLS.md`):**
- `Fill` للنص = خلفية صندوق النص (background box)، مش لون الحروف. يُعاد تسميته فى الـ UI لـ **"Background"** تحت TEXT layer، منفصل عن `TEXT COLOR`.
- `Stroke` للنص: **يُحذف من الـ matrix** لو مفيش استخدام حقيقي ليه (outline حول الحروف نادر الاستخدام ومُكلّف بصريًا فى نص صغير). لو فعلاً مطلوب، يُضاف كـ control منفصل اسمه "Text Outline" تحت TYPOGRAPHY مش STROKE العامة.
**Acceptance Criteria:** قرار مكتوب وواضح فى الـ doc، مفيش "✅ بدون تنفيذ مرئي" بعد كذا.
**الحجم:** S

---

## Phase 1 — Infinite Canvas + Frames (Artboards)
**الهدف:** تحويل الكانفاس من لوحة واحدة لمساحة عمل لا نهائية فيها عدد Frames.

### Task P1-1 — Schema الجديد
**المطلوب:** تغيير شكل الـ state:
```javascript
state = {
  schema_version: N + 1,
  viewport: { panX: 0, panY: 0, zoom: 0.4 },     // مساحة العمل اللانهائية

  frames: [
    {
      id: 'frame_1', name: 'Shot 1',
      x: 0, y: 0, width: 1600, height: 1200,      // موضع الـ Frame فى الـ workspace
      bgGradient, bgLayer, bgNoise, bgBlur,
      shadowScene, shadowScenePosition, shadowSceneStrength,
      vfx,
      clipContent: true                            // يقصّ أي محتوى زايد عن حدوده
    }
  ],

  layers: [
    { id, frameId: 'frame_1' | null, /* null = عائم فى الـ workspace براه أي Frame */
      x, y, width, height, rotate, scale, ... }    // x/y نسبيًا لموضع الـ Frame
  ],

  selectedIds: [],   // بدل selectedId — لازم Array من الأول (تأسيس لـ Phase 2)
  history, clipboard, exportScale, activeTool
}
```
**ملاحظة معمارية:** كل حقول `bgGradient`/`bgLayer`/`bgNoise`/`bgBlur`/`shadowScene*`/`vfx` بتاعت `state` العامة الحالية، تتنقل لمستوى كل Frame. الـ "BG layer" الخاصة (`state.selectedId === 'BG'`) تتحول لمفهوم **"تحديد الـ Frame نفسه"** — يعني حالة ① القديمة فى `LAYER_CONTROLS.md` ("لا يوجد Layer محدد → Canvas Properties") تتحول لـ "Frame محدد → Frame Properties"، ولما مفيش حتى Frame محدد (تحديد فى فضاء الـ workspace الفاضي) يظهر panel أصغر اسمه "Workspace" فيه بس export scale وحاجات عامة جدًا.
**Acceptance Criteria:** الـ schema الجديد مكتوب ومُتفق عليه قبل البدء فى الكود.
**الحجم:** M

### Task P1-2 — Migration Upgrader
**المطلوب:** function `upgradeStateToFrames(oldState)` بتحوّل أي draft قديم لـ: Frame واحد اسمه "Frame 1" بنفس `canvas.width/height` و bg/FX القديمة، وكل `layers` القدامى يتاخدوا `frameId = 'frame_1'`.
**Acceptance Criteria:** فتح أي draft قديم محفوظ فعليًا فى قاعدة البيانات يطلع بصورة مطابقة 100% للشكل القديم، بس جوه Frame واحد.
**الحجم:** M
**يعتمد على:** P1-1

### Task P1-3 — تعديل Pipeline الرسم لدعم Frames متعددة
**المطلوب:** `renderCanvas()` تتحول من بناء كانفاس واحد، لـ loop على `state.frames` وبناء كل Frame كـ container منفصل بموضعه فى الـ workspace (`transform: translate(frame.x, frame.y)`)، وكل layer بيتفلتر حسب `frameId` بتاعه ويترندر جوه الـ container بتاع الـ Frame الصحيح. الـ layers اللي `frameId: null` بتترندر مباشرة على الـ workspace.
**Acceptance Criteria:** فيلم Frame واحد بيتحرك مكانه، وكل children بتاعته بتتحرك معاه تلقائيًا (لأن الإحداثيات نسبية للـ Frame).
**الحجم:** L
**يعتمد على:** P1-2

### Task P1-4 — Pan منفصل عن Zoom
**المطلوب:** حسم وتنفيذ:
- Scroll/Trackpad عادي = **Pan** (تحريك `viewport.panX/panY`).
- `Ctrl/Cmd + Scroll` = **Zoom** (كما هو حاليًا).
- `Space + Drag` = Pan (موجود، يفضل كما هو).
**Acceptance Criteria:** تجربة Scroll تتحرك فيها المساحة بدل التكبير، مطابقة لتوقع المستخدم القادم من فيجما.
**الحجم:** M

### Task P1-5 — أداة إنشاء Frame جديد + تكبير/نقل/قفل-المحتوى
**المطلوب:** أداة فى شريط الأدوات لرسم Frame جديد بالسحب على الـ workspace. كل Frame قابل لـ resize/move بنفس آلية الـ layers، وفيه toggle لـ `clipContent` (يقصّ المحتوى الطالع برا حدود الـ Frame، زي فيجما).
**Acceptance Criteria:** إنشاء Frame جديد، نقله، تغيير حجمه، بدون أي تأثير على Frames التانية.
**الحجم:** M
**يعتمد على:** P1-3

### Task P1-6 — Export متعدد الـ Frames
**المطلوب:** تعديل export pipeline (PNG/WebM) ليدعم: (أ) export لـ Frame واحد محدد، (ب) Batch export لكل الـ Frames دفعة واحدة (كل Frame ملف مستقل).
**Acceptance Criteria:** تصدير Frame واحد بيطلع مطابق تمامًا لسلوك التصدير القديم (regression check). Batch export بيطلع عدد ملفات = عدد الـ Frames.
**الحجم:** M
**يعتمد على:** P1-3
**ملاحظة:** هذا تنفيذ مباشر لـ roadmap item "Multi-canvas presentations" الموجود عندك بالفعل.

### تحديث `LAYER_CONTROLS.md` المطلوب بعد Phase 1
- استبدال حالة ① بالكامل بوصف "Frame Properties panel" + "Workspace panel" الجديدين.
- إضافة قسم جديد "Frames" فى شرح الـ State.
- تحديث جدول الـ Keyboard Shortcuts بإضافة اختصار لإنشاء Frame (مثلاً `A` أو `F` حسب ما يتقرر بعد حل تضارب P0-1).

---

## Phase 2 — Group & Multi-select Transform
**الهدف:** أي تحديد (متعدد أو Group) عنده bounding box واحد قابل لـ move/resize/rotate/scale كوحدة.

### Task P2-1 — `selectedIds` بدل `selectedId`
**المطلوب:** كل مكان فى الكود بيقرأ/يكتب `state.selectedId` يتحول لـ `state.selectedIds` (array). حالة "تحديد واحد" = array بعنصر واحد.
**Acceptance Criteria:** كل التفاعلات القديمة (تحديد، حذف، نسخ) شغالة بدون تغيير سلوك ظاهري لو التحديد عنصر واحد.
**الحجم:** M

### Task P2-2 — `getSelectionBounds(ids)`
**المطلوب:** function تحسب bounding box (x, y, width, height) محيط بكل الـ layers المحددة، بحساب تأثير الـ rotation بتاع كل عنصر (axis-aligned bounding box حول الصندوق المُدوَّر).
**Acceptance Criteria:** تحديد عنصرين فى أماكن مختلفة يطلع صندوق واحد يحيط بالاتنين بدقة.
**الحجم:** M
**يعتمد على:** P2-1

### Task P2-3 — Transform Propagation Algorithm
**المطلوب:** تطبيق التحويل على الصندوق الكلي بحيث ينتشر نسبيًا على كل child:
- **Move:** delta واحد (Δx, Δy) يُضاف لكل child.
- **Resize:** `scaleX = newW/oldW`, `scaleY = newH/oldH` تُطبّق على `x, y, width, height` لكل child نسبةً لركن الصندوق الكلي.
- **Rotate:** الدوران حول **مركز الصندوق الكلي** (مش مركز كل layer لوحده) — لازم matrix transform لإعادة حساب موضع كل child حول نقطة الدوران المشتركة.
**Acceptance Criteria:** تحديد 3 layers مختلفة الحجم والموضع، تكبير الصندوق الموحّد 150%، كل الـ layers تكبر بنفس النسبة وتحافظ على مواضعها النسبية لبعض. تدوير الصندوق 45° يدوّر الكل حول نفس المركز.
**الحجم:** L
**يعتمد على:** P2-2

### Task P2-4 — Group كـ علاقة منطقية لا بيانات محسوبة
**المطلوب:** `Group` (`Ctrl+G`) تُنفَّذ بإضافة `groupId` مشترك على الـ layers المحددة. **لا يُخزَّن** أي x/y/width/height/rotate خاص بالـ Group — بياناته الهندسية = نفس `getSelectionBounds()` بتاع P2-2 محسوبة من children وقت الحاجة. هذا تطبيق مباشر لمبدأ SSOT (§2.1).
**Acceptance Criteria:** Group متداخل (Group جوه Group) يتحسب صح recursively. فك التجميع (`Ctrl+Shift+G`) يمسح `groupId` بدون أي تأثير على مواضع الـ children.
**الحجم:** M
**يعتمد على:** P2-3

### Task P2-5 — Opacity على مستوى الـ Group
**المطلوب:** Group (فقط) يكتسب خاصية `opacity` خاصة بيه (محسوبة كـ multiply مع opacity كل child وقت الرندر، مش مخزّنة على الـ children). **بدون** Fill/Stroke/Radius — دول فضلوا ❌ للـ Group زي الأصل، لأن حتى فيجما الـ Group (مش الـ Frame) مالوش fill خاص بيه.
**Acceptance Criteria:** تغيير opacity الـ Group يأثر بصريًا على كل children كوحدة شفافة واحدة، مش كل child يقل opacity بشكل منفصل يبين التداخلات تحت بعض.
**الحجم:** S
**يعتمد على:** P2-4

### Task P2-6 — Multi-select Right Panel (حالة جديدة فى `LAYER_CONTROLS.md`)
**المطلوب:** حالة جديدة للـ panel (حالة ⑤) تظهر لما `selectedIds.length > 1`: تعرض بس الخصائص **المشتركة** بين كل العناصر المحددة (باستخدام `getLayerCapabilities()` من Phase 3 — **هذه الـ Task فعليًا مُعلّقة على إنهاء الـ capability function فى P3-1 الأول**). أي خاصية مختلفة القيمة بين العناصر تظهر بحالة "Mixed" بدل قيمة وهمية.
**Acceptance Criteria:** تحديد Text + Shape معًا يعرض بس TRANSFORM + APPEARANCE المشتركة، ومفيش TYPOGRAPHY (خاصة بالنص بس) ظاهرة.
**الحجم:** M
**يعتمد على:** P2-3, **و** P3-1 (تبعية متقاطعة بين Phase 2 و 3 — لازم تُنفَّذ بعد الاتنين)

### تحديث `LAYER_CONTROLS.md` المطلوب بعد Phase 2
- تحديث صف Group بالكامل فى الـ Matrix: Transform ✅ (محسوب)، Opacity ✅، باقي الأعمدة ❌ كما هي.
- إضافة "حالة ⑤: تحديد متعدد" فى قسم Right Panel Controls.
- توثيق `getSelectionBounds()` و transform propagation algorithm فى قسم Canvas Logic.

---

## Phase 3 — Capability System + إنهاء تنفيذ Shape/Group
**الهدف:** حل مشكلة "بعض الإعدادات غير منطقية" بشكل بنيوي دائم، وتفعيل Shape/Group فعليًا كأنواع Layer كاملة (مش بس موصوفة فى التوثيق).

### Task P3-1 — `getLayerCapabilities(layer)`
**المطلوب:** استبدال أي كود بيقرأ من جدول ثابت (لو موجود فعليًا فى الكود الحالي) بـ function واحدة:
```javascript
function getLayerCapabilities(layer) {
  // ترجع object: { fill: bool, cornerRadius: bool, perCornerRadius: bool,
  //                 strokeWidth: bool, cropMode: bool, resizeHandleStyle: '8-point'|'endpoints', ... }
  // القرار يُبنى على layer.kind + layer.shapeType معًا، حسب جدول P0-2
}
```
**Acceptance Criteria:** كل Task من P0-2 (الجدول المُصحَّح) منعكسة 100% فى منطق الـ function دي. أي control فى الـ panel بيتحدد ظهوره من نتيجة هذه الـ function فقط — مفيش `if` متفرقة فى أماكن مختلفة من الكود بتاخد القرار بنفسها.
**الحجم:** M
**يعتمد على:** P0-2, P0-3

### Task P3-2 — تفعيل Shape layer بالكامل (4 أنواع)
**المطلوب:** التأكد كل `shapeType` (rectangle/circle/triangle/line) شغّال فعليًا بمنطقه الخاص:
- `rectangle`: fill + master radius + per-corner radius + 8-point handles.
- `circle`: fill + 8-point handles، **بدون** أي radius control.
- `triangle`: fill + **vertex radius واحد** (مش TL/TR/BL/BR) + 8-point handles.
- `line`: **بدون** fill، فقط stroke (width + color) + **2 endpoint handles** بدل الـ 8 نقاط.
**Acceptance Criteria:** كل شكل من الأربعة يطلع فعليًا على الكانفاس بسلوك resize مختلف حسب نوعه (المستطيل بـ 8 نقاط، الخط بنقطتين).
**الحجم:** L
**يعتمد على:** P3-1

### Task P3-3 — Text Background/Outline حسب قرار P0-3
**المطلوب:** تنفيذ section "Background" فى panel النص (منفصلة عن Text Color)، وربطها بـ `cornerRadius`/`perCornerRadius` (نفس منطق الـ rectangle). تنفيذ أو حذف Text Outline حسب القرار المكتوب فى P0-3.
**Acceptance Criteria:** الـ mockup الموصوف فى `LAYER_CONTROLS.md` لحالة ③ (Text Layer) بقى مطابق 100% للتنفيذ الفعلي — مفيش فرق بين التوثيق والكود.
**الحجم:** M
**يعتمد على:** P0-3, P3-1

### Task P3-4 — حذف ازدواجية Shadow Preset مقابل Effects
**المطلوب (حسب القرار المقترح فى المراجعة السابقة):** حذف dropdown الـ "Shadow (none/sm/md/lg/xl)" المستقل تحت APPEARANCE. الـ Drop Shadow effect (تحت EFFECTS) يكتسب صفّ من الـ preset chips (none/sm/md/lg/xl) فوق قيم X/Y/Blur/Color المخصصة — اختيار preset بيـ`populate` نفس القيم دي. **مصدر بيانات واحد** بدل اتنين.
**Acceptance Criteria:** تغيير الـ preset يحدّث X/Y/Blur/Color مباشرة وتفتح القيم دي للتعديل اليدوي بعد كذا (نفس فلسفة كل design tool معروف).
**الحجم:** S
**يعتمد على:** P3-1

### تحديث `LAYER_CONTROLS.md` المطلوب بعد Phase 3
- استبدال الـ Property Applicability Matrix بالكامل بالجدول الجديد per-shapeType من P0-2 (مع التطبيق الفعلي مش الوصف بس).
- تحديث mockup حالة ② و③ بالـ sections الصحيحة (Background للنص، Vertex Radius للمثلث، إلخ).
- توثيق `getLayerCapabilities()` كمصدر وحيد للحقيقة فى قسم Canvas Logic.

---

## Phase 4 — Snapping, Smart Guides, Align & Distribute
**الهدف:** تحويل "snap-to-default" الحالي لنظام محاذاة حقيقي زي فيجما.

### Task P4-1 — Snap Targets Detection
**المطلوب:** أثناء drag/resize لأي layer أو selection، فحص: حواف ومركز كل layer تاني فى نفس الـ Frame + حواف ومركز الـ Frame نفسه. لو أي حافة قريبة ضمن threshold (مقترح: 4-6px فى screen-space، يعني `threshold / viewport.zoom` فى الإحداثيات الحقيقية) — يظهر خط دليل رفيع (smart guide) ويتم الـ snap بالضبط على القيمة.
**Acceptance Criteria:** سحب layer قريب من حافة layer تاني يظهر خط ويـsnap عليه تلقائيًا، ويختفي الخط عند الإفراج عن الماوس.
**الحجم:** L
**يعتمد على:** Phase 1 (حدود Frame)، Phase 2 (bounding box التحديد)

### Task P4-2 — Align Toolbar
**المطلوب:** Toolbar يظهر تلقائيًا لما `selectedIds.length > 1`: Align Left/CenterH/Right، Align Top/CenterV/Bottom. الحساب يعتمد على `getSelectionBounds()` من P2-2 كمرجع.
**Acceptance Criteria:** محاذاة 3 layers لليسار تجعل كل `x` بتاعهم = أصغر `x` فى المجموعة، بدون تغيير `y`.
**الحجم:** M
**يعتمد على:** P2-2

### Task P4-3 — Distribute Toolbar
**المطلوب:** Distribute Horizontal/Vertical — توزيع المسافات بالتساوي بين أكثر من layer محدد (3 أو أكتر).
**Acceptance Criteria:** توزيع 4 layers أفقيًا يجعل المسافة بين كل اتنين متتاليين متساوية.
**الحجم:** M
**يعتمد على:** P4-2

### تحديث `LAYER_CONTROLS.md` المطلوب بعد Phase 4
- إضافة قسم "Snapping & Alignment" جديد تحت Canvas Logic.
- إضافة الـ Align/Distribute toolbar لوصف الواجهة، وربطها فى Context Menu أيضًا.

---

## Phase 5 — Modifier Keys + Marquee + Drill-into-Group
**الهدف:** صقل التفاعل اليدوي ليطابق توقعات مستخدم فيجما.

| Task | المفتاح/الفعل | النتيجة | يعتمد على |
|---|---|---|---|
| P5-1 | `Shift` أثناء resize | تثبيت aspect ratio مؤقت (غير القفل الدائم بالأيقونة) | P3-1 |
| P5-2 | `Alt` أثناء resize | Resize من المنتصف (مرايا على الجانب التاني) | P3-1 |
| P5-3 | `Shift` أثناء rotate | Snap كل 15° | P2-3 |
| P5-4 | `Alt + Drag` | Duplicate-drag (نسخ مع السحب، الأصل يفضل فى مكانه) | P2-1 |
| P5-5 | Drag على فضاء فاضي بالـ Frame/Workspace | **Marquee select** — أي layer متقاطع مع المستطيل (غير locked/hidden) | P2-1, Phase 1 |
| P5-6 | `Shift` + Marquee | إضافة للتحديد الحالي بدل الاستبدال | P5-5 |
| P5-7 | Click على Group | تحديد الـ Group كصندوق واحد | P2-4 |
| P5-8 | Double-click على عنصر جوه Group | "دخول" المجموعة وتحديد العنصر الفردي بدون فك تجميع | P2-4 |
| P5-9 | `Escape` | يطلع مستوى واحد للأعلى فى التحديد (child → group) قبل الـ deselect الكامل | P5-8 |
| P5-10 | `Shift+2` (مقترح) | Zoom to Selection | P2-2 |

**Acceptance Criteria العام للـ Phase:** كل صف فى الجدول له اختبار يدوي مستقل قبل القفل — انظر §6 Checklist.
**الحجم الكلي:** L (قابلة للتوزيع — كل صف Task مستقلة عن التانية تقريبًا، إلا P5-6/P5-9 المعتمدة على P5-5/P5-8)

### تحديث `LAYER_CONTROLS.md` المطلوب بعد Phase 5
- تحديث جدول "On-Canvas Interactions" و"Keyboard Shortcuts" بكل الصفوف الجديدة.

---

## Phase 6 (اختياري / Stretch) — توسيع أنواع Shape/Vector
**الهدف:** حل شكوى "كل شيء صورة أو نص" بشكل جذري، بإضافة أدوات تصميم حقيقية. **هذه Phase غير محسومة الجدولة — تُبدأ فقط بعد استقرار Phase 0-5.**

| Task | الوصف | ملاحظة |
|---|---|---|
| P6-1 | فصل `ellipse` عن `circle` (نسبة عرض/ارتفاع غير 1:1) | بسيط نسبيًا، يعتمد على P3-1 |
| P6-2 | `polygon` (عدد أضلاع متغيّر) | يحتاج UI لاختيار عدد الأضلاع |
| P6-3 | `star` | يحتاج نسبة نقطة داخلية/خارجية |
| P6-4 | `arrow` (خط برأس سهم) | امتداد مباشر لـ `line` من P3-2 |
| P6-5 | Pen Tool / Custom Vector Path | **نطاق كبير جدًا** — يحتاج تصميم منفصل بالكامل (SVG path editing, anchor points, bezier handles). لا يُقدَّر هنا، يحتاج مستند Phase مستقل لو تقرر المتابعة فيه. |

---

## 5. ملاحظة على الـ Backend / قاعدة البيانات

كل التغييرات أعلاه تقريبًا داخل `mockup_drafts.state` (JSON blob) — يعني **لا حاجة لأي Alembic migration** فى أغلب الـ Phases، طالما الالتزام بـ schema_version + upgrader functions (مبدأ §2.3). الاستثناء الوحيد المحتمل: لو Batch Export (P1-6) احتاج تخزين سجل لكل export منفصل بدل الاعتماد على client-side فقط — وقتها تُفتح Task إضافية لتعديل `app/db/models.py`. لا تُفترض هذه الحاجة الآن.

---

## 6. Definition of Done — قائمة مراجعة عامة لكل Task

قبل اعتبار أي Task من القائمة فوق "مكتملة":

- [ ] التنفيذ مطابق للـ Acceptance Criteria المكتوبة فى الـ Task بدقة.
- [ ] لو الـ Task غيّرت شكل `state` → `schema_version` ارتفع + upgrader function مكتوبة ومُختبرة على draft قديم حقيقي.
- [ ] `pytest tests/` لسه بيعدّي 12/12 (أو أكتر لو أُضيفت اختبارات جديدة) بدون regression.
- [ ] لو تغيير UI → screenshot قبل/بعد فى الـ PR (حسب Contributing convention الموجودة فى README بالفعل).
- [ ] لو تغيير سلوك (behavior) → test يدوي موصوف أو pytest جديد (نفس الـ convention الموجودة).
- [ ] لا يوجد أي control فى الـ Right Panel ظاهر بدون تأثير بصري فعلي (فحص يدوي مقابل `getLayerCapabilities()`).
- [ ] تحديث القسم المقابل فى `LAYER_CONTROLS.md` (مذكور فى آخر كل Phase أعلاه) — التوثيق جزء من تعريف "تمّت المهمة"، مش خطوة لاحقة منفصلة.

---

## 7. ترتيب تنفيذ مقترح (للمطوّر الواحد، تسلسلي)

لو الشغل سيكون بمطوّر/Agent واحد بدون موازاة حقيقية، الترتيب الأكثر أمانًا (يقلل إعادة العمل):

```
P0-1 → P0-2 → P0-3
→ P1-1 → P1-2 → P1-3 → P1-4 → P1-5 → P1-6
→ P2-1 → P2-2 → P2-3 → P2-4 → P2-5
→ P3-1 → P3-2 → P3-3 → P3-4
→ P2-6   (دلوقتي بس، لأنها كانت معلّقة على P3-1)
→ P4-1 → P4-2 → P4-3
→ P5-1 … P5-10
→ (Phase 6 لو تقرر المتابعة)
```

هذا الترتيب التسلسلي مختلف بترتيب الظهور فوق لأنه بيحل التبعية المتقاطعة (P2-6 محتاجة P3-1) بأقل إعادة عمل ممكنة.
