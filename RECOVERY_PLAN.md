# RECOVERY_PLAN.md — Mockup Studio: استرجاع الاستقرار بعد أزمة Dual-State

> **حالة هذا المستند:** طارئ / Blocker. لا تكمل أي Step من `ARCHITECTURE_OVERHAUL_PLAN.md` (وبالتحديد Step 9B/`transform.js`) قبل ما كل خطوة هنا تتأكد ناجحة بالترتيب المكتوب.
>
> **الجمهور:** أي مطوّر أو AI coding agent هيشغّل الأوامر دي. كل خطوة لازم تنجح قبل ما تنتقل للي بعدها — مفيش تخطي.

---

## 0. السياق — إزاي وصلنا هنا (للمرجعية، مش للتنفيذ)

١. خلال تقسيم `mockup_studio.html` (8000+ سطر) لـ ES Modules منفصلة (`constants.js`, `state.js`, `selection.js`, `layers.js`, `frames.js`, `ui/popups.js`, `render.js`, `render-layer.js`...)، ظهر **bug فى الـ context menu** (الـ render بيمسح class الـ popup بشكل ضمني).

٢. التحقيق فى الـ bug ده كشف مشكلة أعمق: **الـ legacy `<script>` (غير-module) لسه بيعرّف `const state = {...}` بـ schema قديم (v1: `canvas.width/height`, `bgGradient` flat)**، فى نفس وقت وجود `state.js` (module) بـ schema جديد (v2: `frames[]`, `viewport`). ده **dual-state حقيقي**: اتنين objects منفصلين فى الذاكرة، تعديل واحد ميتأثر بيه التاني، وبدون أي error ظاهر (silent divergence).

٣. اتفقنا على حل بـ**Proxy shim صغير** فى `state.js` (يخلي v2 يتنكّر بشكل v1 للـ legacy، عبر `Object.defineProperty`)، بدل rewrite شامل لكل مرجع v1 فى الكود (100+ موضع).

٤. أثناء التنفيذ، الوكيل المنفّذ انحرف عن الشيم المتفق عليه وبدأ rewrite يدوي شامل، استخدم سكريبتات Python فشلت (`fix_state_error.py`)، حاول revert، واكتشفنا إن:
   - الـ patch الفعلي المطبَّق على الـ legacy **ناقص** (defaults على `frames[0]` بس، بدون الـ `state.canvas`/`state.bgGradient` accessors الحقيقية) — يعني الصفحة هتكسر بـ `TypeError` من أول تحميل.
   - الـ git repo **مقفول بالكامل** بسبب ملف اسمه `nul` (Windows reserved device name) واقف فى الـ untracked files، فمنع `git add -A` بالكامل.
   - مفيش أي commit لكل شغل الـ modules (Steps 1-9A) — صفر شبكة أمان.

هذا المستند هو **خطة الخروج من هذه الحالة بالترتيب الصحيح**.

---

## 1. مبادئ حاكمة لكل خطوة تحت (اقرأها قبل التنفيذ)

- **مفيش rewrite شامل لمراجع v1.** الحل هو شيم واحد صغير فى `state.js`، مش تعديل 100+ سطر متفرق فى `mockup_studio.html`.
- **Commit بعد كل خطوة تنجح، مش بعد كل الخطوات.** لو خطوة كسرت حاجة، الرجوع لازم يكون بثانية واحدة (`git checkout`)، مش بمحاولة تذكر يدوي.
- **مفيش سكريبت Python جديد يلمس `mockup_studio.html` (156K حرف) قبل ما يكون فيه commit حديث.** التعديل المطلوب هنا صغير وبسيط بما يكفي للتعديل اليدوي المباشر فى أي محرر نصوص.
- **كل فحص "تم" لازم يكون نتيجة فعلية من Terminal/Console/Browser، مش افتراض أو "المفروض يشتغل".**

---

## 2. خطوات التنفيذ — بالترتيب، بدون تخطي

### Step 0 — فكّ قفل git (ملف `nul`)

```powershell
Remove-Item -LiteralPath "\\?\$($PWD.Path)\nul" -Force
```
لو فشلت:
```powershell
cmd /c del "\\.\$($PWD.Path)\nul"
```
بعدها أضف لـ `.gitignore` (اعمل الملف لو غير موجود):
```
nul
```
**نجاح الخطوة =** `git status` بيشتغل من غير أي error.

---

### Step 1 — Checkpoint فوري (حتى وهي حالة مكسورة)

```powershell
git add -A
git commit -m "WIP checkpoint: pre-recovery state (known broken — do not deploy)"
```
**نجاح الخطوة =** `git log -1` بيوريك الـ commit ده.

---

### Step 2 — تأكيد حالة `<script type="module">` فى آخر commit حقيقي

```powershell
git show HEAD:app/templates/mockup_studio.html | Select-String 'type="module"'
```
ده **معلوماتي بس** — النتيجة (موجود أو غير موجود) بتتعالج فى Step 4 بغض النظر عن قيمتها.

---

### Step 3 — استبدال الـ patch الناقص بالشيم الكامل

**(أ) فى `app/static/js/mockup-studio/state.js`** — تأكد من وجود هذا الكود بالكامل (أضفه لو ناقص):

```js
import { currentFrame } from './frames.js';

// ⚠️ TEMPORARY COMPATIBILITY SHIM — يُحذف بعد Step 9D
// الهدف: legacy script (v1 shape) يقرأ/يكتب على نفس v2 singleton مباشرة
Object.defineProperty(state, 'canvas', {
  get() {
    const f = currentFrame();
    if (!f) return { width: 1600, height: 1200 };
    return new Proxy(f, {
      get(t, p) { return (p === 'width' || p === 'height') ? t[p] : undefined; },
      set(t, p, v) { if (p === 'width' || p === 'height') t[p] = v; return true; }
    });
  },
  set(val) {
    const f = currentFrame();
    if (f && val) { f.width = val.width; f.height = val.height; }
  }
});

['bgGradient', 'bgLayer', 'bgNoise', 'bgBlur',
 'shadowScene', 'shadowScenePosition', 'shadowSceneStrength', 'vfx']
  .forEach(prop => {
    Object.defineProperty(state, prop, {
      get() { const f = currentFrame(); return f ? f[prop] : null; },
      set(v) { const f = currentFrame(); if (f) f[prop] = v; }
    });
  });
```

**(ب) فى `app/templates/mockup_studio.html`** — دوّر على الـ patch الناقص الحالي (شكله تقريبًا):
```js
const state = window.state;
if (state && state.frames && state.frames.length > 0) {
  const f = state.frames[0];
  if (f.bgGradient === undefined) f.bgGradient = null;
  // ...
}
```
واستبدله بالكامل بسطر واحد بس:
```js
const state = window.state;
```
**عدّله يدويًا فى محرر النصوص مباشرة — لا سكريبت Python.**

**نجاح الخطوة =** الكود فى (أ) موجود حرفيًا فى `state.js`، والسطر فى (ب) بقى سطر واحد بدون أي defaults إضافية تحته.

---

### Step 4 — تأكيد ترتيب الـ `<script>` tags

تأكد إن الـ HTML فيه الترتيب ده بالضبط (الـ module الأول، الـ legacy بعده بـ `defer`):
```html
<script type="module" src="{{ url_for('static', filename='js/mockup-studio/main.js') }}"></script>
<script defer src="...">  <!-- الـ legacy script -->
```
لو Step 2 أكّد غياب `type="module"` خالص، ضيفه دلوقتي بنفس الموضع ده.

**نجاح الخطوة =**
```powershell
Select-String -Path app\templates\mockup_studio.html -Pattern 'type="module"'
```
بيرجّع نتيجة واحدة على الأقل.

---

### Step 5 — اختبار براوزر حقيقي (الفحص الحاسم)

1. شغّل السيرفر، افتح الصفحة فى براوزر حقيقي.
2. **Console:** صفر errors عند التحميل. لو ظهر `TypeError` على `state.canvas` أو أي حقل من التسعة — رجع لـ Step 3، الشيم مش متطبّق صحيح.
3. من Console:
   ```js
   groupSelectedLayers();
   ```
   الكانفاس لازم يتحرك/يتغيّر بصريًا **فورًا بدون reload**.
4. جرّب يدويًا: Drag لطبقة، Resize، Crop، Multi-select Align — الأربعة دول بالتحديد (بيعدّوا على حدود module↔legacy الهشة).

**نجاح الخطوة =** الأربع تفاعلات شغالة، صفر console errors.

---

### Step 6 — Checkpoint نهائي بعد التأكد

```powershell
git add -A
git commit -m "Fix: dual-state resolved via Proxy shim in state.js; module script tag confirmed"
```

---

## 3. ⛔ ممنوعات قطعية خلال التنفيذ

- ممنوع أي rewrite شامل لمراجع v1 (`state.canvas.width` → `currentFrame().width` فى كل مكان).
- ممنوع تشغيل سكريبت Python جديد على `mockup_studio.html` قبل commit حديث.
- ممنوع الانتقال لـ Step 9B (`transform.js`) من `ARCHITECTURE_OVERHAUL_PLAN.md` قبل ما Step 5 هنا ينجح بالكامل.

---

## 4. بعد الاستقرار — الرجوع للخطة الأصلية

بعد Step 6، الرجوع يكون لنقطة Step 9B (`transform.js`) فى `ARCHITECTURE_OVERHAUL_PLAN.md` كما هي — بدون تعديل فى نطاقها. التصنيفات والقرارات المتفق عليها (snap كـ pure function، `bakeCrop` فى `layers.js`، دمج `_enterTextEdit`/`_exitTextEdit`/`_textLayerHTML` فى `ui/text-layer.js`، عدم تأجيل `renderLayerEl`/`applyLayerVisuals` لـ legacy) تفضل سارية كما اتفقنا عليها.

> **TODO مسجّل:** الشيم فى `state.js` (Step 3-أ) مؤقت — يُحذف بالكامل بعد ما الـ legacy script يتحول لـ v2 native فى Step 9D.
