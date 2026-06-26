// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Constants
//
// Single source of truth for all preset data and numeric thresholds.
// Pure data — zero logic, zero DOM access, zero side-effects.
//
// Extraction step 1 of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Gradients (12) ──────────────────────────────────────────────────────────
export const GRADIENTS = [
  { name: 'Noir',   value: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' },
  { name: 'Cyber',  value: 'linear-gradient(135deg, #2d1b4e 0%, #6b1d8a 50%, #1a0033 100%)' },
  { name: 'Sunset', value: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 30%, #ff8e3c 70%, #ffc371 100%)' },
  { name: 'Ocean',  value: 'linear-gradient(135deg, #0093e9 0%, #80d0c7 100%)' },
  { name: 'MeshA',  value: 'radial-gradient(circle at 20% 20%, #ff006e 0%, transparent 50%), radial-gradient(circle at 80% 80%, #3a86ff 0%, transparent 50%), radial-gradient(circle at 50% 50%, #8338ec 0%, transparent 50%), #0a0a1a' },
  { name: 'MeshB',  value: 'radial-gradient(circle at 30% 30%, #f72585 0%, transparent 60%), radial-gradient(circle at 70% 70%, #4cc9f0 0%, transparent 60%), #1a0033' },
  { name: 'Wine',   value: 'linear-gradient(135deg, #2c0a14 0%, #4a0d1e 50%, #6f1430 100%)' },
  { name: 'Forest', value: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)' },
  { name: 'Bone',   value: '#ede5d3' },
  { name: 'Coal',   value: '#000000' },
  { name: 'Cream',  value: '#f5e9d3' },
  { name: 'Dawn',   value: 'linear-gradient(135deg, #fceabb 0%, #f8b500 100%)' },
];

// ─── Canvas Size Presets ─────────────────────────────────────────────────────
// `value` is the <option> value string; `width`/`height` are pre-parsed numbers
// so callers don't need to split('x').map(Number) every time.
export const CANVAS_PRESETS = [
  { label: 'Custom',             value: 'custom',    width: 0,    height: 0 },
  { label: 'Desktop 1920×1080',  value: '1920x1080', width: 1920, height: 1080 },
  { label: 'HD 1280×720',        value: '1280x720',  width: 1280, height: 720 },
  { label: 'Social 1200×628',    value: '1200x628',  width: 1200, height: 628 },
  { label: 'Square 1080×1080',   value: '1080x1080', width: 1080, height: 1080 },
  { label: 'Story 1080×1920',    value: '1080x1920', width: 1080, height: 1920 },
  { label: 'iPhone 828×1792',    value: '828x1792',  width: 828,  height: 1792 },
  { label: 'QHD 2560×1440',      value: '2560x1440', width: 2560, height: 1440 },
  { label: '4K 3840×2160',       value: '3840x2160', width: 3840, height: 2160 },
];

// ─── Device Skins (list only — HTML templates live in frameHTML in render.js) ──
export const DEVICE_SKINS = ['browser', 'phone', 'laptop', 'tablet', 'none'];

// ─── Drop Shadow Effect Presets (SSOT) ───────────────────────────────────────
// This is the single source of truth for shadow preset values.
// SHADOW_PRESETS (CSS string form) is derived from this, not hand-written,
// so the Appearance chips and the Effects panel can never drift apart.
export const DROP_SHADOW_PRESETS = {
  none: { offsetX: 0, offsetY: 0,  blur: 0,   color: '#000000' },
  sm:   { offsetX: 0, offsetY: 4,  blur: 8,   color: '#0000002e' },  // alpha ≈ .18
  md:   { offsetX: 0, offsetY: 10, blur: 24,  color: '#00000047' },  // alpha ≈ .28
  lg:   { offsetX: 0, offsetY: 20, blur: 50,  color: '#00000061' },  // alpha ≈ .38
  xl:   { offsetX: 0, offsetY: 40, blur: 100, color: '#0000007a' },  // alpha ≈ .48
};

// SHADOW_PRESETS — derived CSS filter strings (no hand-written duplicate)
export const SHADOW_PRESETS = Object.fromEntries(
  Object.entries(DROP_SHADOW_PRESETS).map(([key, p]) => [
    key,
    (p.blur === 0 && p.offsetY === 0)
      ? 'none'
      : `drop-shadow(${p.offsetX}px ${p.offsetY}px ${p.blur}px ${p.color})`,
  ])
);

// ─── Style Presets ───────────────────────────────────────────────────────────
export const STYLE_PRESET_KEYS = [
  'default', 'glass_light', 'glass_dark',
  'liquid_glass', 'inset_light', 'inset_dark',
  'outline', 'border',
];

export const STYLE_PRESETS = {
  default: {
    background: '', border: '', backdropFilter: '', WebkitBackdropFilter: '', boxShadow: '',
  },
  glass_light: {
    background: 'rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.35)',
    backdropFilter: 'blur(22px) saturate(160%)',
    WebkitBackdropFilter: 'blur(22px) saturate(160%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)',
  },
  glass_dark: {
    background: 'rgba(20,22,28,0.42)',
    border: '1px solid rgba(255,255,255,0.12)',
    backdropFilter: 'blur(22px) saturate(160%)',
    WebkitBackdropFilter: 'blur(22px) saturate(160%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
  },
  liquid_glass: {
    background: 'linear-gradient(135deg, rgba(255,180,90,0.45), rgba(255,90,140,0.35), rgba(100,140,255,0.45))',
    border: '1px solid rgba(255,255,255,0.3)',
    backdropFilter: 'blur(30px) saturate(200%)',
    WebkitBackdropFilter: 'blur(30px) saturate(200%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
  },
  inset_light: {
    background: 'rgba(245,245,247,0.95)',
    border: '1px solid rgba(0,0,0,0.06)',
    backdropFilter: '', WebkitBackdropFilter: '',
    boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.12)',
  },
  inset_dark: {
    background: 'rgba(28,30,36,0.95)',
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: '', WebkitBackdropFilter: '',
    boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.55)',
  },
  outline: {
    background: 'transparent',
    border: '2px solid rgba(255,255,255,0.55)',
    backdropFilter: '', WebkitBackdropFilter: '',
    boxShadow: '',
  },
  border: {
    background: 'transparent',
    border: '8px solid rgba(255,255,255,0.9)',
    backdropFilter: '', WebkitBackdropFilter: '',
    boxShadow: '',
  },
};

// ─── Border Corner Presets ───────────────────────────────────────────────────
export const BORDER_PRESETS = { sharp: 0, curved: 12, round: 36 };

// ─── Shadow Scene Options (frame-level) ──────────────────────────────────────
export const SHADOW_SCENE_OPTIONS = [
  { value: 'none',   label: 'None' },
  { value: 'shadow', label: 'Soft Shadow' },
  { value: 'shapes', label: 'Abstract Shapes' },
];

// ─── VFX Options (frame-level) ───────────────────────────────────────────────
export const VFX_OPTIONS = [
  { value: 'none',       label: 'None' },
  { value: 'vignette',   label: 'Vignette' },
  { value: 'grain',      label: 'Film Grain' },
  { value: 'chromatic',  label: 'Chromatic Aberration' },
  { value: 'tilt_shift', label: 'Tilt-Shift' },
];

// ─── Numeric Constants ───────────────────────────────────────────────────────
export const SNAP_THRESHOLD    = 6;                // px — snap-to-layer distance
export const ZOOM_MIN          = 0.05;             // min zoom level
export const ZOOM_MAX          = 4;                // max zoom level
export const DEFAULT_ZOOM      = 0.4;             // initial / reset zoom
export const FRAME_PADDING     = 200;             // workspace padding around frames
export const MIN_LAYER_SIZE    = { w: 40, h: 30 }; // minimum resize dimensions
export const DEFAULT_SHAPE_SIZE = 200;            // default shape size on click-create
export const DEFAULT_TEXT_SIZE  = { w: 300, h: 60 }; // default text layer size on click-create
