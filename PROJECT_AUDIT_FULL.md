# PROJECT AUDIT FULL DUMP

## 1. JS Modules

### C:\tmp\mockup-studio\app\static\js\mockup-studio\assets.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Asset Loading
//
// Fetches available images and fonts from the Flask API and populates
// state.availableImages / state.availableFonts for the UI pickers.
//
// Dependencies:
//   - state (singleton)
//   - renderBgImagePicker, renderLayerControls (via window â€” legacy)
//
// Extraction step 10B of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';

// â”€â”€â”€ loadImages â€” fetch available images from /api/images â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function loadImages() {
  try {
    const r = await fetch('/mockup-studio/api/images');
    const json = await r.json();
    state.availableImages = json.images || [];
  } catch (e) {
    console.error('Failed to load images', e);
    state.availableImages = [];
  }
  window.renderBgImagePicker();
  window.renderLayerControls();
}

// â”€â”€â”€ loadFonts â€” fetch available fonts from /api/fonts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function loadFonts() {
  try {
    const r = await fetch('/mockup-studio/api/fonts');
    const json = await r.json();
    state.availableFonts = json.fonts || [];
  } catch (e) {
    console.error('Failed to load fonts', e);
    state.availableFonts = [];
  }
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\canvas-fx.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Canvas FX (Noise, Scene, VFX)
//
// Pure-rendering helpers used by renderCanvas. No DOM state, no side-effects.
// Each function is self-contained and can be unit-tested in isolation.
//
// Dependencies: none.
//
// Extraction step 10D of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

let _NOISE_DATAURL_CACHE = null;

export function _noiseDataUrl() {
  if (_NOISE_DATAURL_CACHE) return _NOISE_DATAURL_CACHE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>
    <rect width="100%" height="100%" filter="url(#n)" opacity="0.85"/></svg>`;
  _NOISE_DATAURL_CACHE = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  return _NOISE_DATAURL_CACHE;
}

export function _sceneDataUrl(kind) {
  if (kind === 'shadow') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200">
      <defs>
        <radialGradient id="g1" cx="80%" cy="20%" r="55%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="g2" cx="15%" cy="85%" r="60%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g1)"/>
      <rect width="100%" height="100%" fill="url(#g2)"/></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  if (kind === 'shapes') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200">
      <defs>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="40"/></filter>
      </defs>
      <g filter="url(#sh)" fill="#000" fill-opacity="0.5">
        <circle cx="220" cy="260" r="180"/>
        <rect x="1100" y="180" width="320" height="320" rx="40" transform="rotate(18 1260 340)"/>
        <ellipse cx="900" cy="950" rx="280" ry="180"/>
      </g></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  return '';
}

export function _applyVfxStyle(el, kind) {
  el.style.background = '';
  el.style.backgroundImage = '';
  el.style.boxShadow = '';
  el.style.mixBlendMode = '';
  el.style.opacity = '1';
  if (kind === 'vignette') {
    el.style.background = 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.85) 130%)';
  } else if (kind === 'grain') {
    el.style.backgroundImage = `url("${_noiseDataUrl()}")`;
    el.style.opacity = '0.35';
    el.style.mixBlendMode = 'overlay';
  } else if (kind === 'chromatic') {
    el.style.boxShadow = 'inset 4px 0 0 rgba(255,0,90,0.18), inset -4px 0 0 rgba(0,200,255,0.18)';
  } else if (kind === 'tilt_shift') {
    el.style.background = 'linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.35) 100%)';
  }
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\canvas-utils.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Canvas Utilities
//
// _captureThumbnail, withFullSizeCanvas, snapshotCanvasElement.
// Used by the export pipeline and the draft thumbnail capture.
//
// Dependencies:
//   - state (singleton)
//   - renderCanvas â€” via window.*(legacy, not yet extracted)
//   - updateCanvasSelection â€” via window.* (transform module)
//   - htmlToImage â€” global (loaded from CDN)
//
// Extraction step 3a of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';

export async function _captureThumbnail() {
  try {
    const canvas = document.getElementById('canvas');
    if (!canvas) return null;
    return await new Promise((resolve) => {
      withFullSizeCanvas(async (live) => {
        const snap = await snapshotCanvasElement(live);
        const targetW = 240;
        const targetH = Math.round(snap.height * (targetW / snap.width));
        const off = document.createElement('canvas');
        off.width = targetW; off.height = targetH;
        const ctx = off.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(snap, 0, 0, targetW, targetH);
        resolve(off.toDataURL('image/png'));
      }).catch(() => resolve(null));
    });
  } catch (e) {
    console.warn('thumb capture failed', e);
    return null;
  }
}

export async function withFullSizeCanvas(fn) {
  const canvas = document.getElementById('canvas');
  const outer = document.getElementById('canvasOuter');
  const origZoom = state.zoom;
  const origFit = state.fitToWindow;
  const wasSelected = state.selectedId;
  const wasCropMode = state.cropMode;
  const wasCropTarget = state.cropTargetId;

  state.selectedId = null;
  state.cropMode = false;
  state.cropTargetId = null;
  state.zoom = 1;
  state.fitToWindow = false;
  outer.style.width = state.canvas.width + 'px';
  outer.style.height = state.canvas.height + 'px';
  canvas.style.transform = 'scale(1)';
  window.updateCanvasSelection();
  await new Promise(r => requestAnimationFrame(r));

  try {
    return await fn(canvas);
  } finally {
    state.selectedId = wasSelected;
    state.cropMode = wasCropMode;
    state.cropTargetId = wasCropTarget;
    state.zoom = origZoom;
    state.fitToWindow = origFit;
    window.renderCanvas();
  }
}

export async function snapshotCanvasElement(canvas) {
  return await htmlToImage.toCanvas(canvas, {
    width: state.canvas.width,
    height: state.canvas.height,
    pixelRatio: 1,
    cacheBust: true,
    backgroundColor: null,
    canvasWidth: state.canvas.width,
    canvasHeight: state.canvas.height,
  });
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\capabilities.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Capability System
//
// Determines which features and UI controls are available for a given layer
// based on its type (text, shape, frame, group).
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function getLayerCapabilities(layer) {
  if (!layer) return {};

  const isText    = !!layer.textLayer;
  const isShape   = !!layer.shapeType;
  const isGroup   = !!layer.isGroup;
  const isFrame   = !isText && !isShape && !isGroup; // legacy image/device layer
  const shape     = layer.shapeType || '';

  const caps = {
    fill:           false,
    stroke:         false,
    cornerRadius:   false,
    perCornerRadius:false,
    cropMode:       false,
    shadow:         false,
    opacity:        true,
    typography:     false,
    deviceSkin:     false,
    imagePicker:    false,
    resize:         true,
  };

  if (isGroup) {
    // Groups: only opacity (effective) + resize of bounding box
    caps.opacity = true;
    caps.resize  = true;
  } else if (isText) {
    caps.typography   = true;
    caps.fill         = true;  // = text color
    caps.shadow       = true;
    caps.opacity      = true;
  } else if (isShape) {
    if (shape === 'line') {
      // Line: stroke-only, no fill, no shadow, no radius
      caps.stroke  = true;
      caps.shadow  = false;
    } else {
      caps.fill    = true;
      caps.stroke  = true;
      caps.shadow  = true;
      if (shape === 'rectangle') {
        caps.cornerRadius    = true;
        caps.perCornerRadius = true;
      } else if (shape === 'triangle') {
        caps.cornerRadius = true;   // vertex radius (master slider only)
      }
      // circle: no radius controls
    }
  } else if (isFrame) {
    // Legacy image / device-skin layer
    caps.fill        = true;   // style presets act as fill
    caps.stroke      = true;
    caps.cornerRadius    = true;
    caps.perCornerRadius = true;
    caps.cropMode    = true;
    caps.deviceSkin  = true;
    caps.imagePicker = true;
    caps.shadow      = true;
    caps.opacity     = true;
  }

  return caps;
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\constants.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Constants
//
// Single source of truth for all preset data and numeric thresholds.
// Pure data â€” zero logic, zero DOM access, zero side-effects.
//
// Extraction step 1 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

// â”€â”€â”€ Gradients (12) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

// â”€â”€â”€ Canvas Size Presets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// `value` is the <option> value string; `width`/`height` are pre-parsed numbers
// so callers don't need to split('x').map(Number) every time.
export const CANVAS_PRESETS = [
  { label: 'Custom',             value: 'custom',    width: 0,    height: 0 },
  { label: 'Desktop 1920أ—1080',  value: '1920x1080', width: 1920, height: 1080 },
  { label: 'HD 1280أ—720',        value: '1280x720',  width: 1280, height: 720 },
  { label: 'Social 1200أ—628',    value: '1200x628',  width: 1200, height: 628 },
  { label: 'Square 1080أ—1080',   value: '1080x1080', width: 1080, height: 1080 },
  { label: 'Story 1080أ—1920',    value: '1080x1920', width: 1080, height: 1920 },
  { label: 'iPhone 828أ—1792',    value: '828x1792',  width: 828,  height: 1792 },
  { label: 'QHD 2560أ—1440',      value: '2560x1440', width: 2560, height: 1440 },
  { label: '4K 3840أ—2160',       value: '3840x2160', width: 3840, height: 2160 },
];

// â”€â”€â”€ Device Skins (list only â€” HTML templates live in frameHTML in render.js) â”€â”€
export const DEVICE_SKINS = ['browser', 'phone', 'laptop', 'tablet', 'none'];

// â”€â”€â”€ Drop Shadow Effect Presets (SSOT) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// This is the single source of truth for shadow preset values.
// SHADOW_PRESETS (CSS string form) is derived from this, not hand-written,
// so the Appearance chips and the Effects panel can never drift apart.
export const DROP_SHADOW_PRESETS = {
  none: { offsetX: 0, offsetY: 0,  blur: 0,   color: '#000000' },
  sm:   { offsetX: 0, offsetY: 4,  blur: 8,   color: '#0000002e' },  // alpha â‰ˆ .18
  md:   { offsetX: 0, offsetY: 10, blur: 24,  color: '#00000047' },  // alpha â‰ˆ .28
  lg:   { offsetX: 0, offsetY: 20, blur: 50,  color: '#00000061' },  // alpha â‰ˆ .38
  xl:   { offsetX: 0, offsetY: 40, blur: 100, color: '#0000007a' },  // alpha â‰ˆ .48
};

// SHADOW_PRESETS â€” derived CSS filter strings (no hand-written duplicate)
export const SHADOW_PRESETS = Object.fromEntries(
  Object.entries(DROP_SHADOW_PRESETS).map(([key, p]) => [
    key,
    (p.blur === 0 && p.offsetY === 0)
      ? 'none'
      : `drop-shadow(${p.offsetX}px ${p.offsetY}px ${p.blur}px ${p.color})`,
  ])
);

// â”€â”€â”€ Style Presets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

// â”€â”€â”€ Border Corner Presets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const BORDER_PRESETS = { sharp: 0, curved: 12, round: 36 };

// â”€â”€â”€ Shadow Scene Options (frame-level) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const SHADOW_SCENE_OPTIONS = [
  { value: 'none',   label: 'None' },
  { value: 'shadow', label: 'Soft Shadow' },
  { value: 'shapes', label: 'Abstract Shapes' },
];

// â”€â”€â”€ VFX Options (frame-level) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const VFX_OPTIONS = [
  { value: 'none',       label: 'None' },
  { value: 'vignette',   label: 'Vignette' },
  { value: 'grain',      label: 'Film Grain' },
  { value: 'chromatic',  label: 'Chromatic Aberration' },
  { value: 'tilt_shift', label: 'Tilt-Shift' },
];

// â”€â”€â”€ Numeric Constants â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const SNAP_THRESHOLD    = 6;                // px â€” snap-to-layer distance
export const ZOOM_MIN          = 0.05;             // min zoom level
export const ZOOM_MAX          = 4;                // max zoom level
export const DEFAULT_ZOOM      = 0.4;             // initial / reset zoom
export const FRAME_PADDING     = 200;             // workspace padding around frames
export const MIN_LAYER_SIZE    = { w: 40, h: 30 }; // minimum resize dimensions
export const DEFAULT_SHAPE_SIZE = 200;            // default shape size on click-create
export const DEFAULT_TEXT_SIZE  = { w: 300, h: 60 }; // default text layer size on click-create
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\drafts.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Drafts & Persistence
//
// API helpers for saving/loading drafts and folders.  The UI rendering
// (renderDraftsTree, renderFolderPicker) stays in the legacy <script>
// for now because it depends on draftStore, _esc,_applyCanvasState,
// and other tightly-coupled legacy globals.
//
// Dependencies:
//   - window._serializeCanvasState (legacy)
//   - window._captureThumbnail (legacy)
//   - window._applyCanvasState (legacy)
//   - window.renderAll (bridge from render.js)
//
// Extraction step 10A of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

// â”€â”€â”€ _api â€” fetch wrapper for /mockup-studio/api â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function _api(method, path, body) {
  const opts = { method, headers: {} };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const r = await fetch('/mockup-studio/api' + path, opts);
  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`${method} ${path} â†’ ${r.status}: ${txt}`);
  }
  return r.json();
}

// â”€â”€â”€ loadDraftIndex â€” fetch folders + drafts list â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function loadDraftIndex() {
  const store = window.draftStore;
  if (!store) return;
  try {
    const data = await _api('GET', '/folders');
    store.folders = data.folders || [];
    store.drafts  = data.drafts || [];
  } catch (e) {
    console.error('loadDraftIndex failed', e);
    store.folders = [];
    store.drafts = [];
  }
  window.renderDraftsTree();
  window.renderFolderPicker();
}

// â”€â”€â”€ loadDraftById â€” load a draft into the canvas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function loadDraftById(id) {
  const store = window.draftStore;
  if (!store) return;
  try {
    const full = await _api('GET', '/drafts/' + id);
    window._applyCanvasState(full.state);
    store.currentDraftId = full.id;
    store.currentName = full.name;
    store.currentFolderId = full.folder_id || null;
    const nm = document.getElementById('currentDraftName');
    if (nm) nm.value = full.name;
  } catch (e) {
    console.error('loadDraftById failed', e);
  }
}

// â”€â”€â”€ saveCurrentAsDraft â€” save current canvas state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function saveCurrentAsDraft() {
  const store = window.draftStore;
  if (!store) return;
  const nameEl = document.getElementById('currentDraftName');
  const name = (nameEl ? nameEl.value : '') || store.currentName || 'Untitled';
  const folderPick = document.getElementById('draftFolderPick');
  const folderId = folderPick ? (parseInt(folderPick.value, 10) || null) : store.currentFolderId;

  const state = window._serializeCanvasState ? window._serializeCanvasState() : window.state;
  const thumbnail = window._captureThumbnail ? await window._captureThumbnail() : null;

  const body = { name, state };
  if (store.currentDraftId) body.id = store.currentDraftId;
  if (folderId) body.folder_id = folderId;
  if (thumbnail) body.thumbnail = thumbnail;

  try {
    const result = await _api('POST', '/drafts', body);
    store.currentDraftId = result.id;
    store.currentName = name;
    store.currentFolderId = folderId;
    await loadDraftIndex();
  } catch (e) {
    console.error('saveCurrentAsDraft failed', e);
  }
}

// â”€â”€â”€ createFolder â€” create a new folder â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function createFolder() {
  const name = prompt('Folder name:');
  if (!name || !name.trim()) return;
  try {
    await _api('POST', '/folders', { name: name.trim() });
    await loadDraftIndex();
  } catch (e) {
    console.error('createFolder failed', e);
  }
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\export.js

`javascript
import { state } from './state.js';
import { clearSelection } from './selection.js';

export async function exportAllFrames() {
  const btn = document.getElementById('exportBtn');
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = 'Preparing...';
  btn.disabled = true;

  try {
    clearSelection();
    window.renderAll();

    // Give the DOM a moment to settle
    await new Promise(r => setTimeout(r, 100));

    // Wait for fonts if any
    if (document.fonts) await document.fonts.ready;

    // Use a high scale for retina quality export
    const scale = state.exportScale || 2;

    for (let i = 0; i < state.frames.length; i++) {
      const frame = state.frames[i];
      btn.textContent = `Exporting ${i+1}/${state.frames.length}...`;
      const el = document.getElementById(frame.id);
      if (!el) continue;

      let dataUrl;
      try {
        if (window.htmlToImage) {
          const w = frame.width;
          const h = frame.height;
          dataUrl = await window.htmlToImage.toPng(el, {
            pixelRatio: scale,
            width: w,
            height: h,
            style: { transform: 'none' },
            filter: node => {
              if (node.classList && (
                  node.classList.contains('handle') ||
                  node.classList.contains('crop-handle') ||
                  node.classList.contains('layer-outline') ||
                  node.classList.contains('frame-label')
              )) return false;
              return true;
            }
          });
        }
      } catch (err) {
        console.error('htmlToImage failed for frame', frame.id, err);
      }

      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        const safeName = (frame.name || `frame_${i+1}`).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        a.download = `${safeName}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      // Small delay between frames
      await new Promise(r => setTimeout(r, 300));
    }

    btn.textContent = 'âœ“ Exported';
  } catch (err) {
    console.error('Export error:', err);
    alert('Export failed:\\n' + err.message);
    btn.textContent = 'Try again';
  } finally {
    setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2000);
  }
}

export function initExport() {
  const btn = document.getElementById('exportBtn');
  if (btn) btn.addEventListener('click', exportAllFrames);
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\frames.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Frames (Artboards)
//
// Frame CRUD, currentFrame(), upgradeStateToV2 migration helper.
//
// Dependencies:
//   - state (singleton from state.js)
//   - selection: clearSelection (from selection.js)
//   - history: saveHistorySnapshot (from history.js)
//   - window.* bridge: renderAll, saveHistorySnapshot, GRADIENTS (still in legacy)
//
// Extraction step 6 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';
import { saveHistorySnapshot } from './history.js';

export function ensureInitialFrame() {
  if (!state.frames || state.frames.length === 0) {
    state.frames = [{
      id: 'f1',
      width: 1600,
      height: 1200,
      bgGradient: 'linear-gradient(135deg,#1a1a2e,#16213e)',
      bgLayer: null,
      bgNoise: 0,
      bgBlur: 0,
      shadowScene: 'none',
      shadowSceneStrength: 50,
      shadowScenePosition: 'underlay',
      vfx: 'none',
    }];
    state.selectedFrameId = 'f1';
  }
}

// â”€â”€â”€ currentFrame() â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Returns the currently selected frame, or the first frame, or a default
// placeholder when no frames exist.

export function currentFrame() {
  const f = state.frames.find(f => f.id === state.selectedFrameId) || state.frames[0];
  if (f) return f;
  // No frames exist â€” return a default (not stored in state)
  return {
    id: null, name: 'Untitled',
    x: 0, y: 0, width: 1600, height: 1200,
    bgGradient: null, bgLayer: null,
    bgNoise: 0, bgBlur: 0,
    shadowScene: 'none', shadowScenePosition: 'underlay', shadowSceneStrength: 50,
    vfx: 'none', clipContent: true,
  };
}

// â”€â”€â”€ upgradeStateToV2() â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Migrate v1 (single canvas) â†’ v2 (viewport + frames).

export function upgradeStateToV2(old) {
  // Migrate v1 (single canvas) â†’ v2 (viewport + frames)
  const w = old.canvas ? old.canvas.width : 1600;
  const h = old.canvas ? old.canvas.height : 1200;
  return {
    schema_version: 2,
    viewport: { panX: 0, panY: 0, zoom: old.zoom || 0.4 },
    frames: [{
      id: 'frame_1', name: 'Frame 1',
      x: 0, y: 0, width: w, height: h,
      bgGradient: old.bgGradient || null,
      bgLayer: old.bgLayer || null,
      bgNoise: old.bgNoise || 0,
      bgBlur: old.bgBlur || 0,
      shadowScene: old.shadowScene || 'none',
      shadowScenePosition: old.shadowScenePosition || 'underlay',
      shadowSceneStrength: old.shadowSceneStrength || 50,
      vfx: old.vfx || 'none',
      clipContent: true,
    }],
    layers: (old.layers || []).map(l => ({ ...l, frameId: 'frame_1' })),
    selectedId: null,
    selectedIds: [],
    selectedFrameId: 'frame_1',
    availableImages: old.availableImages || [],
    availableFonts: old.availableFonts || [],
    activeTool: old.activeTool || 'SELECT_MOVE',
    zoom: old.viewport ? old.viewport.zoom : (old.zoom || 0.4),
    fitToWindow: old.fitToWindow !== false,
    cropMode: false,
    cropTargetId: null,
    cropSnapshot: null,
    exportScale: old.exportScale || 1,
    history: { past: [], future: [] },
    clipboard: null,
  };
}

// â”€â”€â”€ Background helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function setGradientBg(value) {
  saveHistorySnapshot();
  currentFrame().bgGradient = value;
  currentFrame().bgLayer = null;  // image bg removed when gradient picked
  if (state.selectedId === 'BG') window.clearSelection();
  window.renderAll();
  // Stage 19h â€” no bg image, hide the resolution-match button.
  const mb = document.getElementById('matchBgResBtn');
  if (mb) mb.style.display = 'none';
}

export function setImageBg(url) {
  saveHistorySnapshot();
  // Create or replace the bg layer. Default sized to canvas, centered.
  currentFrame().bgLayer = {
    image: url,
    x: 0,
    y: 0,
    width: currentFrame().width,
    height: currentFrame().height,
    rotate: 0,
    scale: 1,
  };
  // Don't clear gradient â€” it shows through transparent areas if the
  // user shrinks the bg image. That's a feature, not a bug.
  window.renderAll();
  // Stage 19h â€” refresh the "Match BG resolution" hint with the
  // image's true natural size so the user knows what they'll get.
  _updateMatchBgResButton();
}

// â”€â”€â”€ Stage 19h â€” Match BG resolution helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//
// The canvas defaults to 1600أ—1200 but the user often drops in 4K
// (3840أ—2160) or higher screenshots. object-fit:cover then shrinks
// the bg to fit the canvas, losing ~75% of source pixels â€” hence
// "looks weaker than the actual file" (user report 2026-05-28).
//
// This button surfaces the source's natural dimensions and, on
// click, bumps the canvas to match so the bg renders 1:1.

function _updateMatchBgResButton() {
  const btn = document.getElementById('matchBgResBtn');
  const hint = document.getElementById('matchBgResHint');
  if (!btn || !hint) return;
  if (!currentFrame().bgLayer || !currentFrame().bgLayer.image) {
    btn.style.display = 'none';
    return;
  }
  // Probe the image's natural dims by loading it off-DOM. Videos
  // skip this since the canvas is sized for stills, not playback.
  const url = currentFrame().bgLayer.image;
  if (/\.(mp4|webm|mov|m4v)$/i.test(url) || url.startsWith('data:video/')) {
    btn.style.display = 'none';
    return;
  }
  const probe = new Image();
  probe.onload = () => {
    btn.style.display = '';
    hint.textContent = `Match BG resolution (${probe.naturalWidth}أ—${probe.naturalHeight})`;
  };
  probe.onerror = () => { btn.style.display = 'none'; };
  probe.src = url;
}

// â”€â”€â”€ Auto-upgrade on load â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function autoUpgradeState() {
  if (!state.schema_version || state.schema_version < 2) {
    const upgraded = upgradeStateToV2(state);
    Object.assign(state, upgraded);
  }
}

// â”€â”€â”€ Cleanup stale Group geometry from old drafts (idempotent) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { cleanupStaleGroupBounds } from './layers.js';

export function cleanupGroupsOnLoad() {
  cleanupStaleGroupBounds(state);
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\history.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” History (Undo / Redo)
//
// Snapshot-based undo/redo: takes a deep clone of the relevant state slices
// (viewport, frames, layers, selectedFrameId) and restores them on undo/redo.
//
// No dependency on any other module except`state` â€” fully isolated logic.
// The `clearSelection()` and `renderAll()` calls use `window.*` explicitly
// because those functions still live in the legacy <script>. Once they are
// extracted to selection.js and render.js respectively, the `window.`
// prefix will be replaced with proper imports.
//
// Extraction step 3 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';

const MAX_HISTORY = 50;

function _snapshot() {
  return {
    viewport: JSON.parse(JSON.stringify(state.viewport)),
    frames: JSON.parse(JSON.stringify(state.frames)),
    layers: JSON.parse(JSON.stringify(state.layers)),
    selectedFrameId: state.selectedFrameId,
  };
}

export function saveHistorySnapshot() {
  if (state.history.past.length > MAX_HISTORY) state.history.past.shift();
  state.history.past.push(_snapshot());
  state.history.future = [];
}

export function undo() {
  if (state.history.past.length === 0) return;
  state.history.future.push(_snapshot());
  const previous = state.history.past.pop();
  Object.assign(state, previous);
  // window.* bridge â€” clearSelection & renderAll still in legacy <script>
  window.clearSelection();
  window.renderAll();
}

export function redo() {
  if (state.history.future.length === 0) return;
  state.history.past.push(_snapshot());
  const next = state.history.future.pop();
  Object.assign(state, next);
  // window.* bridge â€” clearSelection & renderAll still in legacy <script>
  window.clearSelection();
  window.renderAll();
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\layers.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Layers
//
// CRUD (create/delete/duplicate), group/ungroup, z-order, lock/visibility,
// capabilities matrix, and auto-naming.
//
// Dependencies:
//   - state (singleton from state.js)
//   - selection: getSelectedIds, selectLayer, clearSelection (from selection.js)
//   - history: saveHistorySnapshot (from history.js)
//   - window.* bridge: newId, currentFrame, renderAll, renderCanvas,
//     renderLayerList, renderLayerControls (still in legacy <script>)
//
// Extraction step 5 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';
import { getSelectedIds, selectLayer, clearSelection } from './selection.js';
import { saveHistorySnapshot } from './history.js';

// â”€â”€â”€ Capabilities matrix â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function getLayerCapabilities(layer) {
  if (!layer) return {};
  const kind = layer.textLayer ? 'text' : layer.isGroup ? 'group' : layer.image ? 'image' : (layer.shapeType ? 'shape' : 'frame');
  const shape = layer.shapeType;

  const caps = {
    fill: kind === 'shape' && shape !== 'line',
    fillOpacity: kind === 'shape' && shape !== 'line',
    strokeWidth: kind === 'shape',
    strokeColor: kind === 'shape',
    cornerRadius: kind === 'shape' && shape === 'rectangle',
    perCornerRadius: kind === 'shape' && shape === 'rectangle',
    vertexRadius: kind === 'shape' && shape === 'triangle',
    resizeHandleStyle: (kind === 'shape' && shape === 'line') ? 'endpoints' : '8-point',
    cropMode: kind === 'image' || kind === 'frame',
    shadow: kind !== 'group',
    opacity: kind !== 'group',
    effects: kind !== 'group',
    textEdit: kind === 'text',
    textFill: kind === 'text',
    textStroke: false,
    textFont: kind === 'text',
    deviceSkin: kind === 'image' || (kind === 'frame' && !layer.shapeType),
  };
  return caps;
}

// â”€â”€â”€ Group cleanup (migration helper) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function cleanupStaleGroupBounds(st) {
  st.layers.forEach(layer => {
    if (layer.isGroup) {
      delete layer.x;
      delete layer.y;
      delete layer.width;
      delete layer.height;
      delete layer.rotate;
      delete layer.scale;
    }
  });
}

// â”€â”€â”€ Group / Ungroup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function groupSelectedLayers() {
  const ids = getSelectedIds().filter(id => id !== 'BG');
  if (ids.length < 2) return;
  saveHistorySnapshot();

  const groupId = window.newId();
  const firstChild = state.layers.find(l => l.id === ids[0]);

  const groupLayer = {
    id: groupId,
    name: 'Group',
    isGroup: true,
    frameId: firstChild ? firstChild.frameId : state.selectedFrameId,
    groupId: null,
    locked: false,
    hidden: false,
    z: 0,
    expanded: true,
  };

  ids.forEach(id => {
    const layer = state.layers.find(l => l.id === id);
    if (layer) layer.groupId = groupId;
  });

  state.layers.push(groupLayer);
  selectLayer(groupId);
  window.renderAll();
}

export function ungroupSelectedLayers() {
  const ids = getSelectedIds().filter(id => id !== 'BG');
  if (ids.length === 0) return;
  saveHistorySnapshot();

  let newSelection = [];
  ids.forEach(id => {
    const layer = state.layers.find(l => l.id === id);
    if (!layer) return;
    if (layer.isGroup) {
      state.layers.forEach(child => {
        if (child.groupId === id) {
          child.groupId = null;
          newSelection.push(child.id);
        }
      });
      state.layers = state.layers.filter(l => l.id !== id);
    } else if (layer.groupId) {
      layer.groupId = null;
      newSelection.push(layer.id);
    }
  });

  state.selectedIds = newSelection;
  state.selectedId = newSelection[0] || null;
  window.renderAll();
}

export function createGroupFromSelection() {
  if (!state.selectedIds || state.selectedIds.length === 0) return;
  const selectedLayers = state.layers.filter(l => state.selectedIds.includes(l.id));
  if (selectedLayers.length === 0) return;

  const groupId = window.newId();
  const groupLayer = {
    id: groupId,
    isGroup: true,
    groupName: 'Group',
    expanded: true,
    groupId: null,
    z: state.layers.length + 1,
    locked: false,
    hidden: false,
    name: '',
    frameId: state.selectedFrameId,
  };

  selectedLayers.forEach(l => { l.groupId = groupId; });
  state.layers.push(groupLayer);
  selectLayer(groupId);
  window.renderAll();
}

export function ungroupLayer(groupId) {
  const group = state.layers.find(l => l.id === groupId);
  if (!group || !group.isGroup) return;

  saveHistorySnapshot();

  state.layers.forEach(l => {
    if (l.groupId === groupId) {
      l.groupId = group.groupId;
    }
  });

  state.layers = state.layers.filter(l => l.id !== groupId);
  if (state.selectedId === groupId) clearSelection();
  if (state.selectedIds) state.selectedIds = state.selectedIds.filter(x => x !== groupId);

  window.renderAll();
}

export function frameSelection() {
  if (!state.selectedIds || state.selectedIds.length === 0) return;
  const selectedLayers = state.layers.filter(l => state.selectedIds.includes(l.id));
  if (selectedLayers.length === 0) return;

  saveHistorySnapshot();

  const groupId = window.newId();
  const groupLayer = {
    id: groupId,
    isGroup: true,
    groupName: 'Frame',
    expanded: true,
    groupId: null,
    z: state.layers.length + 1,
    locked: false,
    hidden: false,
    name: '',
    frameId: state.selectedFrameId,
  };

  selectedLayers.forEach(l => { l.groupId = groupId; });
  state.layers.push(groupLayer);
  selectLayer(groupId);
  window.renderAll();
}

// â”€â”€â”€ CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function addLayer() {
  saveHistorySnapshot();
  const id = window.newId();
  const w = Math.round(window.currentFrame().width *0.4);
  const h = Math.round(window.currentFrame().height* 0.5);
  state.layers.push({
    id, deviceSkin: 'browser', image: null,
    x: Math.round((window.currentFrame().width - w) / 2),
    y: Math.round((window.currentFrame().height - h) / 2),
    rotate: 0, scale: 1, width: w, height: h,
    z: state.layers.length + 1,
    locked: false,
    radius: 0, shadow: 'none', style: 'default',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    radiusCorners: null, borderWidth: 0, borderColor: '#000000', imageBox: null,
    opacity: 100, textLayer: false, text: '',
    fontFamily: 'Inter', fontWeight: '400', fontSize: 16,
    lineHeight: 1.5, letterSpacing: 0, textAlign: 'left', verticalAlign: 'top',
    fillColor: '#ffffff', fillOpacity: 100, fillVisible: true, fillType: 'solid',
    effects: [], hidden: false, name: '',
  });
  selectLayer(id);
  window.renderAll();
}

export function deleteLayer(id) {
  if (id === 'BG') return;
  saveHistorySnapshot();
  state.layers = state.layers.filter(l => l.id !== id);
  if (state.selectedId === id) clearSelection();
  if (state.selectedIds) state.selectedIds = state.selectedIds.filter(x => x !== id);
  window.renderAll();
}

export function duplicateLayer(id) {
  const src = state.layers.find(l => l.id === id);
  if (!src) return;
  saveHistorySnapshot();

  if (src.isGroup) {
    const newGroupId = window.newId();

    function duplicateChildren(groupId, newParentId) {
      state.layers
        .filter(l => l.groupId === groupId)
        .forEach(child => {
          const copy = { ...child, id: window.newId(), groupId: newParentId, z: state.layers.length + 1 };
          copy.crop = { ...(child.crop || { top: 0, right: 0, bottom: 0, left: 0 }) };
          copy.imageBox = child.imageBox ? { ...child.imageBox } : null;
          copy.radiusCorners = child.radiusCorners ? { ...child.radiusCorners } : null;
          copy.effects = Array.isArray(child.effects) ? child.effects.map(fx => ({ ...fx })) : [];
          state.layers.push(copy);
          if (child.isGroup) duplicateChildren(child.id, copy.id);
        });
    }
    duplicateChildren(src.id, newGroupId);

    const copy = { ...src, id: newGroupId, z: state.layers.length + 1 };
    state.layers.push(copy);
    selectLayer(newGroupId);
  } else {
    const copy = { ...src, id: window.newId(), x: src.x + 40, y: src.y + 40, z: state.layers.length + 1 };
    copy.crop = { ...(src.crop || { top: 0, right: 0, bottom: 0, left: 0 }) };
    copy.imageBox = src.imageBox ? { ...src.imageBox } : null;
    copy.radiusCorners = src.radiusCorners ? { ...src.radiusCorners } : null;
    copy.effects = Array.isArray(src.effects) ? src.effects.map(fx => ({ ...fx })) : [];
    state.layers.push(copy);
    selectLayer(copy.id);
  }

  window.renderAll();
}

// â”€â”€â”€ Z-order â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function bringToFront(id) {
  saveHistorySnapshot();
  const l = state.layers.find(x => x.id === id);
  if (!l) return;
  state.layers.sort((a, b) => a.z - b.z);
  state.layers = state.layers.filter(x => x.id !== id);
  state.layers.push(l);
  state.layers.forEach((x, i) => x.z = i + 1);
  window.renderAll();
}

export function sendToBack(id) {
  saveHistorySnapshot();
  const l = state.layers.find(x => x.id === id);
  if (!l) return;
  state.layers.sort((a, b) => a.z - b.z);
  state.layers = state.layers.filter(x => x.id !== id);
  state.layers.unshift(l);
  state.layers.forEach((x, i) => x.z = i + 1);
  window.renderAll();
}

export function moveLayerZ(id, dir) {
  saveHistorySnapshot();
  const idx = state.layers.findIndex(l => l.id === id);
  if (idx < 0) return;
  const swap = idx + dir;
  if (swap < 0 || swap >= state.layers.length) return;
  [state.layers[idx], state.layers[swap]] = [state.layers[swap], state.layers[idx]];
  state.layers.forEach((l, i) => l.z = i + 1);
  window.renderAll();
}

export function moveLayerToFront(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  const maxZ = Math.max(...state.layers.map(l => l.z));
  layer.z = maxZ + 1;
  state.layers.sort((a, b) => a.z - b.z).forEach((l, i) => l.z = i + 1);
  window.renderAll();
}

export function moveLayerToBack(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  const minZ = Math.min(...state.layers.map(l => l.z));
  layer.z = minZ - 1;
  state.layers.sort((a, b) => a.z - b.z).forEach((l, i) => l.z = i + 1);
  window.renderAll();
}

// â”€â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function selectedLayerObj() {
  if (state.selectedId === 'BG') return window.currentFrame().bgLayer;
  return state.layers.find(l => l.id === state.selectedId) || null;
}

export function isLayerLocked(id) {
  if (id === 'BG') return false;
  const l = state.layers.find(x => x.id === id);
  return l ? !!l.locked : false;
}

export function centerLayer(id) {
  const l = id === 'BG' ? window.currentFrame().bgLayer : state.layers.find(x => x.id === id);
  if (!l) return;
  saveHistorySnapshot();
  l.x = Math.round((window.currentFrame().width - l.width) / 2);
  l.y = Math.round((window.currentFrame().height - l.height) / 2);
  window.renderAll();
}

export function _autoName(layer) {
  if (layer.isGroup) return layer.groupName || 'Group';
  if (layer.textLayer) return 'Text آ· "' + (layer.text || '').substring(0, 12) + '"';
  if (layer.shapeType) return layer.shapeType.charAt(0).toUpperCase() + layer.shapeType.slice(1);
  return (layer.deviceSkin || 'Layer') + ' آ· L' + layer.id.slice(1);
}

export function renameLayer(id) {
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  const item = document.querySelector(`.layer-item[data-id="${id}"] .layer-name`);
  if (!item) return;

  const currentName = layer.name || _autoName(layer);
  item.innerHTML = '';
  const input = document.createElement('input');
  input.className = 'layer-rename-input';
  input.value = currentName;
  input.style.width = Math.max(60, currentName.length * 7 + 10) + 'px';
  item.appendChild(input);
  input.focus();
  input.select();

  const commit = () => {
    saveHistorySnapshot();
    const val = input.value.trim();
    layer.name = (val === currentName) ? layer.name : val;
    window.renderLayerList();
  };
  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
    if (e.key === 'Escape') { e.preventDefault(); input.value = ''; input.blur(); }
  });
}

export function toggleLayerLock(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  layer.locked = !layer.locked;
  window.renderAll();
}

export function toggleLayerVisibility(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  layer.hidden = !layer.hidden;
  window.renderCanvas();
  window.renderLayerList();
}

export function addShape(shapeType) {
  saveHistorySnapshot();
  const id = window.newId();
  const w = Math.round(window.currentFrame().width * 0.2);
  const h = (shapeType === 'line') ? 4 : w;
  
  state.layers.push({
    id, deviceSkin: 'none', image: null,
    shapeType: shapeType, // 'rectangle', 'circle', 'triangle', 'line'
    x: Math.round((window.currentFrame().width - w) / 2),
    y: Math.round((window.currentFrame().height - h) / 2),
    rotate: 0, scale: 1, width: w, height: h,
    z: state.layers.length + 1,
    locked: false,
    radius: (shapeType === 'circle') ? w / 2 : 0,
    shadow: 'none', style: 'default',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    radiusCorners: null, borderWidth: 2, borderColor: '#000000', imageBox: null,
    opacity: 100, textLayer: false, text: '',
    fontFamily: 'Inter', fontWeight: '400', fontSize: 16,
    lineHeight: 1.5, letterSpacing: 0, textAlign: 'left', verticalAlign: 'top',
    fillColor: '#cfcfd6', fillOpacity: 100, fillVisible: true, fillType: 'solid',
    effects: [], hidden: false, name: shapeType.charAt(0).toUpperCase() + shapeType.slice(1),
  });
  selectLayer(id);
  window.renderAll();
}

export function addTextLayer() {
  saveHistorySnapshot();
  const id = window.newId();
  const w = Math.round(window.currentFrame().width * 0.4);
  const h = 60;
  
  state.layers.push({
    id, deviceSkin: 'none', image: null,
    x: Math.round((window.currentFrame().width - w) / 2),
    y: Math.round((window.currentFrame().height - h) / 2),
    rotate: 0, scale: 1, width: w, height: h,
    z: state.layers.length + 1,
    locked: false,
    radius: 0, shadow: 'none', style: 'none',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    radiusCorners: null, borderWidth: 0, borderColor: '#000000', imageBox: null,
    opacity: 100, textLayer: true, text: 'Double click to edit',
    fontFamily: 'Inter', fontWeight: '400', fontSize: 48,
    lineHeight: 1.2, letterSpacing: 0, textAlign: 'center', verticalAlign: 'middle',
    fillColor: '#1d1d1f', fillOpacity: 100, fillVisible: true, fillType: 'solid',
    effects: [], hidden: false, name: 'Text Layer',
  });
  selectLayer(id);
  window.renderAll();
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\main.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Main entry point
//
// During the modular refactor, this file bridges ES module exports to the
// legacy inline <script> by assigning them onto`window`. The legacy script
// (which is NOT a module yet) reads them as plain globals.
//
// This bridge will be removed once the legacy script itself is converted
// to ES modules (step 8+ of the refactor).
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import {
  GRADIENTS,
  CANVAS_PRESETS,
  DEVICE_SKINS,
  DROP_SHADOW_PRESETS,
  SHADOW_PRESETS,
  STYLE_PRESET_KEYS,
  STYLE_PRESETS,
  BORDER_PRESETS,
  SHADOW_SCENE_OPTIONS,
  VFX_OPTIONS,
  SNAP_THRESHOLD,
  ZOOM_MIN,
  ZOOM_MAX,
  DEFAULT_ZOOM,
  FRAME_PADDING,
  MIN_LAYER_SIZE,
  DEFAULT_SHAPE_SIZE,
  DEFAULT_TEXT_SIZE,
} from './constants.js';

import { state, SCHEMA_VERSION } from './state.js';
import { saveHistorySnapshot, undo, redo } from './history.js';
import {
  addSelectLayer,
  clearSelection,
  getSelectedIds,
  getTransformTargets,
  getLayerBounds,
  getSelectionBounds,
  selectLayer,
} from './selection.js';
import {
  cleanupStaleGroupBounds,
  groupSelectedLayers,
  ungroupSelectedLayers,
  createGroupFromSelection,
  ungroupLayer,
  frameSelection,
  addLayer,
  addShape,
  addTextLayer,
  deleteLayer,
  duplicateLayer,
  bringToFront,
  sendToBack,
  moveLayerZ,
  moveLayerToFront,
  moveLayerToBack,
  selectedLayerObj,
  isLayerLocked,
  centerLayer,
  _autoName,
  renameLayer,
  toggleLayerLock,
  toggleLayerVisibility,
} from './layers.js';
import {
  currentFrame,
  upgradeStateToV2,
  setGradientBg,
  setImageBg,
  autoUpgradeState,
  cleanupGroupsOnLoad,
  ensureInitialFrame,
} from './frames.js';
import {
  composeTransform,
  fitZoom,
  setZoom,
  updateZoomTransform,
  getCanvasBrightness,
  isVideoSrc,
  mediaTag,
  syncInputs,
  renderAll,
} from './render.js';
import {
  renderLayerEl,
  applyLayerVisuals,
  _textLayerHTML,
  _shapeLayerHTML,
  frameHTML,
} from './render-layer.js';
import {
  showPopup,
  hidePopup,
  closeAllPopups,
  isPopupOpen,
  getOpenPopupId,
} from './ui/popups.js';
import {
  showContextMenu,
  hideContextMenu,
  initContextMenu,
} from './ui/context-menu.js';
import { _enterTextEdit,_exitTextEdit } from './ui/text-layer.js';
import {
  startDrag,
  attachResizeHandles,
  enterCropMode,
  exitCropMode,
  attachCropHandles,
  bakeCrop,
  updateSelectedLayerStage,
  updateCanvasSelection,
  computeSnap,
} from './transform.js';
import { _esc } from './utils.js';
import {_serializeCanvasState, _applyCanvasState,_syncCanvasFxInputs } from './state-io.js';
import { _noiseDataUrl,_sceneDataUrl, _applyVfxStyle } from './canvas-fx.js';
import {_updateMatchBgResButton, renderGradientGrid, _resizeLayerToMedia,_buildPickerThumb, renderBgImagePicker, renderLayerControls, _wireCanvasFxControls } from './ui/panel.js';
import { renderCanvas, renderLayerList } from './render-canvas.js';
import {_captureThumbnail, withFullSizeCanvas, snapshotCanvasElement } from './canvas-utils.js';
import {
  _api,
  loadDraftIndex,
  loadDraftById,
  saveCurrentAsDraft,
  createFolder,
} from './drafts.js';
import { loadImages, loadFonts } from './assets.js';
import { getLayerCapabilities } from './capabilities.js';

ensureInitialFrame();

// â”€â”€â”€ ID generator â€” shared across modules and boot script â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// layers.js, context-menu.js, etc. call window.newId() at runtime to get
// unique layer IDs. Defined here (in the first module that executes) so it
// is available the moment any module function is invoked.
let _nextId = 1;
export function newId() { return `L${_nextId++}`; }

// Bridge: expose all module exports as globals for the boot <script type="module">.

// Because BOTH scripts are type="module", the browser executes them in document
// order â€” main.js first, then the inline boot script. This guarantees
// window.state, window.GRADIENTS, window.newId, etc. are ready before boot runs.
Object.assign(window, {
  newId,
  GRADIENTS,
  CANVAS_PRESETS,
  DEVICE_SKINS,
  DROP_SHADOW_PRESETS,
  SHADOW_PRESETS,
  STYLE_PRESET_KEYS,
  STYLE_PRESETS,
  BORDER_PRESETS,
  SHADOW_SCENE_OPTIONS,
  VFX_OPTIONS,
  SNAP_THRESHOLD,
  ZOOM_MIN,
  ZOOM_MAX,
  DEFAULT_ZOOM,
  FRAME_PADDING,
  MIN_LAYER_SIZE,
  DEFAULT_SHAPE_SIZE,
  DEFAULT_TEXT_SIZE,
  state,
  SCHEMA_VERSION,
  saveHistorySnapshot,
  undo,
  redo,
  addSelectLayer,
  clearSelection,
  getSelectedIds,
  getTransformTargets,
  getLayerBounds,
  getSelectionBounds,
  selectLayer,
  getLayerCapabilities,
  cleanupStaleGroupBounds,
  groupSelectedLayers,
  ungroupSelectedLayers,
  createGroupFromSelection,
  ungroupLayer,
  frameSelection,
  addLayer,
  addShape,
  addTextLayer,
  deleteLayer,
  duplicateLayer,
  bringToFront,
  sendToBack,
  moveLayerZ,
  moveLayerToFront,
  moveLayerToBack,
  selectedLayerObj,
  isLayerLocked,
  centerLayer,
  _autoName,
  renameLayer,
  toggleLayerLock,
  toggleLayerVisibility,
  currentFrame,
  upgradeStateToV2,
  setGradientBg,
  setImageBg,
  autoUpgradeState,
  cleanupGroupsOnLoad,
  showPopup,
  hidePopup,
  closeAllPopups,
  isPopupOpen,
  getOpenPopupId,
  showContextMenu,
  hideContextMenu,
  initContextMenu,
  composeTransform,
  fitZoom,
  setZoom,
  updateZoomTransform,
  getCanvasBrightness,
  isVideoSrc,
  mediaTag,
  syncInputs,
  renderAll,
  renderLayerEl,
  applyLayerVisuals,
  _textLayerHTML,
  _shapeLayerHTML,
  frameHTML,
  startDrag,
  attachResizeHandles,
  enterCropMode,
  exitCropMode,
  attachCropHandles,
  bakeCrop,
  updateSelectedLayerStage,
  updateCanvasSelection,
  computeSnap,
  _enterTextEdit,
  _exitTextEdit,
  _api,
  loadDraftIndex,
  loadDraftById,
  saveCurrentAsDraft,
  createFolder,
  loadImages,
  loadFonts,
  _esc,
  _serializeCanvasState,
  _applyCanvasState,
  _syncCanvasFxInputs,
  _noiseDataUrl,
  _sceneDataUrl,
  _applyVfxStyle,
  _updateMatchBgResButton,
  renderGradientGrid,
  _resizeLayerToMedia,
  _buildPickerThumb,
  renderBgImagePicker,
  renderLayerControls,
  _wireCanvasFxControls,
  renderCanvas,
  renderLayerList,
  _captureThumbnail,
  withFullSizeCanvas,
  snapshotCanvasElement,
});
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\render-canvas.js

`javascript
import { state } from './state.js';
import { _esc } from './utils.js';

export function renderCanvas() {
  const viewportEl = document.getElementById('canvasViewport');
  const outer = document.getElementById('canvasOuter');
  if (!outer) return;

  // We are rendering an infinite canvas.
  // The outer wrapper gets the pan/zoom transforms.
  // Note: We need a large conceptual size for the pan bounds, or we just transform outer directly.
  outer.style.transformOrigin = '0 0';
  outer.style.transform = `translate(${state.viewport.panX}px, ${state.viewport.panY}px) scale(${state.viewport.zoom})`;
  outer.style.width = '0px'; // Dimensions don't restrict children
  outer.style.height = '0px';

  // Empty the outer container first
  outer.innerHTML = '';

  const empty = document.getElementById('emptyHint');
  if (empty) empty.style.display = (state.frames.length === 0) ? 'block' : 'none';

  // Render each frame
  state.frames.forEach(frame => {
    const fContainer = document.createElement('div');
    fContainer.className = 'frame-container' + (state.selectedFrameId === frame.id ? ' active' : '');
    fContainer.id = frame.id;
    fContainer.style.left = frame.x + 'px';
    fContainer.style.top = frame.y + 'px';
    fContainer.style.width = frame.width + 'px';
    fContainer.style.height = frame.height + 'px';
    fContainer.style.background = frame.bgGradient || '#0a0a0c';
    if (!frame.clipContent) fContainer.style.overflow = 'visible';

    // Frame Label
    const fLabel = document.createElement('div');
    fLabel.className = 'frame-label';
    fLabel.textContent = frame.name || 'Frame';
    fContainer.appendChild(fLabel);

    // Frame FX Overlays
    if (frame.bgNoise > 0) {
      const fx = document.createElement('div');
      fx.className = 'canvas-bg-fx';
      fx.style.opacity = (frame.bgNoise / 100).toFixed(2);
      fx.style.backgroundImage = `url("${window._noiseDataUrl ? window._noiseDataUrl() : ''}")`;
      fx.style.backgroundRepeat = 'repeat';
      fx.style.zIndex = '1';
      fContainer.appendChild(fx);
    }

    if (frame.shadowScene && frame.shadowScene !== 'none') {
      const sc = document.createElement('div');
      sc.className = 'canvas-scene-overlay';
      sc.style.opacity = (frame.shadowSceneStrength / 100).toFixed(2);
      sc.style.backgroundImage = `url("${window._sceneDataUrl ? window._sceneDataUrl(frame.shadowScene) : ''}")`;
      sc.style.backgroundSize = 'cover';
      sc.style.backgroundPosition = 'center';
      sc.style.zIndex = frame.shadowScenePosition === 'overlay' ? '999' : '1';
      fContainer.appendChild(sc);
    }

    if (frame.vfx && frame.vfx !== 'none') {
      const vx = document.createElement('div');
      vx.className = 'canvas-vfx-overlay';
      vx.style.zIndex = '1000';
      if (window._applyVfxStyle) window._applyVfxStyle(vx, frame.vfx);
      fContainer.appendChild(vx);
    }

    // BG Layer
    if (frame.bgLayer) {
      fContainer.appendChild(window.renderLayerEl({ ...frame.bgLayer, id: 'BG_' + frame.id, deviceSkin: 'bg', z: 0 }, true));
    }

    // Regular Layers for this frame
    const frameLayers = state.layers.filter(l => l.frameId === frame.id);
    frameLayers.forEach(layer => {
      fContainer.appendChild(window.renderLayerEl(layer, false));
    });

    outer.appendChild(fContainer);
  });

  const dimChip = document.getElementById('dimChip');
  if (dimChip) {
    if (state.frames.length === 1) {
      dimChip.textContent = `${state.frames[0].width}أ—${state.frames[0].height}`;
    } else {
      dimChip.textContent = `${state.frames.length} frames`;
    }
  }

  const zoomChip = document.getElementById('zoomChip');
  if (zoomChip) zoomChip.textContent = Math.round(state.viewport.zoom * 100) + '%';
}

export function renderLayerList() {
  const list = document.getElementById('layerList');
  if (!list) return;
  list.innerHTML = '';

  if (state.frames.length === 0) {
    list.innerHTML = '<div class="empty-layers">no layers yet</div>';
    return;
  }

  // Group layers by frame
  state.frames.forEach(frame => {
    // Frame header
    const fHeader = document.createElement('div');
    fHeader.className = 'frame-list-header';
    fHeader.style.cssText = 'padding: 8px 12px; font-weight: 600; font-size: 11px; color: var(--ink-2); display: flex; align-items: center; cursor: pointer;';
    fHeader.textContent = `â—° ${frame.name || 'Frame'}`;
    fHeader.onclick = () => {
      state.selectedFrameId = frame.id;
      window.clearSelection();
    };
    if (state.selectedFrameId === frame.id && !state.selectedIds?.length && !state.selectedId) {
      fHeader.style.color = 'var(--accent-strong)';
    }
    list.appendChild(fHeader);

    // BG Layer
    if (frame.bgLayer) {
      const bgItem = document.createElement('div');
      bgItem.className = 'layer-item bg-layer' + (state.selectedId === 'BG_' + frame.id ? ' active' : '');
      bgItem.innerHTML = `
        <div class="layer-thumb" style="background-image:url('${frame.bgLayer.image}')"></div>
        <div class="layer-meta">
          <div class="layer-name">background</div>
          <div class="layer-frame">x:${frame.bgLayer.x} y:${frame.bgLayer.y} آ· z0</div>
        </div>
        <div class="layer-actions">
          <button class="layer-btn" data-act="bg-clear" title="Switch to gradient">âœ•</button>
        </div>
      `;
      bgItem.onclick = (e) => {
        if (e.target.dataset.act === 'bg-clear') {
          frame.bgLayer = null;
          if (state.selectedId === 'BG_' + frame.id) state.selectedId = null;
          window.renderAll();
          return;
        }
        window.selectLayer('BG_' + frame.id);
      };
      list.appendChild(bgItem);
    }

    const frameLayers = state.layers.filter(l => l.frameId === frame.id);
    [...frameLayers].sort((a, b) => b.z - a.z).forEach(layer => {
      const item = document.createElement('div');
      const isSelected = (state.selectedIds && state.selectedIds.includes(layer.id)) || state.selectedId === layer.id;
      item.className = 'layer-item' + (isSelected ? ' active' : '');

      // Determine icon and display name
      let icon = 'â—°';
      if (layer.isGroup)           icon = 'â–¤';
      else if (layer.textLayer)    icon = 'T';
      else if (layer.shapeType === 'rectangle') icon = 'â–¢';
      else if (layer.shapeType === 'circle')    icon = 'â—‹';
      else if (layer.shapeType === 'triangle')  icon = 'â–³';
      else if (layer.shapeType === 'line')      icon = 'â”€';
      else if (layer.image)        icon = 'âٹ‍';

      const displayName = layer.name || layer.deviceSkin || (layer.textLayer ? 'Text' : 'Layer');
      const thumbStyle = layer.image ? `style="background-image:url('${layer.image}')"` : '';

      item.innerHTML = `
        <div class="layer-thumb" ${thumbStyle}>${layer.image ? '' : `<span style="font-size:12px;line-height:1">${icon}</span>`}</div>
        <div class="layer-meta">
          <div class="layer-name">${_esc(displayName)} ${layer.locked ? 'ًں”’' : ''} ${layer.hidden ? 'ًں‘پ' : ''}</div>
          <div class="layer-frame">${layer.x},${layer.y} آ· ${layer.width}أ—${layer.height}</div>
        </div>
        <div class="layer-actions">
          <button class="layer-btn" data-act="up" title="Bring forward">â–²</button>
          <button class="layer-btn" data-act="down" title="Send back">â–¼</button>
          <button class="layer-btn danger" data-act="del" title="Delete">âœ•</button>
        </div>
      `;
      item.onclick = (e) => {
        const act = e.target.dataset.act;
        if (act === 'up') window.moveLayerZ(layer.id, +1);
        else if (act === 'down') window.moveLayerZ(layer.id, -1);
        else if (act === 'del') window.deleteLayer(layer.id);
        else window.selectLayer(layer.id, e.shiftKey || e.metaKey);
        e.stopPropagation();
      };
      list.appendChild(item);
    });
  });
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\render-layer.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Layer Rendering
//
// DOM factory for layer elements on the canvas.  Each layer is a
// <div class="layer-stage"> whose position is set via CSS transform.
// Inside it, a <div class="layer-content"> holds the actual visual
// (frame chrome + media, shape, or text) and carries clip-path,
// border-radius, and STYLE preset styling â€” so resize/crop handles
// (siblings of content) are never clipped.
//
// Dependencies:
//   - state (singleton)
//   - composeTransform, mediaTag, syncInputs (render helpers)
//   - SHADOW_PRESETS, STYLE_PRESETS (constants)
//   - getLayerBounds, selectLayer (selection)
//   - isLayerLocked (layers)
//   - saveHistorySnapshot (history)
//   - currentFrame (frames)
//   - startDrag, attachResizeHandles (transform)
//
// Window bridges (temporary â€” will become proper imports in later steps):
//   - window.newId           â€” ID generator (legacy)
//   - window._enterTextEdit  â€” text editing (â†’ ui/text-layer.js in Step 9C)
//   - window.deleteLayer     â€” layer deletion (legacy bridge)
//   - window.renderAll       â€” full re-render orchestrator
//
// Extraction step 9A of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';
import { composeTransform, mediaTag } from './render.js';
import { SHADOW_PRESETS, STYLE_PRESETS } from './constants.js';
import { getLayerBounds, selectLayer } from './selection.js';
import { isLayerLocked } from './layers.js';
import { saveHistorySnapshot } from './history.js';
import { currentFrame } from './frames.js';
import { startDrag, attachResizeHandles } from './transform.js';

// â”€â”€â”€ _textLayerHTML â€” inline text layer markup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function _textLayerHTML(layer) {
  const textColor = layer.fillColor || '#1d1d1f';
  // Text background via textBgColor + textBgOpacity
  const bgOpacity = (layer.textBgOpacity != null ? layer.textBgOpacity : 0) / 100;
  const bgColor = bgOpacity > 0 && layer.textBgColor
    ? layer.textBgColor + Math.round(bgOpacity * 255).toString(16).padStart(2, '0')
    : 'transparent';
  const st = [
    `font-family:${layer.fontFamily || 'Inter'},system-ui`,
    `font-weight:${layer.fontWeight || '400'}`,
    `font-size:${layer.fontSize || 16}px`,
    `line-height:${layer.lineHeight || 1.5}`,
    `letter-spacing:${layer.letterSpacing || 0}px`,
    `text-align:${layer.textAlign || 'left'}`,
    `display:flex`,
    `align-items:${layer.verticalAlign === 'middle' ? 'center' : layer.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start'}`,
    `justify-content:${layer.textAlign === 'center' ? 'center' : layer.textAlign === 'right' ? 'flex-end' : 'flex-start'}`,
    `width:100%`,
    `height:100%`,
    `padding:12px`,
    `box-sizing:border-box`,
    `overflow-wrap:break-word`,
    `word-break:break-word`,
    `white-space:pre-wrap`,
    `color:${textColor}`,
    `background:${bgColor}`,
  ].join(';');
  const txt = (layer.text || 'Type here').replace(/</g, '&lt;');
  return `<div style="${st}">${txt}</div>`;
}

// â”€â”€â”€ _shapeLayerHTML â€” shape layer markup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function _shapeLayerHTML(layer) {
  const fillColor = layer.fillColor || '#3B82F6';
  const fillOpacity = layer.fillOpacity != null ? layer.fillOpacity / 100 : 1;
  const alpha = Math.round(fillOpacity * 255).toString(16).padStart(2, '0');
  const fill = fillColor + (fillOpacity < 1 ? alpha : '');
  const shapeType = layer.shapeType || 'rectangle';

  let shapeHTML = '';
  switch (shapeType) {
    case 'circle':
      shapeHTML = `<div style="width:100%;height:100%;border-radius:50%;background:${fill}"></div>`;
      break;
    case 'line':
      // Line: drawn as a bar, stroke only (fill irrelevant per matrix)
      shapeHTML = `<div style="width:100%;height:4px;background:${layer.borderColor||'#1d1d1f'};position:absolute;top:50%;transform:translateY(-50%)"></div>`;
      break;
    case 'triangle': {
      const vr = layer.radius || 0;
      // Use clip-path polygon for triangle with optional vertex radius
      const clipStyle = vr > 0
        ? `clip-path:polygon(50% 0%,100% 100%,0% 100%);border-radius:${vr}px`
        : `clip-path:polygon(50% 0%,100% 100%,0% 100%)`;
      shapeHTML = `<div style="width:100%;height:100%;background:${fill};${clipStyle}"></div>`;
      break;
    }
    case 'rectangle':
    default:
      shapeHTML = `<div style="width:100%;height:100%;background:${fill}"></div>`;
      break;
  }

  return `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;position:relative">${shapeHTML}</div>`;
}

// â”€â”€â”€ frameHTML â€” device-skin wrapper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function frameHTML(layer) {
  const img = mediaTag(layer.image);
  switch (layer.deviceSkin) {
    case 'bg':
      return `<div class="fr-bg">${img}</div>`;
    case 'browser':
      return `<div class="fr-browser" style="width:100%;height:100%">
        <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>
          <span class="url">https://yoursite.com</span></div>
        <div class="body" style="height:calc(100% - 36px)">${img}</div>
      </div>`;
    case 'phone':
      return `<div class="fr-phone" style="width:100%;height:100%">
        <div class="notch"></div>
        <div class="screen">${img}</div>
      </div>`;
    case 'laptop':
      return `<div class="fr-laptop">
        <div class="screen" style="height:calc(100% - 16px)">
          <div class="content" style="width:100%;height:100%">${img}</div>
        </div>
        <div class="base"></div>
      </div>`;
    case 'tablet':
      return `<div class="fr-tablet" style="width:100%;height:100%">
        <div class="screen">${img}</div>
      </div>`;
    case 'none':
    default:
      return `<div class="fr-none">${img}</div>`;
  }
}

// â”€â”€â”€ applyLayerVisuals â€” CSS application on .layer-content â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//
// Applies clip-path (crop), border-radius, STYLE preset, border stroke,
// shadow, opacity, fill colour, and imageBox positioning to the content
// element inside a layer-stage.  Shadow stays on the stage itself so
// it follows the alpha mask of the clipped+rounded content.

export function applyLayerVisuals(stage, layer) {
  // Clipped visuals live on `.layer-content` (child of stage), NOT on
  // stage itself. Handles are siblings of content so they escape the
  // clip-path and stay visible after the user crops.
  const content = stage.querySelector('.layer-content');
  const target = content || stage;   // graceful fallback

  // Shadow stays on the stage so it surrounds the clipped+rounded
  // content shape correctly (drop-shadow follows alpha mask).
  // Stage 20 â€” compose effects from layer.effects array.
  let filterStr = layer.shadow && layer.shadow !== 'none' ? (SHADOW_PRESETS[layer.shadow] || 'none') : '';
  if (layer.effects && layer.effects.length) {
    for (const fx of layer.effects) {
      if (fx.enabled !== false && fx.type === 'drop-shadow') {
        const x = fx.offsetX || 0;
        const y = fx.offsetY || 4;
        const b = fx.blur || 12;
        const c = fx.color || '#00000040';
        filterStr += (filterStr ? ' ' : '') + `drop-shadow(${x}px ${y}px ${b}px ${c})`;
      }
    }
  }
  stage.style.filter = filterStr || 'none';

  // border-radius on content â†’ clips frame chrome + media + bg.
  // Per-corner radii via layer.radiusCorners (default null = use
  // the master `layer.radius` for all four corners).
  const master = Math.max(0, Math.min(400, parseInt(layer.radius, 10) || 0));
  const rc = layer.radiusCorners;
  if (rc && (rc.tl || rc.tr || rc.br || rc.bl)) {
    const tl = Math.max(0, Math.min(400, parseInt(rc.tl, 10) || 0));
    const tr = Math.max(0, Math.min(400, parseInt(rc.tr, 10) || 0));
    const br = Math.max(0, Math.min(400, parseInt(rc.br, 10) || 0));
    const bl = Math.max(0, Math.min(400, parseInt(rc.bl, 10) || 0));
    target.style.borderRadius = `${tl}px ${tr}px ${br}px ${bl}px`;
  } else {
    target.style.borderRadius = master + 'px';
  }
  target.style.overflow = (master > 0 || (rc && (rc.tl || rc.tr || rc.br || rc.bl))) ? 'hidden' : '';

  // STYLE preset CSS bundle on content (so the background gets clipped
  // with the rest, not bleeding through).
  const preset = STYLE_PRESETS[layer.style] || STYLE_PRESETS.default;
  for (const [prop, val] of Object.entries(preset)) {
    target.style[prop] = val;
  }

  // Border stroke.  'solid' uses inset box-shadow (geometry-neutral).
  // Dashed / dotted fall back to a real CSS border.
  const bw = Math.max(0, Math.min(40, parseInt(layer.borderWidth, 10) || 0));
  const bc = layer.borderColor || '#000000';
  const bs = layer.borderStyle || 'solid';
  if (bw > 0) {
    if (bs === 'solid') {
      const existing = target.style.boxShadow || '';
      const stroke = `inset 0 0 0 ${bw}px ${bc}`;
      target.style.boxShadow = existing && !existing.includes(stroke) ? `${stroke}, ${existing}` : stroke;
      target.style.border = '';
    } else {
      target.style.border = `${bw}px ${bs} ${bc}`;
    }
  } else {
    target.style.border = '';
  }

  // Crop clip-path on content so handles (siblings) are NEVER clipped.
  const c = layer.crop || { top: 0, right: 0, bottom: 0, left: 0 };
  const t = Math.max(0, Math.min(95, parseFloat(c.top) || 0));
  const r2 = Math.max(0, Math.min(95, parseFloat(c.right) || 0));
  const b = Math.max(0, Math.min(95, parseFloat(c.bottom) || 0));
  const l = Math.max(0, Math.min(95, parseFloat(c.left) || 0));
  const any = (t || r2 || b || l);
  target.style.clipPath = any ? `inset(${t}% ${r2}% ${b}% ${l}%)` : '';
  // Wipe any stage-level clip-path left from old implementation.
  if (stage.style.clipPath) stage.style.clipPath = '';

  // Apply layer.imageBox to the inner <img>/<video>.
  const media = stage.querySelector('img, video');
  if (media) {
    if (media.style.clipPath) media.style.clipPath = '';  // legacy wipe
    const box = layer.imageBox;
    if (box) {
      media.style.position = 'absolute';
      media.style.left = (box.x *100) + '%';
      media.style.top = (box.y* 100) + '%';
      media.style.width = (box.w *100) + '%';
      media.style.height = (box.h* 100) + '%';
    } else {
      media.style.position = '';
      media.style.left = '';
      media.style.top = '';
      media.style.width = '';
      media.style.height = '';
    }
  }

  // Opacity (Effective opacity by multiplying with group opacities)
  let effOp = (layer.opacity != null ? layer.opacity : 100) / 100;
  let curr = layer;
  while (curr.groupId) {
    const parent = state.layers.find(l => l.id === curr.groupId);
    if (!parent) break;
    effOp *= (parent.opacity != null ? parent.opacity : 100) / 100;
    curr = parent;
  }
  stage.style.opacity = effOp;

  // Fill (background colour) â€” skip for text layers and shape layers
  // (shapes handle their own fill inside _shapeLayerHTML element,
  //  so applying backgroundColor here would double-paint behind them)
  if (!layer.textLayer && !layer.shapeType && layer.fillColor && layer.fillVisible !== false) {
    const alpha = Math.round(255 * (layer.fillOpacity != null ? layer.fillOpacity : 100) / 100).toString(16).padStart(2, '0');
    target.style.backgroundColor = layer.fillColor + alpha;
  } else if (!layer.shapeType) {
    if (layer.fillVisible === false) target.style.backgroundColor = 'transparent';
  }
}

// â”€â”€â”€ renderLayerEl â€” DOM factory for one layer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//
// Creates the <div class="layer-stage"> element for a single layer
// (or the BG backdrop).  Sets positioning, builds inner content HTML,
// applies visuals, and wires up event handlers (dblclick â†’ text edit,
// mousedown â†’ drag via window.startDrag).
//
// NOTE: The inline drag handler has been extracted.  Mousedown now
// delegates to window.startDrag(layer, stage, e) which will be
// provided by transform.js (Step 9B).  For now the legacy <script>
// defines window.startDrag as a bridge.

export function renderLayerEl(layer, isBg) {
  const stage = document.createElement('div');
  const sel = state.selectedId === layer.id;
  stage.className = 'layer-stage' + (sel ? ' selected' : '') + (isBg ? ' bg-stage' : '');
  stage.dataset.id = layer.id;

  // Position via transform:translate3d, GPU-promoted.
  // BG ignores layer.x/y/rotate/scale and is pinned to (0,0) at full
  // canvas dimensions (bg is a true backdrop, not moveable).
  if (isBg) {
    stage.style.width = currentFrame().width + 'px';
    stage.style.height = currentFrame().height + 'px';
    stage.style.transform = 'translate3d(0, 0, 0)';
    stage.style.pointerEvents = 'none';   // clicks pass through to deselect
    if (currentFrame().bgBlur > 0) stage.style.filter = `blur(${currentFrame().bgBlur}px)`;
  } else if (layer.isGroup) {
    const bounds = getLayerBounds(layer);
    if (!bounds) return null; // empty group â€” skip rendering
    stage.style.width = bounds.width + 'px';
    stage.style.height = bounds.height + 'px';
    stage.style.transform = `translate3d(${bounds.x}px, ${bounds.y}px, 0)`;
    stage.style.pointerEvents = 'none'; // clicks pass through to children
  } else {
    stage.style.width = layer.width + 'px';
    stage.style.height = layer.height + 'px';
    stage.style.transform = composeTransform(layer);
  }
  stage.style.zIndex = isBg ? 0 : (layer.z || 1);

  // Wrap frame HTML in `.layer-content` so clip-path / overflow:hidden
  // apply only to the visual content, NOT to resize/crop handles.
  // MUST set innerHTML BEFORE applyLayerVisuals so the helper can find
  // the .layer-content child to apply clip-path / radius to.
  let layerContent;
  if (layer.textLayer) {
    layerContent = _textLayerHTML(layer);
  } else if (layer.shapeType) {
    layerContent =_shapeLayerHTML(layer);
  } else {
    layerContent = frameHTML(layer);
  }
  stage.innerHTML = `<div class="layer-content">${layerContent}</div>`;
  if (!isBg) applyLayerVisuals(stage, layer);

  // Double-click to enter inline text-editing mode
  if (layer.textLayer && !isBg) {
    stage.addEventListener('dblclick', e => {
      e.preventDefault(); e.stopPropagation();
      // Bridge to _enterTextEdit (â†’ ui/text-layer.js in Step 9C)
      if (typeof window._enterTextEdit === 'function') window._enterTextEdit(layer);
    });
  }

  // BG layer is rendered but NOT interactive â€” no drag, no resize handles.
  if (isBg) return stage;

  // Mousedown â†’ select + start drag in one gesture.
  stage.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    if (e.target.classList.contains('handle')) return;
    if (e.target.classList.contains('crop-handle')) return;
    if (state.cropMode && state.cropTargetId === layer.id) return;
    selectLayer(layer.id);
    if (isLayerLocked(layer.id)) return;
    startDrag(layer, stage, e);
  });

  if (sel && !isLayerLocked(layer.id)) {
    attachResizeHandles(stage, layer);
  }
  return stage;
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\render.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Render Helpers
//
// Pure-ish helper functions used by the render pipeline.
// Heavy render functions (renderCanvas, renderLayerList) are in
// render-canvas.js; renderLayerControls is in ui/panel.js.
//
// This module extracts self-contained helpers that other modules
// might also need, reducing the window.* bridge surface.
//
// Extraction step 8 (partial) of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';
import { renderCanvas } from './render-canvas.js';
import {
  GRADIENTS,
  ZOOM_MIN,
  ZOOM_MAX,
} from './constants.js';

// â”€â”€â”€ composeTransform â€” canonical CSS transform string â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function composeTransform(layer, extraTranslateX = 0, extraTranslateY = 0) {
  const x = (layer.x || 0) + extraTranslateX;
  const y = (layer.y || 0) + extraTranslateY;
  return `translate3d(${x}px, ${y}px, 0) rotate(${layer.rotate || 0}deg) scale(${layer.scale || 1})`;
}

// â”€â”€â”€ fitZoom â€” compute zoom that fits the current frame in the viewport â”€â”€â”€â”€â”€

export function fitZoom() {
  const vp = document.getElementById('canvasViewport');
  const pad = 80 * 2 + 40;
  const availW = vp.clientWidth - pad;
  const availH = vp.clientHeight - pad;
  const zw = availW / window.currentFrame().width;
  const zh = availH / window.currentFrame().height;
  return Math.max(0.05, Math.min(zw, zh, 4));
}

// â”€â”€â”€ setZoom â€” set zoom level and re-render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function setZoom(z, keepFit = false) {
  state.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
  state.viewport.zoom = state.zoom;
  state.fitToWindow = keepFit;
  renderCanvas();
}

// â”€â”€â”€ updateZoomTransform â€” lightweight zoom CSS update (no DOM rebuild) â”€â”€â”€â”€â”€

export function updateZoomTransform() {
  const canvas = document.getElementById('canvas');
  const outer = document.getElementById('canvasOuter');
  if (!canvas || !outer) return;
  outer.style.width = (window.currentFrame().width *state.zoom) + 'px';
  outer.style.height = (window.currentFrame().height* state.zoom) + 'px';
  canvas.style.transform = `scale(${state.zoom})`;
  const zc = document.getElementById('zoomChip');
  if (zc) zc.textContent = Math.round(state.zoom * 100) + '%';
}

// â”€â”€â”€ getCanvasBrightness â€” detect light/dark background for text contrast â”€â”€

export function getCanvasBrightness() {
  if (window.currentFrame().bgLayer && window.currentFrame().bgLayer.image) {
    return 'dark';
  }
  const bg = window.currentFrame().bgGradient || '#f5f5f5';
  if (bg.startsWith('#')) {
    const hex = bg.slice(1);
    let r, g, b;
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      return 'dark';
    }
    const brightness = (r *0.2126 + g* 0.7152 + b * 0.0722);
    return brightness > 128 ? 'light' : 'dark';
  }
  return 'dark';
}

// â”€â”€â”€ isVideoSrc â€” detect video URLs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function isVideoSrc(src) {
  if (!src) return false;
  const lower = src.toLowerCase();
  if (lower.startsWith('data:video/')) return true;
  const path = lower.split['?'](0);
  return /\.(mp4|webm|mov|m4v)$/.test(path);
}

// â”€â”€â”€ mediaTag â€” inline <img> or <video> element â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function mediaTag(src) {
  if (!src) return `<div class="ph">drop / pick a screenshot or video</div>`;
  if (isVideoSrc(src)) {
    return `<video src="${src}" autoplay muted loop playsinline
               crossorigin="anonymous" referrerpolicy="no-referrer"></video>`;
  }
  return `<img src="${src}" crossorigin="anonymous" referrerpolicy="no-referrer">`;
}

// â”€â”€â”€ syncInputs â€” live-update right-panel inputs during drag/resize â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function syncInputs(layer) {
  ['lc_x', 'lc_y', 'lc_w', 'lc_h'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const key = id.slice(3);
    const map = { x: 'x', y: 'y', w: 'width', h: 'height' };
    el.value = layer[map[key]];
  });
}

// â”€â”€â”€ renderAll â€” orchestrator (calls heavy render functions via window.*) â”€â”€

export function renderAll() {
  renderCanvas();
  window.renderLayerList();
  window.renderGradientGrid();
  window.renderBgImagePicker();
  window.renderLayerControls();
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\selection.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Selection & Bounds
//
// Single/multi/range selection state management, plus rotation-aware
// bounding-box computation for layers, groups, and multi-selection.
//
// Dependencies:
//   - state (singleton from state.js)
//   - window.currentFrame() â€” bridge to legacy (will become frames.js import)
//   - window.renderLayerList() / renderLayerControls() / updateCanvasSelection()
//     â€” bridge to legacy (will become render.js imports)
//
// Extraction step 4 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';

// â”€â”€â”€ Selection helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function addSelectLayer(id) {
  if (!state.selectedIds) state.selectedIds = [];
  if (!state.selectedIds.includes(id)) state.selectedIds.push(id);
  state.selectedId = id;
}

export function clearSelection() {
  state.selectedId = null;
  state.selectedIds = [];
}

export function getSelectedIds() {
  const ids = [...(state.selectedIds || [])];
  if (state.selectedId && !ids.includes(state.selectedId)) ids.unshift(state.selectedId);
  return ids;
}

// â”€â”€â”€ Transform targets â€” flatten Groups to leaf layers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function getTransformTargets(ids) {
  const result = new Set();
  function collect(id) {
    const layer = state.layers.find(l => l.id === id);
    if (!layer) return;
    if (layer.isGroup) {
      state.layers.filter(l => l.groupId === id).forEach(c => collect(c.id));
    } else {
      result.add(id);
    }
  }
  ids.forEach(collect);
  return Array.from(result);
}

// â”€â”€â”€ Layer bounds â€” rotation-aware AABB, Group recursion â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function getLayerBounds(layer) {
  if (!layer) return null;

  // Group: compute live bounds from children (no stored geometry)
  if (layer.isGroup) {
    const childIds = state.layers
      .filter(l => l.groupId === layer.id)
      .map(l => l.id);
    if (childIds.length === 0) return null;
    return getSelectionBounds(childIds);
  }

  // Regular layer: rotation-aware AABB
  const { x, y, width, height, rotate = 0 } = layer;
  if (!rotate) return { x, y, width, height };

  const cx = x + width / 2, cy = y + height / 2;
  const rad = (rotate *Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const corners = [
    { x, y }, { x: x + width, y },
    { x: x + width, y: y + height }, { x, y: y + height },
  ].map(p => {
    const dx = p.x - cx, dy = p.y - cy;
    return { x: cx + dx* cos - dy *sin, y: cy + dx* sin + dy * cos };
  });
  const xs = corners.map(c => c.x), ys = corners.map(c => c.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  return { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
}

// â”€â”€â”€ Selection bounds â€” union AABB of multiple layers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function getSelectionBounds(ids) {
  if (!ids || ids.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  ids.forEach(id => {
    if (id === 'BG') {
      // window.currentFrame() â€” bridge to legacy (will become frames.js import)
      const bg = window.currentFrame().bgLayer;
      if (bg) {
        minX = Math.min(minX, bg.x || 0);
        minY = Math.min(minY, bg.y || 0);
        maxX = Math.max(maxX, (bg.x || 0) + (bg.width || 0));
        maxY = Math.max(maxY, (bg.y || 0) + (bg.height || 0));
      }
      return;
    }
    const layer = state.layers.find(l => l.id === id);
    if (!layer) return;
    const b = getLayerBounds(layer);
    if (!b) return;
    minX = Math.min(minX, b.x);
    minY = Math.min(minY, b.y);
    maxX = Math.max(maxX, b.x + b.width);
    maxY = Math.max(maxY, b.y + b.height);
  });
  if (minX === Infinity) return null;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// â”€â”€â”€ Select layer â€” single / multi (Ctrl) / range (Shift) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function selectLayer(id, isMulti = false, isRange = false) {
  if (!state.selectedIds) state.selectedIds = [];

  if (!isMulti && !isRange) {
    state.selectedId = id;
    state.selectedIds = id ? [id] : [];
  } else if (isMulti) {
    const idx = state.selectedIds.indexOf(id);
    if (idx > -1) {
      state.selectedIds.splice(idx, 1);
    } else {
      state.selectedIds.push(id);
    }
    state.selectedId = state.selectedIds[state.selectedIds.length - 1] || null;
  } else if (isRange && state.selectedId && state.selectedId !== 'BG') {
    const allIds = state.layers.map(l => l.id);
    const idx1 = allIds.indexOf(state.selectedId);
    const idx2 = allIds.indexOf(id);
    if (idx1 > -1 && idx2 > -1) {
      const min = Math.min(idx1, idx2);
      const max = Math.max(idx1, idx2);
      state.selectedIds = allIds.slice(min, max + 1);
      state.selectedId = allIds[min];
    }
  } else {
    state.selectedId = id;
    state.selectedIds = id ? [id] : [];
  }

  // window.* bridge â€” render functions still in legacy <script>
  // Stage 18.5 â€” surgical update on the canvas (don't rebuild).
  // The previous renderCanvas() call here was killing in-flight drags:
  // it removed and re-created every .layer-stage element, orphaning
  // the `stage` reference the drag closure was mutating, so the user
  // saw nothing move until mouseup triggered the next render.
  window.renderLayerList();
  window.renderLayerControls();
  window.updateCanvasSelection();
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\state-io.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” State Serialization & Restore
//
// _serializeCanvasState: converts current state to a JSON-safe blob.
//_applyCanvasState: restores state from a saved blob.
// _syncCanvasFxInputs: syncs sidebar FX controls to match state.
//
// Dependencies:
//   - state (singleton)
//   - renderAll (via window)
//
// Extraction step 10C of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';
import { upgradeStateToV2 } from './frames.js';

export function _serializeCanvasState() {
  const f = window.currentFrame ? window.currentFrame() : null;
  return {
    schema_version: 2,
    frames: state.frames,
    viewport: state.viewport,
    layers: state.layers,
    selectedFrameId: state.selectedFrameId,
    zoom: state.zoom,
    fitToWindow: state.fitToWindow,
  };
}

export function _applyCanvasState(blob) {
  if (!blob || typeof blob !== 'object') return;

  // Check if we have v2 schema
  if (blob.schema_version === 2 || blob.frames) {
    state.frames = Array.isArray(blob.frames) ? blob.frames : [];
    state.viewport = blob.viewport || { panX: 0, panY: 0, zoom: 1 };
    state.layers = Array.isArray(blob.layers) ? blob.layers : [];
    state.selectedFrameId = blob.selectedFrameId || null;
    state.zoom = blob.zoom ?? state.zoom;
    state.fitToWindow = blob.fitToWindow ?? false;
  } else if (blob.canvas) {
    // v1 legacy: migrate via upgradeStateToV2
    const upgraded = upgradeStateToV2(blob);
    state.frames = upgraded.frames;
    state.viewport = upgraded.viewport;
    state.layers = upgraded.layers;
    state.selectedFrameId = upgraded.selectedFrameId;
    state.zoom = upgraded.zoom;
    state.fitToWindow = upgraded.fitToWindow;
  }

  state.selectedId = null;

  // Refresh the L-id counter
  let maxN = 0;
  for (const l of state.layers) {
    const n = parseInt((l.id || '').slice(1), 10);
    if (!isNaN(n) && n > maxN) maxN = n;
  }
  window._nextId = maxN + 1;

  _syncCanvasFxInputs();
  window.renderAll();
}

export function _syncCanvasFxInputs() {
  const f = window.currentFrame ? window.currentFrame() : null;
  const setIf = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  const setTx = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const bgNoise = f ? (f.bgNoise || 0) : 0;
  const bgBlur = f ? (f.bgBlur || 0) : 0;
  const shadowScene = f ? (f.shadowScene || 'none') : 'none';
  const shadowSceneStrength = f ? (f.shadowSceneStrength || 50) : 50;
  const shadowScenePosition = f ? (f.shadowScenePosition || 'underlay') : 'underlay';
  const vfx = f ? (f.vfx || 'none') : 'none';

  setIf('bgNoiseSlider', bgNoise);          setTx('bgNoiseVal', bgNoise);
  setIf('bgBlurSlider', bgBlur);            setTx('bgBlurVal', bgBlur);
  setIf('sceneStrengthSlider', shadowSceneStrength);
  setTx('sceneStrengthVal', shadowSceneStrength);
  document.querySelectorAll('#sceneRow [data-scene]').forEach(b => {
    b.classList.toggle('active', b.dataset.scene === shadowScene);
  });
  document.querySelectorAll('#scenePosRow [data-scene-pos]').forEach(b => {
    b.classList.toggle('active', b.dataset.scenePos === shadowScenePosition);
  });
  document.querySelectorAll('[data-vfx]').forEach(b => {
    b.classList.toggle('active', b.dataset.vfx === vfx);
  });
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\state.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” State
//
// Single source of truth â€” Figma-style: viewport + frames + layers.
// bgGradient/bgLayer/bgNoise/bgBlur/shadowScene/vfx live per-frame.
//
// This is a singleton: every module that imports { state } gets the same
// object reference. Mutations are visible across all modules immediately.
//
// Extraction step 2 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { DEFAULT_ZOOM } from './constants.js';

export const SCHEMA_VERSION = 2;

export const state = {
  schema_version: SCHEMA_VERSION,

  // Infinite canvas viewport
  viewport: { panX: 0, panY: 0, zoom: DEFAULT_ZOOM },

  // Frames (artboards) â€” empty on start, user creates them
  frames: [],

  // All layers â€” each belongs to a frame via frameId
  layers: [],

  selectedId: null,
  selectedIds: [],
  selectedFrameId: null, // No frame selected on start

  availableImages: [],
  availableFonts: [],
  activeTool: 'SELECT_MOVE',
  zoom: DEFAULT_ZOOM,           // kept for backward compat, mirrors viewport.zoom
  fitToWindow: true,

  // On-canvas crop mode
  cropMode: false,
  cropTargetId: null,
  cropSnapshot: null,

  // Export
  exportScale: 1,

  // Undo/Redo & Clipboard
  history: { past: [], future: [] },
  clipboard: null,
  };

import { currentFrame } from './frames.js';

// âڑ ï¸ڈ TEMPORARY COMPATIBILITY SHIM â€” ظٹظڈط­ط°ظپ ط¨ط¹ط¯ Step 9D
// ط§ظ„ظ‡ط¯ظپ: legacy script (v1 shape) ظٹظ‚ط±ط£/ظٹظƒطھط¨ ط¹ظ„ظ‰ ظ†ظپط³ v2 singleton ظ…ط¨ط§ط´ط±ط©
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
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\transform.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Transform & Interaction
//
// Drag, resize, crop, snap, and selection-outline logic extracted from
// the legacy inline <script>.  These functions mutate layer state
// directly and use surgical DOM updates (no full re-render) during
// gestures to keep drag closures alive.
//
// Dependencies:
//   - state (singleton)
//   - composeTransform, syncInputs (render helpers)
//   - selectLayer (selection)
//   - isLayerLocked (layers)
//   - selectedLayerObj (layers)
//   - currentFrame (frames)
//   - saveHistorySnapshot (history)
//
// Window bridges (temporary â€” will become proper imports in Step 10):
//   - window.renderAll       â€” full re-render orchestrator
//   - window.applyLayerVisuals â€” visual styling applied to stage
//   - window.SNAP_THRESHOLD  â€” snap distance constant
//
// Extraction step 9B of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from './state.js';
import { composeTransform, syncInputs } from './render.js';
import { selectLayer, getTransformTargets } from './selection.js';
import { isLayerLocked, selectedLayerObj } from './layers.js';
import { currentFrame } from './frames.js';
import { saveHistorySnapshot } from './history.js';

// â”€â”€â”€ Drag â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Called from render-layer.js on mousedown.  Handles the full drag
// gesture: RAF-loop position mutation, class toggling, input sync.

export function startDrag(layer, stage, e) {
  const startX = e.clientX, startY = e.clientY;
  
  let targets = getTransformTargets(state.selectedIds || []);
  if (!targets.includes(layer.id)) {
    targets = [layer.id];
  }

  // P5-4: Alt+Drag â†’ duplicate-drag (originals stay, copies move)
  if (e.altKey) {
    saveHistorySnapshot();
    const newIds = [];
    targets.forEach(id => {
      const orig = state.layers.find(l => l.id === id);
      if (!orig) return;
      const copy = JSON.parse(JSON.stringify(orig));
      copy.id = window.newId();
      copy.name = (copy.name || 'Layer') + ' copy';
      copy.z = state.layers.length + 1;
      state.layers.push(copy);
      newIds.push(copy.id);
    });
    state.selectedIds = newIds;
    state.selectedId  = newIds[newIds.length - 1] || null;
    window.renderAll();
    targets = newIds;
  }

  const originalPos = targets.map(id => {
    const l = state.layers.find(ly => ly.id === id);
    return { layer: l, x: l.x, y: l.y };
  }).filter(o => o.layer);

  // Snap guides DOM management
  const SNAP_THRESHOLD = 6; // screen px
  let guideLines = [];
  const vp = document.getElementById('canvasViewport');

  function clearGuides() {
    guideLines.forEach(g => g.parentNode && g.parentNode.removeChild(g));
    guideLines = [];
  }
  function drawGuides(snappedLayer) {
    clearGuides();
    if (!vp) return;
    const vpRect = vp.getBoundingClientRect();
    const z = state.viewport.zoom;
    const px = state.viewport.panX, py = state.viewport.panY;
    // Get current frame for offset
    const frame = window.currentFrame ? window.currentFrame() : null;
    const fx = frame ? frame.x : 0, fy = frame ? frame.y : 0;

    const others = state.layers.filter(l => !targets.includes(l.id));
    const threshold = SNAP_THRESHOLD / z;

    // Edges of the moving layer in canvas-space
    const mx = snappedLayer.x, my = snappedLayer.y;
    const mw = snappedLayer.width, mh = snappedLayer.height;

    others.forEach(other => {
      if (other.hidden) return;
      const ox = other.x, oy = other.y;
      const ow = other.width, oh = other.height;

      // Horizontal alignments (same x-coord â†’ vertical line on screen)
      [[mx, ox], [mx, ox+ow], [mx+mw, ox], [mx+mw, ox+ow], [mx+mw/2, ox+ow/2]].forEach(([a, b]) => {
        if (Math.abs(a - b) < threshold) {
          const screenX = vpRect.left + (b + fx + px) * z;
          const line = document.createElement('div');
          line.style.cssText = `position:fixed;left:${screenX}px;top:${vpRect.top}px;width:1px;height:${vpRect.height}px;background:var(--accent-on-dark);z-index:9999;pointer-events:none;opacity:0.8;`;
          document.body.appendChild(line);
          guideLines.push(line);
        }
      });

      // Vertical alignments (same y-coord â†’ horizontal line on screen)
      [[my, oy], [my, oy+oh], [my+mh, oy], [my+mh, oy+oh], [my+mh/2, oy+oh/2]].forEach(([a, b]) => {
        if (Math.abs(a - b) < threshold) {
          const screenY = vpRect.top + (b + fy + py) * z;
          const line = document.createElement('div');
          line.style.cssText = `position:fixed;left:${vpRect.left}px;top:${screenY}px;width:${vpRect.width}px;height:1px;background:var(--accent-on-dark);z-index:9999;pointer-events:none;opacity:0.8;`;
          document.body.appendChild(line);
          guideLines.push(line);
        }
      });
    });
  }

  let dx = 0, dy = 0, rafPending = false;
  stage.classList.add('dragging');

  const flush = () => {
    originalPos.forEach(item => {
      item.layer.x = Math.round(item.x + dx);
      item.layer.y = Math.round(item.y + dy);
      const stg = document.querySelector(`.layer-stage[data-id="${item.layer.id}"]`);
      if (stg) stg.style.transform = composeTransform(item.layer);
    });
    // P4-1: draw snap guides relative to first moving layer
    if (originalPos.length > 0) drawGuides(originalPos[0].layer);
    rafPending = false;
  };
  const onMove = (ev) => {
    let rawDx = (ev.clientX - startX) / state.viewport.zoom;
    let rawDy = (ev.clientY - startY) / state.viewport.zoom;

    // P4-1: Compute snap for the primary moving layer
    const primary = originalPos[0];
    if (primary) {
      const snapLayer = { ...primary.layer, x: Math.round(primary.x + rawDx), y: Math.round(primary.y + rawDy) };
      const others = state.layers.filter(l => !targets.includes(l.id));
      const snap = computeSnap(snapLayer, others, SNAP_THRESHOLD / state.viewport.zoom);
      rawDx += snap.dx;
      rawDy += snap.dy;
    }
    dx = rawDx;
    dy = rawDy;
    if (!rafPending) { rafPending = true; requestAnimationFrame(flush); }
  };
  const onUp = () => {
    stage.classList.remove('dragging');
    clearGuides();
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    syncInputs(layer);
  };
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
  e.preventDefault();
}

// â”€â”€â”€ Resize Handles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// 8-point resize handles positioned relative to the visible (post-crop)
// region of the layer.  Handles are DOM children of the stage div.

export function attachResizeHandles(stage, layer) {
  // Lines use 2 endpoint handles instead of the 8-point box
  if (layer.shapeType === 'line') {
    const outline = document.createElement('div');
    outline.className = 'layer-outline';
    outline.style.cssText = 'top:-4px;left:-4px;right:-4px;bottom:-4px;';
    stage.appendChild(outline);

    [
      { cls: 'h-w', isLeft: true },
      { cls: 'h-e', isLeft: false },
    ].forEach(({ cls, isLeft }) => {
      const h = document.createElement('div');
      h.className = 'handle ' + cls;
      h.style.top  = '50%';
      h.style.left = isLeft ? '0%' : '100%';
      stage.appendChild(h);
      h.addEventListener('mousedown', e => {
        e.preventDefault(); e.stopPropagation();
        const startX = e.clientX;
        const o = { x: layer.x, w: layer.width };
        const onMove = ev => {
          const dx = (ev.clientX - startX) / state.zoom;
          if (isLeft) {
            const nw = Math.max(20, o.w - dx);
            layer.x     = o.x + (o.w - nw);
            layer.width = nw;
          } else {
            layer.width = Math.max(20, o.w + dx);
          }
          stage.style.width     = layer.width + 'px';
          stage.style.transform = composeTransform(layer);
          // Also refresh the inner line div width
          const inner = stage.querySelector('.layer-content div');
          if (inner) inner.style.width = '100%';
        };
        const onUp = () => {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          syncInputs(layer);
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    });
    return;  // skip 8-point handles for lines
  }

  const c = layer.crop || { top: 0, right: 0, bottom: 0, left: 0 };
  const T = parseFloat(c.top) || 0;
  const R = parseFloat(c.right) || 0;
  const B = parseFloat(c.bottom) || 0;
  const L = parseFloat(c.left) || 0;
  const midX = ((L + (100 - R)) / 2);
  const midY = ((T + (100 - B)) / 2);

  // Selection outline
  const outline = document.createElement('div');
  outline.className = 'layer-outline';
  outline.style.top    = `calc(${T}% - 4px)`;
  outline.style.left   = `calc(${L}% - 4px)`;
  outline.style.right  = `calc(${R}% - 4px)`;
  outline.style.bottom = `calc(${B}% - 4px)`;
  stage.appendChild(outline);

  const positions = {
    nw: { top: T + '%',           left: L + '%' },
    n:  { top: T + '%',           left: midX + '%' },
    ne: { top: T + '%',           left: (100 - R) + '%' },
    e:  { left: (100 - R) + '%',  top: midY + '%' },
    se: { top: (100 - B) + '%',   left: (100 - R) + '%' },
    s:  { top: (100 - B) + '%',   left: midX + '%' },
    sw: { top: (100 - B) + '%',   left: L + '%' },
    w:  { left: L + '%',          top: midY + '%' },
  };

  ['nw','n','ne','e','se','s','sw','w'].forEach(dir => {
    const h = document.createElement('div');
    h.className = 'handle h-' + dir;
    const p = positions[dir];
    if (p.top !== undefined)  h.style.top  = p.top;
    if (p.left !== undefined) h.style.left = p.left;
    stage.appendChild(h);
    h.addEventListener('mousedown', e => {
      e.preventDefault(); e.stopPropagation();
      const startX = e.clientX, startY = e.clientY;
      const o = { x: layer.x, y: layer.y, w: layer.width, h: layer.height };
      const aspect = o.w / o.h;  // original aspect ratio for Shift-lock
      let rafPending = false;
      const onMove = (ev) => {
        const dx = (ev.clientX - startX) / state.zoom;
        const dy = (ev.clientY - startY) / state.zoom;
        let nx = o.x, ny = o.y, nw = o.w, nh = o.h;
        if (dir.includes('e')) nw = Math.max(40, o.w + dx);
        if (dir.includes('w')) { nw = Math.max(40, o.w - dx); nx = o.x + (o.w - nw); }
        if (dir.includes('s')) nh = Math.max(30, o.h + dy);
        if (dir.includes('n')) { nh = Math.max(30, o.h - dy); ny = o.y + (o.h - nh); }
        // P5-1: Shift held on a corner handle â†’ lock aspect ratio
        const isCorner = dir.length === 2; // nw/ne/se/sw have 2 chars
        if (ev.shiftKey && isCorner) {
          // Determine which axis changed more and constrain the other
          const dwAbs = Math.abs(nw - o.w);
          const dhAbs = Math.abs(nh - o.h);
          if (dwAbs >= dhAbs) {
            nh = Math.max(30, nw / aspect);
            if (dir.includes('n')) ny = o.y + (o.h - nh);
          } else {
            nw = Math.max(40, nh * aspect);
            if (dir.includes('w')) nx = o.x + (o.w - nw);
          }
        }
        layer.x = Math.round(nx); layer.y = Math.round(ny);
        layer.width = Math.round(nw); layer.height = Math.round(nh);
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            stage.style.width = layer.width + 'px';
            stage.style.height = layer.height + 'px';
            stage.style.transform = composeTransform(layer);
            rafPending = false;
          });
        }
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        syncInputs(layer);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
  });
}

// â”€â”€â”€ Crop Mode â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// On-canvas crop: user drags amber handles on N/E/S/W edges to adjust
// layer.crop percentages.  Bake-on-exit model: geometry + imageBox
// are rewritten when the user confirms.

export function enterCropMode(layerId) {
  const layer = state.layers.find(l => l.id === layerId);
  if (!layer) return;
  saveHistorySnapshot();
  state.cropSnapshot = {
    x: layer.x, y: layer.y, width: layer.width, height: layer.height,
    crop: { ...(layer.crop || { top: 0, right: 0, bottom: 0, left: 0 }) },
    imageBox: layer.imageBox ? { ...layer.imageBox } : null,
  };
  layer.crop = { top: 0, right: 0, bottom: 0, left: 0 };
  state.cropMode = true;
  state.cropTargetId = layerId;
  state.selectedId = layerId;
  window.updateCanvasSelection();
}

export function exitCropMode(opts = {}) {
  const commit = opts.commit !== false;
  const layer = state.layers.find(l => l.id === state.cropTargetId);
  if (layer) {
    if (commit) {
      bakeCrop(layer);
    } else if (state.cropSnapshot) {
      const s = state.cropSnapshot;
      layer.x = s.x; layer.y = s.y;
      layer.width = s.width; layer.height = s.height;
      layer.crop = s.crop;
      layer.imageBox = s.imageBox;
    }
  }
  state.cropSnapshot = null;
  state.cropMode = false;
  state.cropTargetId = null;
  window.renderAll();
}

export function bakeCrop(layer) {
  if (!layer || !layer.crop) return;
  const c = layer.crop;
  const L = Math.max(0, Math.min(95, parseFloat(c.left)   || 0));
  const R = Math.max(0, Math.min(95, parseFloat(c.right)  || 0));
  const T = Math.max(0, Math.min(95, parseFloat(c.top)    || 0));
  const B = Math.max(0, Math.min(95, parseFloat(c.bottom) || 0));
  if (!L && !R && !T && !B) return;

  const oldW = layer.width;
  const oldH = layer.height;
  const cropLeftPx = oldW *L / 100;
  const cropTopPx  = oldH* T / 100;
  const newW = Math.max(40, Math.round(oldW *(1 - L / 100 - R / 100)));
  const newH = Math.max(30, Math.round(oldH* (1 - T / 100 - B / 100)));

  layer.x = Math.round(layer.x + cropLeftPx);
  layer.y = Math.round(layer.y + cropTopPx);
  layer.width = newW;
  layer.height = newH;

  const prev = layer.imageBox || { x: 0, y: 0, w: 1, h: 1 };
  layer.imageBox = {
    x: ((prev.x *oldW) - cropLeftPx) / newW,
    y: ((prev.y* oldH) - cropTopPx) / newH,
    w: (prev.w *oldW) / newW,
    h: (prev.h* oldH) / newH,
  };

  layer.crop = { top: 0, right: 0, bottom: 0, left: 0 };
}

export function attachCropHandles(stage, layer) {
  const c = layer.crop || { top: 0, right: 0, bottom: 0, left: 0 };
  const overlay = document.createElement('div');
  overlay.className = 'crop-overlay';
  overlay.style.top    = c.top    + '%';
  overlay.style.left   = c.left   + '%';
  overlay.style.right  = c.right  + '%';
  overlay.style.bottom = c.bottom + '%';
  stage.appendChild(overlay);

  ['n','e','s','w'].forEach(side => {
    const h = document.createElement('div');
    h.className = 'crop-handle h-' + side;
    if (side === 'n') { h.style.top = c.top + '%';            h.style.left = '50%'; }
    if (side === 's') { h.style.top = (100 - c.bottom) + '%'; h.style.left = '50%'; }
    if (side === 'e') { h.style.left = (100 - c.right) + '%'; h.style.top = '50%'; }
    if (side === 'w') { h.style.left = c.left + '%';          h.style.top = '50%'; }
    stage.appendChild(h);

    h.addEventListener('mousedown', e => {
      e.preventDefault(); e.stopPropagation();
      const startX = e.clientX, startY = e.clientY;
      const start = { ...(layer.crop || { top: 0, right: 0, bottom: 0, left: 0 }) };
      let rafPending = false;
      const flush = () => {
        overlay.style.top    = layer.crop.top    + '%';
        overlay.style.left   = layer.crop.left   + '%';
        overlay.style.right  = layer.crop.right  + '%';
        overlay.style.bottom = layer.crop.bottom + '%';
        if (side === 'n') h.style.top    = layer.crop.top + '%';
        if (side === 's') h.style.top    = (100 - layer.crop.bottom) + '%';
        if (side === 'e') h.style.left   = (100 - layer.crop.right)  + '%';
        if (side === 'w') h.style.left   = layer.crop.left + '%';
        window.applyLayerVisuals(stage, layer);
        rafPending = false;
      };
      const onMove = (ev) => {
        const dxCanvas = (ev.clientX - startX) / state.zoom;
        const dyCanvas = (ev.clientY - startY) / state.zoom;
        if (!layer.crop) layer.crop = { top: 0, right: 0, bottom: 0, left: 0 };
        const w = layer.width || 1, ht = layer.height || 1;
        if (side === 'n') {
          layer.crop.top = Math.max(0, Math.min(95, start.top + (dyCanvas / ht) * 100));
        } else if (side === 's') {
          layer.crop.bottom = Math.max(0, Math.min(95, start.bottom - (dyCanvas / ht) * 100));
        } else if (side === 'e') {
          layer.crop.right = Math.max(0, Math.min(95, start.right - (dxCanvas / w) * 100));
        } else if (side === 'w') {
          layer.crop.left = Math.max(0, Math.min(95, start.left + (dxCanvas / w) * 100));
        }
        if (!rafPending) { rafPending = true; requestAnimationFrame(flush); }
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        ['top','right','bottom','left'].forEach(k => {
          const s = document.getElementById('cropS_' + k);
          const v = document.getElementById('cropV_' + k);
          const val = Math.round(layer.crop[k]);
          if (s) s.value = val;
          if (v) v.textContent = val + '%';
        });
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
  });
}

// â”€â”€â”€ Selection Outline & Handles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Surgical DOM update for the selected layer only â€” no full re-render.
// Keeps drag closures alive by not destroying/recreating stage elements.

export function updateSelectedLayerStage() {
  const id = state.selectedId;
  if (!id) return;
  const layer = selectedLayerObj();
  if (!layer) return;
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const stage = canvas.querySelector(`.layer-stage[data-id="${id}"]`);
  if (!stage) return;
  if (id === 'BG') return;
  stage.style.width  = layer.width  + 'px';
  stage.style.height = layer.height + 'px';
  stage.style.transform = composeTransform(layer);

  // For shape and text layers the visual content is baked into innerHTML,
  // so we need to refresh it when any visual property changes.
  if (layer.shapeType || layer.textLayer) {
    const content = stage.querySelector('.layer-content');
    if (content) {
      if (layer.shapeType) {
        content.innerHTML = window._shapeLayerHTML(layer);
      } else if (layer.textLayer) {
        content.innerHTML = window._textLayerHTML(layer);
      }
    }
  }

  window.applyLayerVisuals(stage, layer);
}

export function updateCanvasSelection() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const id = state.selectedId;
  canvas.querySelectorAll('.layer-stage').forEach(stage => {
    const isSel = stage.dataset.id === id;
    stage.classList.toggle('selected', isSel);
    stage.classList.toggle('crop-mode', state.cropMode && state.cropTargetId === stage.dataset.id);
    Array.from(stage.querySelectorAll('.handle, .crop-handle, .crop-overlay, .layer-outline')).forEach(h => h.remove());
    if (isSel && id !== 'BG' && !isLayerLocked(id)) {
      const layer = state.layers.find(l => l.id === id);
      if (!layer) return;
      if (state.cropMode && state.cropTargetId === id) {
        attachCropHandles(stage, layer);
      } else {
        attachResizeHandles(stage, layer);
      }
    }
  });
}

// â”€â”€â”€ Snap â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Pure function: computes snap offsets for a layer being dragged,
// checking alignment with other layers' edges and centers.
// Returns { dx, dy } adjustments to apply.

export function computeSnap(movingLayer, allLayers, threshold) {
  let snapDx = 0, snapDy = 0;
  const mx = movingLayer.x, my = movingLayer.y;
  const mw = movingLayer.width, mh = movingLayer.height;
  const mcx = mx + mw / 2, mcy = my + mh / 2;
  const mr = mx + mw, mb = my + mh;

  let bestDx = Infinity, bestDy = Infinity;

  for (const other of allLayers) {
    if (other.id === movingLayer.id) continue;
    const ox = other.x, oy = other.y;
    const ow = other.width, oh = other.height;
    const ocx = ox + ow / 2, ocy = oy + oh / 2;
    const or2 = ox + ow, ob2 = oy + oh;

    // Horizontal snaps: left-left, left-right, right-left, right-right, center-center
    const hSnaps = [
      [mx, ox],       [mx, or2],      [mr, ox],
      [mr, or2],      [mcx, ocx],
    ];
    for (const [a, b] of hSnaps) {
      const d = b - a;
      if (Math.abs(d) < threshold && Math.abs(d) < Math.abs(bestDx)) {
        bestDx = d;
      }
    }

    // Vertical snaps: top-top, top-bottom, bottom-top, bottom-bottom, center-center
    const vSnaps = [
      [my, oy],       [my, ob2],      [mb, oy],
      [mb, ob2],      [mcy, ocy],
    ];
    for (const [a, b] of vSnaps) {
      const d = b - a;
      if (Math.abs(d) < threshold && Math.abs(d) < Math.abs(bestDy)) {
        bestDy = d;
      }
    }
  }

  return {
    dx: bestDx === Infinity ? 0 : bestDx,
    dy: bestDy === Infinity ? 0 : bestDy,
  };
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\utils.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Utility Functions
//
// Pure helper functions used across the codebase.
//
// Extraction step 10C of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function _esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\context-menu.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Context Menu
//
// Builds context menu content, handles visibility filtering by type (layer/frame/bg),
// and dispatches actions. Uses popups.js for show/hide.
//
// Extraction step 7b of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from '../state.js';
import { showPopup, hidePopup } from './popups.js';
import { selectLayer } from '../selection.js';
import { saveHistorySnapshot } from '../history.js';
import {
  createGroupFromSelection,
  ungroupLayer,
  frameSelection,
  deleteLayer,
  duplicateLayer,
  bringToFront,
  sendToBack,
  moveLayerZ,
  renameLayer,
  toggleLayerLock,
  toggleLayerVisibility,
} from '../layers.js';

let _ctxLayerId = null;
let_ctxType = 'layer';

export function showContextMenu(e, layerId, type) {
  _ctxLayerId = layerId;
  _ctxType = type || 'layer';
      // selectLayer is in selection.js
      selectLayer(type === 'frame' ? null : layerId);

  // Position snapshot before any DOM mutation
  const mx = e.clientX, my = e.clientY;

  requestAnimationFrame(() => {
    const menu = document.getElementById('layerContextMenu');
    if (!menu) return;
    // Toggle visibility of items based on type
    menu.querySelectorAll('.ctx-menu-item').forEach(item => {
      const a = item.dataset.action;
      if (_ctxType === 'bg') {
        // BG layer: only rename + delete
        item.style.display = (a === 'rename' || a === 'delete') ? '' : 'none';
      } else if (_ctxType === 'frame') {
        // Frame: hide layer-only items
        const layerOnly = ['group','ungroup','frameSelection','bringFront','bringForward','sendBack','sendBackward','lock','hide'];
        item.style.display = layerOnly.includes(a) ? 'none' : '';
      } else {
        item.style.display = '';
      }
    });
    showPopup('layerContextMenu');
    let x = mx, y = my;
    const mw = menu.offsetWidth || 210;
    const mh = menu.offsetHeight || 260;
    if (x + mw > window.innerWidth) x = window.innerWidth - mw - 4;
    if (y + mh > window.innerHeight) y = window.innerHeight - mh - 4;
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
  });
}

export function hideContextMenu() {
  hidePopup('layerContextMenu');
  _ctxLayerId = null;
  _ctxType = 'layer';
}

export function initContextMenu() {
  // Global click to dismiss context menu
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('layerContextMenu');
    if (menu && !menu.contains(e.target)) hideContextMenu();
  });
  // Global contextmenu to prevent browser default on layer items
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.layer-item')) {
      e.preventDefault();
      return;
    }
    if (!e.target.closest('.layer-item')) hideContextMenu();
  });

  // Context menu item click handler
  document.querySelectorAll('#layerContextMenu .ctx-menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = item.dataset.action;
      const id = _ctxLayerId;
      const type =_ctxType;
      hideContextMenu();

      if (type === 'bg') {
        const frame = state.frames.find(f => f.bgLayer);
        if (!frame) return;
        switch (action) {
          case 'rename': {
            const current = frame.bgLayer.name || 'background';
            const name = prompt('Layer name:', current);
            if (name !== null && name.trim()) { frame.bgLayer.name = name.trim(); window.renderAll(); }
            break;
          }
          case 'delete': {
            window.saveHistorySnapshot();
            frame.bgLayer = null;
            window.clearSelection();
            window.renderAll();
            break;
          }
        }
        return;
      }

      if (type === 'frame') {
        const frame = state.frames.find(f => f.id === id);
        if (!frame) return;
        switch (action) {
          case 'rename': {
            const name = prompt('Frame name:', frame.name);
            if (name !== null && name.trim()) { frame.name = name.trim(); window.renderAll(); }
            break;
          }
          case 'duplicate': {
            saveHistorySnapshot();
            const newFrame = JSON.parse(JSON.stringify(frame));
            newFrame.id = window.newId();
            newFrame.name = frame.name + ' copy';
            const frameLayers = state.layers.filter(l => l.frameId === frame.id);
            const idMap = {};
            frameLayers.forEach(l => { idMap[l.id] = window.newId(); });
            frameLayers.forEach(l => {
              const clone = JSON.parse(JSON.stringify(l));
              clone.id = idMap[l.id];
              clone.frameId = newFrame.id;
              if (clone.groupId && idMap[clone.groupId]) clone.groupId = idMap[clone.groupId];
              state.layers.push(clone);
            });
            state.frames.push(newFrame);
            state.selectedFrameId = newFrame.id;
            window.renderAll();
            break;
          }
          case 'delete': {
            if (state.frames.length <= 1) return;
            saveHistorySnapshot();
            state.layers = state.layers.filter(l => l.frameId !== frame.id);
            state.frames = state.frames.filter(f => f.id !== frame.id);
            if (state.selectedFrameId === frame.id) state.selectedFrameId = state.frames[0]?.id || null;
            window.clearSelection();
            window.renderAll();
            break;
          }
        }
        return;
      }

      if (!id && id !== 'BG') return;
      switch (action) {
        case 'group':
          createGroupFromSelection();
          break;
        case 'ungroup': {
          const layer = state.layers.find(l => l.id === id);
          if (layer && layer.isGroup) ungroupLayer(id);
          break;
        }
        case 'frameSelection':
          frameSelection();
          break;
        case 'bringFront':
          bringToFront(id);
          break;
        case 'bringForward':
          moveLayerZ(id, 'up');
          break;
        case 'sendBack':
          sendToBack(id);
          break;
        case 'sendBackward':
          moveLayerZ(id, 'down');
          break;
        case 'rename':
          renameLayer(id);
          break;
        case 'duplicate':
          duplicateLayer(id);
          break;
        case 'delete':
          saveHistorySnapshot();
          deleteLayer(id);
          break;
        case 'lock':
          toggleLayerLock(id);
          break;
        case 'hide':
          toggleLayerVisibility(id);
          break;
      }
    });
  });
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\panel.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Right Panel (Layer Controls)
//
// Everything that renders into #layerControls: crop UI, quick actions,
// frame picker, image picker, position/size/rotate/scale sliders,
// style grid, border/radius controls, stroke, shadow.
//
// Also includes the small helpers it calls:
//   _updateMatchBgResButton, renderGradientGrid,_resizeLayerToMedia,
//   _buildPickerThumb, renderBgImagePicker,_wireCanvasFxControls.
//
// Dependencies:
//   - state (singleton)
//   - currentFrame, selectedLayerObj, selectLayer, deleteLayer,
//     duplicateLayer, centerLayer, bringToFront, sendToBack,
//     moveLayerZ â€” via window.*(modules)
//   - setGradientBg, setImageBg â€” via window.* (modules)
//   - BORDER_PRESETS â€” via window.*(constants)
//   - fitZoom, renderAll, syncInputs â€” via window.* (modules)
//   - updateSelectedLayerStage, updateCanvasSelection,
//     enterCropMode, exitCropMode â€” via window.*(transform)
//   - renderCanvas â€” via window.* (legacy, not yet extracted)
//
// Extraction step 2 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from '../state.js';
import { getLayerCapabilities } from '../capabilities.js';
import { currentFrame } from '../frames.js';
import { selectedLayerObj } from '../layers.js';
import { GRADIENTS } from '../constants.js';
import { _esc } from '../utils.js';

// â”€â”€â”€ _updateMatchBgResButton â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function_updateMatchBgResButton() {
  const btn = document.getElementById('matchBgResBtn');
  const hint = document.getElementById('matchBgResHint');
  if (!btn || !hint) return;
  if (!state.bgLayer || !state.bgLayer.image) {
    btn.style.display = 'none';
    return;
  }
  const url = state.bgLayer.image;
  if (/\.(mp4|webm|mov|m4v)$/i.test(url) || url.startsWith('data:video/')) {
    btn.style.display = 'none';
    return;
  }
  const probe = new Image();
  probe.onload = () => {
    const w = probe.naturalWidth, h = probe.naturalHeight;
    if (!w || !h) { btn.style.display = 'none'; return; }
    if (w === state.canvas.width && h === state.canvas.height) {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = '';
    hint.textContent = `${w}أ—${h}`;
    btn.onclick = () => {
      state.canvas.width = w;
      state.canvas.height = h;
      const cw = document.getElementById('canvasW');
      const ch = document.getElementById('canvasH');
      if (cw) cw.value = w;
      if (ch) ch.value = h;
      if (state.bgLayer) {
        state.bgLayer.width = w;
        state.bgLayer.height = h;
        state.bgLayer.x = 0;
        state.bgLayer.y = 0;
      }
      if (state.fitToWindow) state.zoom = window.fitZoom();
      window.renderAll();
      btn.style.display = 'none';
    };
  };
  probe.onerror = () => { btn.style.display = 'none'; };
  probe.src = url;
}

// â”€â”€â”€ renderGradientGrid â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function renderGradientGrid() {
  const grid = document.getElementById('gradientGrid');
  grid.innerHTML = '';
  GRADIENTS.forEach(bg => {
    const sw = document.createElement('div');
    sw.className = 'bg-swatch' + (state.bgGradient === bg.value && !state.bgLayer ? ' active' : '');
    sw.style.background = bg.value;
    sw.dataset.name = bg.name;
    sw.onclick = () => window.setGradientBg(bg.value);
    grid.appendChild(sw);
  });
}

// â”€â”€â”€ _resizeLayerToMedia â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function_resizeLayerToMedia(layer, url) {
  if (!url || !layer) return;
  const isVid = (typeof window.isVideoSrc === 'function') && window.isVideoSrc(url);
  const fit = (w, h) => {
    if (!w || !h) return;
    const cw = state.canvas.width, ch = state.canvas.height;
    const k = Math.min(cw / w, ch / h, 1);
    const nw = Math.max(40, Math.round(w *k));
    const nh = Math.max(30, Math.round(h* k));
    layer.width = nw; layer.height = nh;
    if (layer.x + nw > cw) layer.x = Math.max(0, Math.round((cw - nw) / 2));
    if (layer.y + nh > ch) layer.y = Math.max(0, Math.round((ch - nh) / 2));
    if (typeof window.updateSelectedLayerStage === 'function' && state.selectedId === layer.id) {
      window.updateSelectedLayerStage();
    } else if (typeof window.renderCanvas === 'function') {
      window.renderCanvas();
    }
    if (typeof window.syncInputs === 'function' && state.selectedId === layer.id) window.syncInputs(layer);
  };
  if (isVid) {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'metadata';
    v.onloadedmetadata = () => fit(v.videoWidth, v.videoHeight);
    v.onerror = () => {};
    v.src = url;
  } else {
    const im = new Image();
    im.onload = () => fit(im.naturalWidth, im.naturalHeight);
    im.onerror = () => {};
    im.src = url;
  }
}

// â”€â”€â”€ _buildPickerThumb â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function_buildPickerThumb(media, onClick, isActive) {
  const t = document.createElement('div');
  t.className = 'pick-thumb' + (isActive ? ' active' : '') + (media.type === 'video' ? ' is-video' : '');
  t.title = media.name + (media.type === 'video' ? ' (video)' : '');
  if (media.type === 'video') {
    t.innerHTML = `<video src="${media.url}" muted preload="metadata"></video>`;
  } else {
    t.style.backgroundImage = `url("${media.url}")`;
  }
  t.onclick = onClick;
  return t;
}

// â”€â”€â”€ renderBgImagePicker â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function renderBgImagePicker() {
  const picker = document.getElementById('bgImagePicker');
  picker.innerHTML = '';
  if (!state.availableImages.length) {
    picker.innerHTML = '<div class="pick-loading">drop images/videos into ControlRoom/images/</div>';
    return;
  }
  state.availableImages.forEach(media => {
    const isActive = state.bgLayer && state.bgLayer.image === media.url;
    picker.appendChild(_buildPickerThumb(media, () => window.setImageBg(media.url), isActive));
  });
}

// â”€â”€â”€ renderLayerControls â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function renderLayerControls() {
  const root = document.getElementById('layerControls');
  if (!state.selectedIds || state.selectedIds.length === 0) {
    root.innerHTML = '<div class="no-selection">no layer selected آ· click a layer or its row</div>';
    return;
  }
  if (state.selectedIds.length > 1) {
    // P4-2: Align & Distribute toolbar for multi-selection
    const ids = state.selectedIds;
    const layers = ids.map(id => state.layers.find(l => l.id === id)).filter(Boolean);

    root.innerHTML = `
      <div style="padding:8px 0 4px;font-size:11px;color:var(--ink-2);">${ids.length} layers selected</div>
      <div class="section-label" style="margin-top:10px;">Align</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
        <button class="btn-secondary" id="alignLeft"    title="Align Left edges">â¬،L</button>
        <button class="btn-secondary" id="alignCenterH" title="Align Centers (H)">â¬،C</button>
        <button class="btn-secondary" id="alignRight"   title="Align Right edges">â¬،R</button>
        <button class="btn-secondary" id="alignTop"     title="Align Top edges">â¬،T</button>
        <button class="btn-secondary" id="alignCenterV" title="Align Centers (V)">â¬،M</button>
        <button class="btn-secondary" id="alignBottom"  title="Align Bottom edges">â¬،B</button>
      </div>
      <div class="section-label">Distribute</div>
      <div style="display:flex;gap:4px;margin-bottom:12px;">
        <button class="btn-secondary" id="distH" title="Distribute Horizontally" style="flex:1">â‡” H</button>
        <button class="btn-secondary" id="distV" title="Distribute Vertically"   style="flex:1">â‡• V</button>
      </div>
      <div class="section-label">Opacity</div>
      <input type="range" id="multiOpacity" min="0" max="100" value="${layers[0]?.opacity ?? 100}" style="width:100%;margin-bottom:4px;">
    `;

    function saveAndRender() {
      window.saveHistorySnapshot && window.saveHistorySnapshot();
      window.renderAll();
    }

    const minX  = () => Math.min(...layers.map(l => l.x));
    const maxR  = () => Math.max(...layers.map(l => l.x + l.width));
    const minY  = () => Math.min(...layers.map(l => l.y));
    const maxB  = () => Math.max(...layers.map(l => l.y + l.height));

    root.querySelector('#alignLeft').onclick    = () => { const v = minX(); layers.forEach(l => { l.x = v; }); saveAndRender(); };
    root.querySelector('#alignRight').onclick   = () => { const v = maxR(); layers.forEach(l => { l.x = v - l.width; }); saveAndRender(); };
    root.querySelector('#alignTop').onclick     = () => { const v = minY(); layers.forEach(l => { l.y = v; }); saveAndRender(); };
    root.querySelector('#alignBottom').onclick  = () => { const v = maxB(); layers.forEach(l => { l.y = v - l.height; }); saveAndRender(); };
    root.querySelector('#alignCenterH').onclick = () => {
      const cx = (minX() + maxR()) / 2;
      layers.forEach(l => { l.x = Math.round(cx - l.width / 2); });
      saveAndRender();
    };
    root.querySelector('#alignCenterV').onclick = () => {
      const cy = (minY() + maxB()) / 2;
      layers.forEach(l => { l.y = Math.round(cy - l.height / 2); });
      saveAndRender();
    };

    // P4-3: Distribute (needs >= 3 layers)
    root.querySelector('#distH').onclick = () => {
      if (layers.length < 3) return;
      const sorted = [...layers].sort((a, b) => a.x - b.x);
      const totalGap = maxR() - minX() - sorted.reduce((s, l) => s + l.width, 0);
      const step = totalGap / (sorted.length - 1);
      let cx = sorted[0].x + sorted[0].width;
      for (let i = 1; i < sorted.length - 1; i++) {
        sorted[i].x = Math.round(cx + step);
        cx = sorted[i].x + sorted[i].width;
      }
      saveAndRender();
    };
    root.querySelector('#distV').onclick = () => {
      if (layers.length < 3) return;
      const sorted = [...layers].sort((a, b) => a.y - b.y);
      const totalGap = maxB() - minY() - sorted.reduce((s, l) => s + l.height, 0);
      const step = totalGap / (sorted.length - 1);
      let cy = sorted[0].y + sorted[0].height;
      for (let i = 1; i < sorted.length - 1; i++) {
        sorted[i].y = Math.round(cy + step);
        cy = sorted[i].y + sorted[i].height;
      }
      saveAndRender();
    };

    // Multi-opacity
    const multiOp = root.querySelector('#multiOpacity');
    if (multiOp) {
      multiOp.oninput = () => {
        const v = parseInt(multiOp.value, 10);
        layers.forEach(l => { l.opacity = v; });
        window.renderAll();
      };
    }

    return;
  }
  const layer = selectedLayerObj();
  const isBg = state.selectedId === 'BG';
  const caps = getLayerCapabilities(layer);

  // Crop mode: collapse panel to focused crop UI
  const inCrop = state.cropMode && state.cropTargetId === layer.id;
  if (inCrop) {
    const c = layer.crop || { top: 0, right: 0, bottom: 0, left: 0 };
    root.innerHTML = `
<div class="crop-mode-banner">
        <b>âœ‚ Crop mode</b><br>
        Drag the 4 amber handles on the canvas, or tweak the sliders
        below. Hit <b>Done</b> to bake the crop into the layer â€” the
        layer will then behave like a freshly added one at the new
        size. <b>Cancel</b> restores the layer.
      </div>
      <div class="crop-grid">
        ${[
          ['top',    'Top',    c.top    || 0],
          ['right',  'Right',  c.right  || 0],
          ['bottom', 'Bottom', c.bottom || 0],
          ['left',   'Left',   c.left   || 0],
        ].map(([k, lbl, v]) => `
          <div class="crop-cell">
            <div class="crop-cell-label"><span>${lbl}</span><span class="v" id="cropV_${k}">${v}%</span></div>
            <input type="range" id="cropS_${k}" min="0" max="95" step="1" value="${v}">
          </div>
        `).join('')}
      </div>
      <div class="crop-mode-actions">
        <button class="btn-primary" id="cropDoneBtn">âœ“ Done</button>
        <button class="btn-secondary" id="cropCancelBtn">âœ• Cancel</button>
      </div>
    `;
    ['top','right','bottom','left'].forEach(side => {
      const s = root.querySelector('#cropS_' + side);
      const v = root.querySelector('#cropV_' + side);
      if (!s) return;
      s.addEventListener('input', () => {
        layer.crop[side] = parseInt(s.value, 10) || 0;
        if (v) v.textContent = layer.crop[side] + '%';
        window.updateSelectedLayerStage();
        window.updateCanvasSelection();
      });
    });
    root.querySelector('#cropDoneBtn').addEventListener('click', () => {
      window.exitCropMode({ commit: true });
    });
    root.querySelector('#cropCancelBtn').addEventListener('click', () => {
      window.exitCropMode({ commit: false });
    });
    return;
  }

  const lockToggle = isBg ? '' : `
<button class="btn-secondary ${layer.locked ? 'active' : ''}" data-q="lock" title="Lock layer">ًں”’</button>`;
  const cropToggle = isBg ? '' : `
<button class="btn-secondary ${state.cropMode && state.cropTargetId === layer.id ? 'active' : ''}"
            data-q="crop-mode" title="Crop on canvas (Esc to exit)">âœ‚</button>`;

  root.innerHTML = `
    <div class="quick-actions">
      ${isBg ? '' : '<button class="btn-secondary" data-q="dup" title="Duplicate (Ctrl+D)">âژک</button>'}
      <button class="btn-secondary" data-q="center" title="Center on canvas">âٹ•</button>
      ${isBg ? '' : '<button class="btn-secondary" data-q="front" title="Bring to front">â¤´</button>'}
      ${isBg ? '' : '<button class="btn-secondary" data-q="back" title="Send to back">â¤µ</button>'}
      ${cropToggle}
      ${lockToggle}
      ${isBg ? '' : '<button class="btn-secondary" data-q="del" title="Delete (Del)" style="grid-column: span 6; color: var(--danger)">âœ• Delete</button>'}
    </div>

    ${(!caps.deviceSkin || isBg) ? '' : `
    <div class="section-label" style="margin-top:8px"><span>FRAME</span></div>
    <div class="option-grid" id="frameGrid">
      <button class="option-card ${layer.deviceSkin === 'browser' ? 'active' : ''}" data-device-skin="browser"><span class="option-card-icon">â–¢</span>Browser</button>
      <button class="option-card ${layer.deviceSkin === 'phone' ? 'active' : ''}" data-device-skin="phone"><span class="option-card-icon">â–¯</span>Phone</button>
      <button class="option-card ${layer.deviceSkin === 'laptop' ? 'active' : ''}" data-device-skin="laptop"><span class="option-card-icon">â—°</span>Laptop</button>
      <button class="option-card ${layer.deviceSkin === 'tablet' ? 'active' : ''}" data-device-skin="tablet"><span class="option-card-icon">â–­</span>Tablet</button>
      <button class="option-card ${layer.deviceSkin === 'none' ? 'active' : ''}" data-device-skin="none" style="grid-column:span 2"><span class="option-card-icon">â—‹</span>No frame</button>
    </div>`}

    ${!caps.imagePicker ? '' : `
    <div class="section-label" style="margin-top:12px"><span>IMAGE</span></div>
    <div class="image-picker" id="layerImagePicker">${state.availableImages.length === 0 ? '<div class="pick-loading">no images</div>' : ''}</div>
    <label class="upload-mini">
      â†‘ Upload screenshot or video
      <input type="file" accept="image/*,video/*" id="layerUpload" style="display:none">
    </label>
    <input type="text" class="url-input" id="layerUrlInput" placeholder="https://â€¦">
    `}

    ${isBg ? '' : `
    <div class="section-label" style="margin-top:12px"><span>POSITION & SIZE</span></div>`}
    ${!caps.resize || isBg ? '' : `
    <div class="field-row">
      <label>X</label><input class="num-input" type="number" id="lc_x" value="${layer.x}">
      <label>Y</label><input class="num-input" type="number" id="lc_y" value="${layer.y}">
    </div>
    <div class="field-row">
      <label>W</label><input class="num-input" type="number" id="lc_w" value="${layer.width}">
      <label>H</label><input class="num-input" type="number" id="lc_h" value="${layer.height}">
    </div>

    <div class="slider-row" style="margin-top:10px">
      <div class="slider-label">
        <span>Rotate</span>
        <span class="slider-value" id="lc_rv_wrap"
              title="Click to reset to 0آ°"
              style="cursor:pointer;user-select:none">
          <span id="lc_rv">${layer.rotate || 0}</span>آ°
        </span>
      </div>
      <input type="range" id="lc_rotate" min="-180" max="180" step="1" value="${layer.rotate || 0}">
    </div>
    <div class="slider-row">
      <div class="slider-label">
        <span>Scale</span>
        <span class="slider-value" id="lc_sv_wrap"
              title="Click to reset to 100%"
              style="cursor:pointer;user-select:none">
          <span id="lc_sv">${((layer.scale || 1)*100).toFixed(0)}</span>%
        </span>
      </div>
      <input type="range" id="lc_scale" min="10" max="300" value="${((layer.scale || 1)*100).toFixed(0)}">
    </div>

    `}
    ${!caps.fill ? '' : `
    <div class="section-label" style="margin-top:12px"><span>${caps.typography ? 'TEXT COLOR' : 'FILL'}</span></div>
    <div class="field-row">
      <input type="color" id="lc_fillcolor"
             value="${layer.fillColor || '#cfcfd6'}"
             style="grid-column: span 2; height: 28px; padding: 2px; cursor: pointer">
      <label>Opacity</label>
      <input class="num-input" type="number" id="lc_fillopacity" min="0" max="100" value="${layer.fillOpacity != null ? layer.fillOpacity : 100}">
    </div>
    `}

    ${!caps.typography ? '' : `
    <div class="section-label" style="margin-top:12px"><span>TYPOGRAPHY</span></div>
    <div class="field-row">
      <label>Font</label>
      <select id="lc_font" class="num-input" style="grid-column:span 3">
        ${['Inter','Roboto','DM Sans','Plus Jakarta Sans','Outfit','Sora','Space Grotesk','IBM Plex Mono','Playfair Display','Merriweather'].map(f =>
          `<option value="${f}" ${(layer.fontFamily||'Inter')===f?'selected':''}>${f}</option>`
        ).join('')}
      </select>
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Size</label>
      <input class="num-input" type="number" id="lc_fontSize" min="4" max="400" value="${layer.fontSize||16}">
      <label>Weight</label>
      <select id="lc_fontWeight" class="num-input">
        ${[['100','Thin'],['200','ExLight'],['300','Light'],['400','Regular'],['500','Medium'],['600','SemiBold'],['700','Bold'],['800','ExBold'],['900','Black']].map(([v,l]) =>
          `<option value="${v}" ${(layer.fontWeight||'400')===v?'selected':''}>${l}</option>`
        ).join('')}
      </select>
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Align</label>
      <div style="display:flex;gap:4px;grid-column:span 3">
        ${[['left','â†گ'],['center','â†”'],['right','â†’']].map(([v,ic]) =>
          `<button class="btn-secondary ${(layer.textAlign||'left')===v?'active':''}" data-textalign="${v}" style="flex:1;padding:4px">${ic}</button>`
        ).join('')}
      </div>
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Line H</label>
      <input class="num-input" type="number" id="lc_lineH" min="0.5" max="4" step="0.1" value="${layer.lineHeight||1.5}">
      <label>Spacing</label>
      <input class="num-input" type="number" id="lc_letterSpacing" min="-5" max="50" step="0.5" value="${layer.letterSpacing||0}">
    </div>
    <div class="section-label" style="margin-top:10px"><span>TEXT BACKGROUND</span></div>
    <div class="field-row">
      <input type="color" id="lc_textbg"
             value="${layer.textBgColor || '#00000000'}"
             style="grid-column: span 2; height: 28px; padding: 2px; cursor: pointer">
      <label>Opacity</label>
      <input class="num-input" type="number" id="lc_textbgopacity" min="0" max="100" value="${layer.textBgOpacity != null ? layer.textBgOpacity : 0}">
    </div>
    `}

    ${(!caps.fill || caps.typography) ? '' : `
    <div class="section-label" style="margin-top:12px"><span>STYLE</span></div>
    <div class="style-grid">
      ${[
        ['default',      'Default',      'linear-gradient(135deg,#e8e8ec,#cfcfd6)'],
        ['glass_light',  'Glass Light',  'linear-gradient(135deg,rgba(255,255,255,0.6),rgba(255,255,255,0.25)),linear-gradient(135deg,#d8d8e0,#b8b8c2)'],
        ['glass_dark',   'Glass Dark',   'linear-gradient(135deg,rgba(40,42,50,0.7),rgba(20,22,28,0.45))'],
        ['liquid_glass', 'Liquid',       'linear-gradient(135deg,rgba(255,180,90,0.9),rgba(255,90,140,0.7),rgba(100,140,255,0.85))'],
        ['inset_light',  'Inset Light',  'linear-gradient(135deg,#f3f3f5,#e0e0e6)'],
        ['inset_dark',   'Inset Dark',   'linear-gradient(135deg,#3a3c44,#1e2026)'],
        ['outline',      'Outline',      'transparent'],
        ['border',       'Border',       'linear-gradient(135deg,#fff,#f0f0f4)'],
      ].map(([k, lbl, swatch]) => `
        <button class="style-card ${(layer.style || 'default') === k ? 'active' : ''}"
                data-style="${k}" title="${lbl}">
          <span class="style-swatch" style="background:${swatch};
                       ${k === 'outline' ? 'border:2px solid rgba(255,255,255,0.5);' : ''}
                       ${k === 'border' ? 'box-shadow: inset 0 0 0 4px rgba(255,255,255,0.85);' : ''}"></span>
          <span class="style-label">${lbl}</span>
        </button>
      `).join('')}
    </div>`}

    ${!caps.cornerRadius ? '' : `
    <div class="section-label" style="margin-top:14px"><span>BORDER</span></div>
    <div class="border-row">
      ${[['sharp','â–¢ Sharp'], ['curved','â–£ Curved'], ['round','â—ڈ Round']].map(([k, lbl]) => `
        <button class="border-card" data-border="${k}">${lbl}</button>
      `).join('')}
    </div>
    <div class="slider-row" style="margin-top:6px">
      <div class="slider-label">
        <span>Radius (all)</span>
        <span class="slider-value" id="lc_radv_wrap" title="Click to reset to 0"
              style="cursor:pointer;user-select:none">
          <span id="lc_radv">${layer.radius || 0}</span>px
        </span>
      </div>
      <input type="range" id="lc_radius" min="0" max="400" value="${layer.radius || 0}">
    </div>
    `}
    ${!caps.perCornerRadius ? '' : `
    <div class="crop-grid" style="margin-top:6px">
      ${[
        ['tl','TL',(layer.radiusCorners && layer.radiusCorners.tl) || 0],
        ['tr','TR',(layer.radiusCorners && layer.radiusCorners.tr) || 0],
        ['bl','BL',(layer.radiusCorners && layer.radiusCorners.bl) || 0],
        ['br','BR',(layer.radiusCorners && layer.radiusCorners.br) || 0],
      ].map(([k, lbl, v]) => `
        <div class="crop-cell">
          <div class="crop-cell-label"><span>${lbl}</span><span class="v" id="cornerV_${k}">${v}px</span></div>
          <input type="range" id="cornerS_${k}" min="0" max="400" step="1" value="${v}">
        </div>
      `).join('')}
    </div>
    `}
    ${!caps.stroke ? '' : `
    <div class="slider-row" style="margin-top:8px">
      <div class="slider-label">
        <span>Stroke</span>
        <span class="slider-value"><span id="lc_strokev">${layer.borderWidth || 0}</span>px</span>
      </div>
      <input type="range" id="lc_stroke" min="0" max="40" value="${layer.borderWidth || 0}">
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Colour</label>
      <input type="color" id="lc_strokecolor"
             value="${layer.borderColor || '#000000'}"
             style="grid-column: span 3; height: 28px; padding: 2px; cursor: pointer">
    </div>
    `}
    ${!caps.shadow ? '' : `
    <div class="section-label" style="margin-top:12px"><span>SHADOW</span></div>
    <div class="field-row" style="margin-top:4px">
      ${['none','sm','md','lg','xl'].map(k =>
        `<button class="btn-secondary ${(layer.shadow||'none')===k?'active':''}" data-shadow="${k}" style="flex:1;font-size:10px;padding:3px 0">${k}</button>`
      ).join('')}
    </div>
    `}
  `;

  // Quick actions
  root.querySelectorAll('[data-q]').forEach(btn => {
    btn.onclick = () => {
      const id = state.selectedId;
      switch (btn.dataset.q) {
        case 'dup': window.duplicateLayer(id); break;
        case 'center': window.centerLayer(id); break;
        case 'front': window.bringToFront(id); break;
        case 'back': window.sendToBack(id); break;
        case 'lock':
          if (id !== 'BG') {
            const l = state.layers.find(x => x.id === id);
            if (l) { l.locked = !l.locked; window.renderAll(); }
          }
          break;
        case 'del': window.deleteLayer(id); break;
        case 'crop-mode':
          if (id === 'BG') break;
          if (state.cropMode && state.cropTargetId === id) {
            window.exitCropMode();
          } else {
            window.enterCropMode(id);
          }
          renderLayerControls();
          break;
      }
    };
  });

  // Device skin buttons
  root.querySelectorAll('[data-device-skin]').forEach(btn => {
    btn.onclick = () => {
      layer.deviceSkin = btn.dataset.deviceSkin;
      root.querySelectorAll('[data-device-skin]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderAll();
    };
  });

  // Image picker
  const picker = root.querySelector('#layerImagePicker');
  if (picker && state.availableImages.length) {
    state.availableImages.forEach(media => {
      const isActive = layer.image === media.url;
      picker.appendChild(_buildPickerThumb(media, () => {
        layer.image = media.url;
        window.renderAll();
        _resizeLayerToMedia(layer, media.url);
      }, isActive));
    });
  }
  const upload = root.querySelector('#layerUpload');
  if (upload) upload.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      layer.image = ev.target.result;
      window.renderAll();
      _resizeLayerToMedia(layer, ev.target.result);
    };
    reader.readAsDataURL(f);
  });
  const urlInput = root.querySelector('#layerUrlInput');
  if (urlInput) urlInput.addEventListener('change', e => {
    if (e.target.value) {
      const url = e.target.value.trim();
      layer.image = url;
      window.renderAll();
      _resizeLayerToMedia(layer, url);
    }
  });

  // Position / size inputs
  ['x','y','w','h'].forEach(k => {
    const el = root.querySelector('#lc_' + k);
    if (!el) return;
    el.addEventListener('input', () => {
      const v = parseInt(el.value, 10) || 0;
      if (k === 'w') layer.width = v;
      else if (k === 'h') layer.height = v;
      else layer[k] = v;
      window.updateSelectedLayerStage();
    });
  });

  // Rotate (P5-3: Shift â†’ snap to 15آ°)
  const rot = root.querySelector('#lc_rotate');
  if (rot) rot.addEventListener('input', (ev) => {
    let v = parseInt(rot.value, 10);
    if (ev.shiftKey) {
      v = Math.round(v / 15) * 15;
      rot.value = v;
    } else if (Math.abs(v) <= 2) {
      v = 0; rot.value = 0;
    }
    layer.rotate = v;
    root.querySelector('#lc_rv').textContent = v;
    window.updateSelectedLayerStage();
  });
  const rvWrap = root.querySelector('#lc_rv_wrap');
  if (rvWrap) rvWrap.addEventListener('click', () => {
    layer.rotate = 0;
    if (rot) rot.value = 0;
    const rv = root.querySelector('#lc_rv');
    if (rv) rv.textContent = 0;
    window.updateSelectedLayerStage();
  });

  // Scale
  const scl = root.querySelector('#lc_scale');
  if (scl) scl.addEventListener('input', () => {
    let v = parseInt(scl.value, 10);
    if (Math.abs(v - 100) <= 3) { v = 100; scl.value = 100; }
    layer.scale = v / 100;
    root.querySelector('#lc_sv').textContent = v;
    window.updateSelectedLayerStage();
  });
  const svWrap = root.querySelector('#lc_sv_wrap');
  if (svWrap) svWrap.addEventListener('click', () => {
    layer.scale = 1;
    if (scl) scl.value = 100;
    const sv = root.querySelector('#lc_sv');
    if (sv) sv.textContent = 100;
    window.updateSelectedLayerStage();
  });

  // Radius (master)
  const rad = root.querySelector('#lc_radius');
  if (rad) rad.addEventListener('input', () => {
    layer.radius = parseInt(rad.value, 10) || 0;
    layer.radiusCorners = null;
    ['tl','tr','bl','br'].forEach(k => {
      const s = root.querySelector('#cornerS_' + k);
      const v = root.querySelector('#cornerV_' + k);
      if (s) s.value = layer.radius;
      if (v) v.textContent = layer.radius + 'px';
    });
    root.querySelector('#lc_radv').textContent = rad.value;
    window.updateSelectedLayerStage();
  });
  const radvWrap = root.querySelector('#lc_radv_wrap');
  if (radvWrap) radvWrap.addEventListener('click', () => {
    layer.radius = 0;
    layer.radiusCorners = null;
    if (rad) rad.value = 0;
    root.querySelector('#lc_radv').textContent = 0;
    ['tl','tr','bl','br'].forEach(k => {
      const s = root.querySelector('#cornerS_' + k);
      const v = root.querySelector('#cornerV_' + k);
      if (s) s.value = 0;
      if (v) v.textContent = '0px';
    });
    window.updateSelectedLayerStage();
  });

  // Per-corner radius sliders
  ['tl','tr','bl','br'].forEach(k => {
    const s = root.querySelector('#cornerS_' + k);
    const v = root.querySelector('#cornerV_' + k);
    if (!s) return;
    s.addEventListener('input', () => {
      if (!layer.radiusCorners) {
        layer.radiusCorners = {
          tl: layer.radius || 0, tr: layer.radius || 0,
          bl: layer.radius || 0, br: layer.radius || 0,
        };
      }
      layer.radiusCorners[k] = parseInt(s.value, 10) || 0;
      if (v) v.textContent = layer.radiusCorners[k] + 'px';
      window.updateSelectedLayerStage();
    });
  });

  // Border stroke
  const stroke = root.querySelector('#lc_stroke');
  if (stroke) stroke.addEventListener('input', () => {
    layer.borderWidth = parseInt(stroke.value, 10) || 0;
    root.querySelector('#lc_strokev').textContent = layer.borderWidth;
    window.updateSelectedLayerStage();
  });
  const strokeColor = root.querySelector('#lc_strokecolor');
  if (strokeColor) strokeColor.addEventListener('input', () => {
    layer.borderColor = strokeColor.value;
    window.updateSelectedLayerStage();
  });

  // Fill color & opacity
  const fillColor = root.querySelector('#lc_fillcolor');
  if (fillColor) fillColor.addEventListener('input', () => {
    layer.fillColor = fillColor.value;
    window.updateSelectedLayerStage();
    // If text, re-render text content (color applies to text)
    if (layer.textLayer) window.renderAll();
  });
  const fillOpacity = root.querySelector('#lc_fillopacity');
  if (fillOpacity) fillOpacity.addEventListener('input', () => {
    layer.fillOpacity = Math.max(0, Math.min(100, parseInt(fillOpacity.value, 10) || 0));
    window.updateSelectedLayerStage();
  });

  // Typography controls
  const fontEl = root.querySelector('#lc_font');
  if (fontEl) fontEl.addEventListener('change', () => {
    layer.fontFamily = fontEl.value;
    window.renderAll();
  });
  const fontSizeEl = root.querySelector('#lc_fontSize');
  if (fontSizeEl) fontSizeEl.addEventListener('input', () => {
    layer.fontSize = parseFloat(fontSizeEl.value) || 16;
    window.renderAll();
  });
  const fontWeightEl = root.querySelector('#lc_fontWeight');
  if (fontWeightEl) fontWeightEl.addEventListener('change', () => {
    layer.fontWeight = fontWeightEl.value;
    window.renderAll();
  });
  const lineHEl = root.querySelector('#lc_lineH');
  if (lineHEl) lineHEl.addEventListener('input', () => {
    layer.lineHeight = parseFloat(lineHEl.value) || 1.5;
    window.renderAll();
  });
  const letterSpEl = root.querySelector('#lc_letterSpacing');
  if (letterSpEl) letterSpEl.addEventListener('input', () => {
    layer.letterSpacing = parseFloat(letterSpEl.value) || 0;
    window.renderAll();
  });
  root.querySelectorAll('[data-textalign]').forEach(btn => {
    btn.addEventListener('click', () => {
      layer.textAlign = btn.dataset.textalign;
      root.querySelectorAll('[data-textalign]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderAll();
    });
  });

  // Text background
  const textBgEl = root.querySelector('#lc_textbg');
  if (textBgEl) textBgEl.addEventListener('input', () => {
    layer.textBgColor = textBgEl.value;
    window.renderAll();
  });
  const textBgOpEl = root.querySelector('#lc_textbgopacity');
  if (textBgOpEl) textBgOpEl.addEventListener('input', () => {
    layer.textBgOpacity = Math.max(0, Math.min(100, parseInt(textBgOpEl.value, 10) || 0));
    window.renderAll();
  });

  // Shadow chip buttons
  root.querySelectorAll('[data-shadow]').forEach(btn => {
    btn.addEventListener('click', () => {
      layer.shadow = btn.dataset.shadow;
      root.querySelectorAll('[data-shadow]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.updateSelectedLayerStage();
    });
  });

  // Style swatches
  root.querySelectorAll('[data-style]').forEach(card => {
    card.addEventListener('click', () => {
      layer.style = card.dataset.style;
      root.querySelectorAll('[data-style]').forEach(b => b.classList.remove('active'));
      card.classList.add('active');
      window.updateSelectedLayerStage();
    });
  });

  // Border presets
  root.querySelectorAll('[data-border]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = window.BORDER_PRESETS[btn.dataset.border];
      if (r === undefined) return;
      layer.radius = r;
      const slider = root.querySelector('#lc_radius');
      if (slider) slider.value = r;
      const lbl = root.querySelector('#lc_radv');
      if (lbl) lbl.textContent = r;
      window.updateSelectedLayerStage();
    });
  });
}

// â”€â”€â”€ _wireCanvasFxControls â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Canvas-level FX controls in the left sidebar (Noise, Blur, Scene, VFX).
// Wired once on boot â€” sidebar HTML is static.
export function_wireCanvasFxControls() {
  const noise = document.getElementById('bgNoiseSlider');
  const noiseV = document.getElementById('bgNoiseVal');
  if (noise) noise.addEventListener('input', () => {
    state.bgNoise = parseInt(noise.value, 10) || 0;
    if (noiseV) noiseV.textContent = state.bgNoise;
    window.renderCanvas();
  });

  const blur = document.getElementById('bgBlurSlider');
  const blurV = document.getElementById('bgBlurVal');
  if (blur) blur.addEventListener('input', () => {
    state.bgBlur = parseInt(blur.value, 10) || 0;
    if (blurV) blurV.textContent = state.bgBlur;
    window.renderCanvas();
  });

  document.querySelectorAll('#sceneRow [data-scene]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.shadowScene = btn.dataset.scene;
      document.querySelectorAll('#sceneRow [data-scene]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderCanvas();
    });
  });
  document.querySelectorAll('#scenePosRow [data-scene-pos]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.shadowScenePosition = btn.dataset.scenePos;
      document.querySelectorAll('#scenePosRow [data-scene-pos]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderCanvas();
    });
  });
  const strength = document.getElementById('sceneStrengthSlider');
  const strengthV = document.getElementById('sceneStrengthVal');
  if (strength) strength.addEventListener('input', () => {
    state.shadowSceneStrength = parseInt(strength.value, 10) || 0;
    if (strengthV) strengthV.textContent = state.shadowSceneStrength;
    window.renderCanvas();
  });

  document.querySelectorAll('#vfxRow [data-vfx], .fx-row [data-vfx]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.vfx = btn.dataset.vfx;
      document.querySelectorAll('[data-vfx]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderCanvas();
    });
  });
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\popups.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Popups Manager
//
// Centralized source for showing/hiding ALL popups/modals in the app.
// Replaces scattered show/hide logic with a single source of truth.
//
// Extraction step 7a of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

let _openPopupId = null;

export function showPopup(id) {
  closeAllPopups();
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('visible');
    _openPopupId = id;
  }
}

export function hidePopup(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('visible');
    if (_openPopupId === id)_openPopupId = null;
  }
}

export function closeAllPopups() {
  document.querySelectorAll('.ctx-menu.visible, .modal-overlay[style*="flex"], .modal-overlay[style*="block"]').forEach(el => {
    el.classList.remove('visible');
    el.style.display = 'none';
  });
  _openPopupId = null;
}

export function isPopupOpen(id) {
  return _openPopupId === id;
}

export function getOpenPopupId() {
  return _openPopupId;
}
`

### C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\text-layer.js

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” Inline Text Editing
//
// Provides double-click-to-edit on text layers.  The text content
// becomes contenteditable; blur or Escape commits the changes.
//
// Dependencies:
//   - state (singleton)
//   - saveHistorySnapshot (history)
//   - renderAll (via window â€” full re-render after edit)
//
// Extraction step 9C of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { state } from '../state.js';
import { saveHistorySnapshot } from '../history.js';

// â”€â”€â”€ _enterTextEdit â€” make text layer editable on canvas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function _enterTextEdit(layer) {
  if (!layer || !layer.textLayer) return;
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const stage = canvas.querySelector(`.layer-stage[data-id="${layer.id}"]`);
  if (!stage) return;
  const content = stage.querySelector('.layer-content');
  if (!content) return;

  // Snapshot for undo
  saveHistorySnapshot();

  // Make the text container contenteditable
  const textEl = content.querySelector('[data-text-body]') || content;
  textEl.contentEditable = 'true';
  textEl.focus();
  stage.classList.add('text-editing');

  // Select all text on focus
  const sel = window.getSelection();
  if (sel) {
    const range = document.createRange();
    range.selectNodeContents(textEl);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  // Commit on blur
  const onBlur = () => {
    textEl.contentEditable = 'false';
    textEl.removeEventListener('blur', onBlur);
    textEl.removeEventListener('keydown', onKey);
    stage.classList.remove('text-editing');
    _commitText(layer, textEl);
  };

  // Commit on Escape, allow normal typing otherwise
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      textEl.blur();
    }
    // Ctrl/Cmd+Enter also commits
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      textEl.blur();
    }
  };

  textEl.addEventListener('blur', onBlur);
  textEl.addEventListener('keydown', onKey);
}

// â”€â”€â”€ _exitTextEdit â€” programmatic exit (e.g. tool switch) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function _exitTextEdit(commit = true) {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const editing = canvas.querySelector('.layer-stage.text-editing');
  if (!editing) return;
  const id = editing.dataset.id;
  const layer = state.layers.find(l => l.id === id);
  const textEl = editing.querySelector('[data-text-body]') || editing.querySelector('.layer-content');
  if (textEl && commit && layer) {
    _commitText(layer, textEl);
  }
  textEl.contentEditable = 'false';
  editing.classList.remove('text-editing');
}

// â”€â”€â”€ _commitText â€” save edited text back to layer state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function _commitText(layer, textEl) {
  const newText = textEl.innerText || textEl.textContent || '';
  if (newText !== layer.text) {
    layer.text = newText;
    // Re-render to pick up any size changes
    if (typeof window.renderAll === 'function') window.renderAll();
  }
}
`

## 2. mockup_studio.html

`html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mockup Studio آ· ControlRoom</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Inter+Mono:wght@400;500&display=swap" rel="stylesheet">
<!--
  Stage 18.6 â€” export engine swap.
  html-to-image uses SVG foreignObject to render the DOM, which means
  the browser itself does the rasterization. CSS transforms, video
  elements, box-shadow, border-radius all render exactly as they
  appear on screen. html2canvas (the previous engine) manually
  re-implements rendering and mis-handled nested transforms â€” the
  user saw distorted/overlapping layers in the exported PNG.
-->
<script src="https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/dist/html-to-image.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<!--
  Stage 18.10 â€” moveable.js removed. The library + my integration
  + the parent transform:scale + my translate3d positioning created
  more friction than it solved (layers jumping mid-drag). Falling
  back to the simplest possible custom drag handler (Stage 18.7
  baseline) â€” no perf hacks, just composed transform + RAF.
-->

<style>
/*
 * Apple design system â€” adapted for a creative-tool UI.
 * Sources: DESIGN-apple.md (colors, typography, radius, spacing, elevation).
 * Dark surfaces match Apple's product tiles; single accent = Action Blue.
 * SF Pro is resolved via system-ui on macOS/iOS; Inter is the open
 * fallback on other platforms (with font-feature-settings: "ss03").
 */
:root {
  /* â”€â”€â”€ Surfaces (Apple dark palette) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --canvas:     #000000;
  --surface-0:  #1d1d1f;
  --surface-1:  #272729;
  --surface-2:  #2a2a2c;
  --surface-3:  #333333;
  --surface-4:  #3d3d3d;

  /* â”€â”€â”€ Lines (hairlines, not borders) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --line:        rgba(255, 255, 255, 0.08);
  --line-strong: rgba(255, 255, 255, 0.18);

  /* â”€â”€â”€ Ink (Apple body-on-dark palette) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --ink-1: #f5f5f7;
  --ink-2: #a1a1a6;
  --ink-3: #6e6e73;
  --ink-4: #424245;

  /* â”€â”€â”€ Brand â€” single accent: Action Blue â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --accent:        #0066cc;
  --accent-strong: #0071e3;
  --accent-deep:   #004999;
  --accent-glow:   rgba(0, 102, 204, 0.20);
  --accent-edge:   rgba(0, 102, 204, 0.45);
  --accent-soft:   rgba(0, 102, 204, 0.08);
  --accent-on-dark: #2997ff;

  /* â”€â”€â”€ Semantic â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --danger:  #ff453a;
  --success: #30d158;
  --warning: #ff9f0a;

  /* â”€â”€â”€ Apple radius scale â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --r-xs:  5px;
  --r-sm:  8px;
  --r-md:  11px;
  --r-lg:  18px;
  --r-xl:  22px;
  --r-pill: 9999px;

  /* â”€â”€â”€ Motion (Apple ease-out spring) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --t-fast:   0.15s;
  --t-med:    0.25s;
  --t-slow:   0.35s;

  /* â”€â”€â”€ Apple product shadow (the only shadow in the system) */
  --shadow-product: 0 3px 5px 30px rgba(0, 0, 0, 0.22);

  /* â”€â”€â”€ Legacy aliases â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  --bg-primary:     var(--canvas);
  --bg-secondary:   var(--surface-0);
  --bg-tertiary:    var(--surface-2);
  --bg-quaternary:  var(--surface-3);
  --border:         var(--line);
  --border-strong:  var(--line-strong);
  --text-primary:   var(--ink-1);
  --text-secondary: var(--ink-2);
  --text-tertiary:  var(--ink-3);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; overflow: hidden; }
body {
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  font-feature-settings: 'ss03' 1;
  background: var(--canvas);
  color: var(--ink-1);
  font-size: 13px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  letter-spacing: -0.01em;
  line-height: 1.47;
}
button { font-family: inherit; }
::selection { background: var(--accent-edge); color: var(--ink-1); }

.app {
  display: grid;
  grid-template-columns: 280px 1fr 270px;
  height: 100vh;
  position: relative;
}

/* â”€â”€â”€ Sidebars (Apple dark-tile aesthetic) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

.sidebar {
  background: var(--surface-0);
  overflow-y: auto;
  padding: 20px 18px;
  -webkit-font-smoothing: antialiased;
}
.sidebar-left { border-right: 1px solid var(--line); }
.sidebar-right { border-left: 1px solid var(--line); }
.sidebar::-webkit-scrollbar { width: 6px; }
.sidebar::-webkit-scrollbar-track { background: transparent; }
.sidebar::-webkit-scrollbar-thumb {
  background: var(--surface-3);
  border-radius: 3px;
}
.sidebar::-webkit-scrollbar-thumb:hover { background: var(--surface-4); }

/* Brand block â€” Apple-style wordmark with pill-shaped mark. */
.brand {
  display: flex; align-items: center; gap: 12px;
  margin-bottom: 24px; padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
}
.brand-mark {
  width: 34px; height: 34px;
  border-radius: var(--r-sm);
  background: var(--accent);
  display: grid; place-items: center;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 17px;
  color: #fff;
  letter-spacing: -0.02em;
}
.brand-name {
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 15px;
  line-height: 1.19;
  letter-spacing: -0.02em;
  color: var(--ink-1);
  margin-bottom: 2px;
}
.brand-tag {
  font-size: 10px;
  color: var(--ink-3);
  letter-spacing: 0.012em;
  font-weight: 500;
  display: flex; align-items: center; gap: 5px;
}
.brand-tag::before {
  content: '';
  width: 5px; height: 5px;
  background: var(--success);
  border-radius: 50%;
  opacity: 0.7;
}

.section { margin-bottom: 22px; }
.section-label {
  font-size: 10px;
  letter-spacing: 0.012em;
  color: var(--ink-3);
  margin-bottom: 11px;
  font-weight: 600;
  text-transform: uppercase;
  display: flex; align-items: center;
  justify-content: space-between;
}

/* â”€â”€â”€ Form controls â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

.field-row { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; }

/* Stage 19a â€” STYLE preset grid */
.style-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-top: 4px;
}
.style-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 4px 8px;
  border: 1.5px solid transparent;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  cursor: pointer;
  font-family: inherit;
  font-size: 9px;
  letter-spacing: 0.4px;
  color: var(--ink-2);
  transition: border-color var(--t-fast) var(--ease-out),
              background var(--t-fast) var(--ease-out),
              transform var(--t-fast) var(--ease-out);
}
.style-card:active { transform: scale(0.95); }
.style-card:hover {
  border-color: var(--line-strong);
  background: var(--surface-3);
}
.style-card.active {
  border-color: var(--accent-on-dark);
  color: var(--ink-1);
}
.style-swatch {
  display: block;
  width: 100%;
  height: 32px;
  border-radius: var(--r-xs);
}
.style-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }

/* BORDER preset 3-button row */
.border-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-bottom: 6px;
}
.border-card {
  padding: 8px 6px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--ink-2);
  border-radius: var(--r-sm);
  font-family: inherit;
  font-size: 10px;
  letter-spacing: 0.3px;
  cursor: pointer;
  transition: border-color var(--t-fast) var(--ease-out),
              color var(--t-fast) var(--ease-out),
              transform var(--t-fast) var(--ease-out);
}
.border-card:hover { border-color: var(--accent-on-dark); color: var(--ink-1); }
.border-card:active { transform: scale(0.95); }

/* â”€â”€â”€ Stage 19c/d/e â€” FX / Scene / VFX preset rows â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
/* Row of equal-flex buttons used by Bg Effects, Scene, VFX pickers.
   Same visual language as .border-row for consistency. */
.fx-row { display: flex; gap: 6px; margin-top: 4px; }
.fx-card {
  flex: 1;
  padding: 7px 4px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--ink-2);
  border-radius: var(--r-sm);
  font-family: inherit;
  font-size: 10px;
  letter-spacing: 0.3px;
  cursor: pointer;
  transition: border-color var(--t-fast) var(--ease-out),
              color var(--t-fast) var(--ease-out),
              background var(--t-fast) var(--ease-out),
              transform var(--t-fast) var(--ease-out);
  text-align: center;
}
.fx-card:hover { border-color: var(--accent-on-dark); color: var(--ink-1); }
.fx-card:active { transform: scale(0.95); }
.fx-card.active {
  border-color: var(--accent-on-dark);
  color: var(--accent-on-dark);
  background: rgba(41, 151, 255, 0.08);
}
.fx-toggle-row { display: flex; gap: 6px; margin-top: 6px; }
.fx-toggle {
  flex: 1;
  padding: 5px 4px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--ink-2);
  border-radius: var(--r-xs);
  font-size: 9px;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  cursor: pointer;
  transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast),
              transform var(--t-fast);
}
.fx-toggle:active { transform: scale(0.95); }
.fx-toggle.active {
  background: var(--accent-on-dark);
  color: #1d1d1f;
  border-color: var(--accent-on-dark);
}

/* â”€â”€â”€ Stage 19b â€” per-side crop sliders grid (T/R/B/L) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
.crop-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 12px;
  margin-top: 6px;
}
.crop-cell { display: flex; flex-direction: column; gap: 3px; }
.crop-cell-label {
  display: flex; justify-content: space-between;
  font-size: 9px; letter-spacing: 0.8px;
  text-transform: uppercase;
  color: var(--ink-3);
}
.crop-cell-label .v { color: var(--ink-1); font-family: 'SF Mono', ui-monospace, monospace; }
.crop-cell input[type=range] { width: 100%; }

/* â”€â”€â”€ Stage 19f â€” Drafts tree (folders + drafts list) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
.df-folder { margin-bottom: 6px; }
.df-folder-head {
  display: flex; align-items: center; gap: 4px;
  padding: 4px 6px;
  font-size: 10px;
  letter-spacing: 0.8px;
  color: var(--ink-2);
  text-transform: uppercase;
  cursor: pointer;
  border-radius: var(--r-xs);
}
.df-folder-head:hover { background: var(--surface-2); }
.df-folder-actions { margin-left: auto; display: none; gap: 4px; }
.df-folder-head:hover .df-folder-actions { display: flex; }
.df-folder-btn {
  background: none; border: none; color: var(--ink-3);
  cursor: pointer; font-size: 10px; padding: 0 2px;
}
.df-folder-btn:hover { color: var(--accent-on-dark); }
.df-draft {
  display: flex; align-items: center; gap: 6px;
  padding: 5px 6px 5px 16px;
  border-radius: var(--r-xs);
  cursor: pointer;
  font-size: 10px;
  color: var(--ink-1);
}
.df-draft:hover { background: var(--surface-2); }
.df-draft.active { background: rgba(41, 151, 255, 0.10); color: var(--accent-on-dark); }
.df-draft-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.df-draft-actions { display: none; gap: 2px; }
.df-draft:hover .df-draft-actions { display: flex; }
.df-draft-btn {
  background: none; border: none; cursor: pointer;
  color: var(--ink-3);
  font-size: 10px; padding: 0 2px;
}
.df-draft-btn:hover { color: var(--accent-on-dark); }
.df-draft-btn.danger:hover { color: var(--danger); }
.df-empty {
  font-size: 9px;
  color: var(--ink-3);
  padding: 4px 6px;
  font-style: italic;
}

/* â”€â”€â”€ Canvas overlays (noise / scene / vfx) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
/* All three sit inside #canvas at unscaled (1:1) pixel coords so the
   canvas-level transform:scale(zoom) renders them at the same scale
   as the layers. pointer-events:none so they don't eat clicks meant
   for layers or the deselect handler. */
.canvas-bg-fx,
.canvas-scene-overlay,
.canvas-vfx-overlay {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
  pointer-events: none;
}
.canvas-bg-fx { mix-blend-mode: overlay; }

.field-row label { font-size: 10px; color: var(--ink-3); width: 14px; }
.num-input {
  flex: 1; min-width: 0;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  padding: 6px 8px;
  color: var(--ink-1);
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 11px;
  outline: none;
  transition: border-color var(--t-fast) var(--ease-out);
}
.num-input:focus { border-color: var(--accent-on-dark); }

.select {
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  padding: 8px 10px;
  color: var(--ink-1);
  font-family: inherit;
  font-size: 11px;
  outline: none;
  transition: border-color var(--t-fast) var(--ease-out);
}
.select:focus { border-color: var(--accent-on-dark); }

.option-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
.option-card {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-xs);
  padding: 9px 5px;
  cursor: pointer;
  text-align: center;
  font-size: 10px;
  color: var(--ink-2);
  font-weight: 500;
  letter-spacing: 0.3px;
  transition: border-color var(--t-fast) var(--ease-out),
              color var(--t-fast) var(--ease-out),
              background var(--t-fast) var(--ease-out),
              transform var(--t-fast) var(--ease-out);
}
.option-card:hover { border-color: var(--line-strong); color: var(--ink-1); }
.option-card:active { transform: scale(0.95); }
.option-card.active {
  border-color: var(--accent-on-dark);
  color: var(--accent-on-dark);
  background: rgba(41, 151, 255, 0.06);
}
.option-card-icon { display: block; font-size: 13px; margin-bottom: 3px; }

.bg-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
.bg-swatch {
  aspect-ratio: 1;
  border-radius: var(--r-xs);
  cursor: pointer;
  border: 2px solid transparent;
  background-size: cover; background-position: center;
  position: relative;
  overflow: hidden;
  transition: transform var(--t-fast) var(--ease-out);
}
.bg-swatch:hover { transform: scale(1.04); }
.bg-swatch.active { border-color: var(--accent-on-dark); }
.bg-swatch::after {
  content: attr(data-name);
  position: absolute; inset: auto 0 2px 0;
  text-align: center;
  font-size: 8px;
  font-family: 'SF Mono', ui-monospace, monospace;
  color: rgba(255,255,255,0.9);
  text-shadow: 0 1px 2px rgba(0,0,0,0.7);
  letter-spacing: 0.3px;
}

.slider-row { margin-bottom: 10px; }
.slider-label {
  display: flex; justify-content: space-between;
  font-size: 10px; color: var(--ink-2);
  margin-bottom: 4px; letter-spacing: 0.3px;
}
.slider-value {
  font-family: 'SF Mono', ui-monospace, monospace;
  color: var(--ink-1); font-size: 10px;
}
/* Apple-style range sliders â€” thin track, glowing thumb. */
input[type="range"] {
  width: 100%; -webkit-appearance: none; appearance: none;
  background: transparent; cursor: pointer;
  height: 18px;
}
input[type="range"]::-webkit-slider-runnable-track {
  height: 4px;
  background: var(--surface-3);
  border-radius: 2px;
}
input[type="range"]::-moz-range-track {
  height: 4px;
  background: var(--surface-3);
  border-radius: 2px;
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px; height: 14px; border-radius: 50%;
  background: var(--ink-1);
  margin-top: -5px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: box-shadow var(--t-fast) var(--ease-out),
              transform  var(--t-fast) var(--ease-out);
}
input[type="range"]::-webkit-slider-thumb:hover {
  box-shadow:
    0 0 0 4px rgba(41, 151, 255, 0.20),
    0 1px 3px rgba(0, 0, 0, 0.3);
}
input[type="range"]:active::-webkit-slider-thumb,
input[type="range"]::-webkit-slider-thumb:active {
  background: var(--accent-on-dark);
  transform: scale(0.92);
}
input[type="range"]::-moz-range-thumb {
  width: 14px; height: 14px; border: none; border-radius: 50%;
  background: var(--ink-1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}
input[type="range"]:focus { outline: none; }
input[type="range"]:focus::-webkit-slider-thumb {
  box-shadow:
    0 0 0 3px rgba(0, 113, 227, 0.40),
    0 1px 3px rgba(0, 0, 0, 0.3);
}

/* â”€â”€â”€ Apple-style button system â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
/* Primary = Action Blue pill CTA (Apple's signature button).
   Secondary = dark utility rect (Apple's button-dark-utility).
   Ghost = transparent pill for low-emphasis actions.
   Active state = scale(0.95) â€” the system-wide micro-interaction.
   Focus = 2px solid Focus Blue (#0071e3) outline ring. */
.btn-primary {
  flex: 1;
  background: var(--accent-on-dark);
  color: #1d1d1f;
  border: none;
  border-radius: var(--r-pill);
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  transition: background var(--t-fast) var(--ease-out),
              transform var(--t-fast) var(--ease-out);
}
.btn-primary:hover { background: #4db0ff; }
.btn-primary:active { transform: scale(0.95); background: var(--accent); }
.btn-primary:focus-visible { outline: 2px solid var(--accent-strong); outline-offset: 2px; }

.btn-secondary {
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--ink-1);
  border-radius: var(--r-sm);
  padding: 7px 11px;
  font-size: 11px;
  font-weight: 400;
  cursor: pointer;
  white-space: nowrap;
  letter-spacing: -0.01em;
  transition: border-color var(--t-fast) var(--ease-out),
              color var(--t-fast) var(--ease-out),
              background var(--t-fast) var(--ease-out),
              transform var(--t-fast) var(--ease-out);
}
.btn-secondary:hover {
  border-color: var(--line-strong);
  color: var(--ink-1);
  background: var(--surface-3);
}
.btn-secondary:active { background: var(--surface-4); transform: scale(0.95); }

/* â”€â”€â”€ Layer list â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

.layer-list { display: flex; flex-direction: column; gap: 4px; }
.layer-item {
  display: flex; align-items: center; gap: 8px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  padding: 7px 8px;
  cursor: pointer;
  transition: border-color var(--t-fast) var(--ease-out),
              background var(--t-fast) var(--ease-out);
}
.layer-item:hover { border-color: var(--line-strong); }
.layer-item.active {
  border-color: var(--accent-on-dark);
  background: rgba(41, 151, 255, 0.04);
}
.layer-item.bg-layer {
  border-style: dashed;
}
.layer-thumb {
  width: 28px; height: 22px; border-radius: var(--r-xs);
  background: var(--surface-4);
  background-size: cover; background-position: center;
  flex-shrink: 0;
  display: grid; place-items: center;
  color: var(--ink-3);
  font-size: 11px;
}
.layer-meta { flex: 1; min-width: 0; }
.layer-name {
  font-size: 11px;
  color: var(--ink-1);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.layer-frame {
  font-size: 9px; color: var(--ink-3);
  font-family: 'SF Mono', ui-monospace, monospace;
}
.layer-actions { display: flex; gap: 2px; }
.layer-btn {
  background: transparent; border: none; cursor: pointer;
  color: var(--ink-3); font-size: 12px; padding: 2px 5px;
  border-radius: var(--r-xs);
  line-height: 1;
  transition: color var(--t-fast), background var(--t-fast);
}
.layer-btn:hover { color: var(--ink-1); background: rgba(255,255,255,0.04); }
.layer-btn.danger:hover { color: var(--danger); }

.empty-layers {
  text-align: center; padding: 16px 8px;
  color: var(--ink-3);
  font-style: italic;
  font-size: 12px;
}

/* â”€â”€â”€ Image picker grid â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

.image-picker {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  max-height: 180px;
  overflow-y: auto;
  padding: 4px;
  background: var(--surface-2);
  border-radius: var(--r-sm);
  border: 1px solid var(--line);
}
.image-picker::-webkit-scrollbar { width: 4px; }
.image-picker::-webkit-scrollbar-thumb { background: var(--surface-3); border-radius: 2px; }
.pick-thumb {
  aspect-ratio: 1;
  border-radius: var(--r-xs);
  cursor: pointer;
  background-size: cover; background-position: center;
  border: 2px solid transparent;
  transition: transform var(--t-fast) var(--ease-out);
}
.pick-thumb:hover { transform: scale(1.06); }
.pick-thumb.active { border-color: var(--accent-on-dark); }
.pick-loading {
  grid-column: 1 / -1;
  text-align: center;
  font-size: 10px;
  color: var(--ink-3);
  padding: 16px;
  font-family: 'SF Mono', ui-monospace, monospace;
}
.upload-mini {
  display: block;
  border: 1.5px dashed var(--line-strong);
  border-radius: var(--r-sm);
  padding: 10px;
  text-align: center;
  cursor: pointer;
  color: var(--ink-2);
  font-size: 11px;
  margin-top: 6px;
  transition: border-color var(--t-fast) var(--ease-out),
              color var(--t-fast) var(--ease-out);
}
.upload-mini:hover { border-color: var(--accent-on-dark); color: var(--accent-on-dark); }
.url-input {
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  padding: 7px 10px;
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 10px;
  color: var(--ink-1);
  outline: none;
  margin-top: 6px;
  transition: border-color var(--t-fast) var(--ease-out);
}
.url-input:focus { border-color: var(--accent-on-dark); }

/* â”€â”€â”€ Canvas area â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

.canvas-area {
  position: relative;
  overflow: hidden;
  background: var(--canvas);
}

/* The scrollable viewport inside the area. */
.canvas-viewport {
  position: absolute; inset: 50px 0 0 0;
  overflow: auto;
}
.canvas-viewport::-webkit-scrollbar { width: 10px; height: 10px; }
.canvas-viewport::-webkit-scrollbar-thumb { background: var(--surface-3); border-radius: 5px; }
.canvas-viewport::-webkit-scrollbar-track { background: var(--surface-0); }

/* Stage 18.2 â€” inner flex spacer. min-w/h of 100% guarantees the
   canvas centers when it's smaller than the viewport. When the canvas
   (after zoom) exceeds the viewport, the spacer keeps the padding so
   you get equal breathing room around the canvas while scrolling. */
.canvas-spacer {
  min-width: 100%;
  min-height: 100%;
  padding: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

/* The wrapper that holds the SCALED visual size so flex centering
   uses true rendered dimensions, not the unscaled raw 1600x1200 box. */
.canvas-outer {
  position: relative;
  flex-shrink: 0;
}

/* Apple-style floating toolbar â€” frosted pill, Action Blue accent. */
.canvas-toolbar {
  position: absolute; top: 14px; left: 50%; transform: translateX(-50%);
  display: flex; gap: 4px; align-items: center;
  background: rgba(29, 29, 31, 0.80);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: var(--r-pill);
  padding: 4px;
  z-index: 50;
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 10px;
}
.canvas-toolbar .chip {
  padding: 6px 10px;
  border-radius: var(--r-sm);
  color: var(--ink-3);
  white-space: nowrap;
  letter-spacing: -0.005em;
}
.canvas-toolbar .chip strong {
  color: var(--ink-1);
  font-weight: 500;
}
.canvas-toolbar .divider {
  width: 1px; height: 20px;
  background: var(--line);
  margin: 0 2px;
}
.zoom-btn {
  background: transparent;
  border: 1px solid transparent;
  color: var(--ink-2);
  width: 28px; height: 28px;
  border-radius: var(--r-sm);
  cursor: pointer;
  font-size: 14px;
  display: grid; place-items: center;
  padding: 0;
  transition: background var(--t-fast), color var(--t-fast), transform var(--t-fast);
}
.zoom-btn:hover {
  background: var(--surface-3);
  color: var(--ink-1);
}
.zoom-btn:active {
  background: var(--surface-4);
  transform: scale(0.95);
}
.zoom-display {
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 11px;
  color: var(--ink-1);
  min-width: 48px;
  text-align: center;
  padding: 0 6px;
}

#canvas {
  position: absolute; top: 0; left: 0;
  overflow: hidden;
  border-radius: var(--r-md);
  box-shadow: var(--shadow-product);
  transform-origin: top left;
  transition: background 0.2s ease;
}

.layer-stage {
  position: absolute;
  top: 0; left: 0;             /* always (0,0); position via transform */
  cursor: move;
  transform-origin: center center;
  /* Stage 18.10 â€” no will-change / contain / backface-visibility.
     They were hurting more than helping. Let the browser decide
     when to GPU-promote based on actual gesture activity. */
  /* Stage 19j â€” gentle fade-in when a new layer pops into view.
     Disabled during drag (the inline transform overrides this so
     the animation only plays on the initial paint). */
  animation: ms-layer-enter 0.22s ease-out;
}
@keyframes ms-layer-enter {
  from { opacity: 0; }
  to   { opacity: 1; }
}
/* Stage 19j â€” the .layer-stage outline (CSS `outline`) was an
   un-clipped per-element rectangle that always rendered at the
   FULL layer bounds even when crop hid most of the layer. We
   replaced it with a child `.layer-outline` div whose position is
   computed from layer.crop so the outline always traces the
   visible region. BG layer still uses a CSS outline since it
   isn't croppable. */
.layer-outline {
  position: absolute;
  border: 2px dashed var(--accent-on-dark);
  pointer-events: none;
  z-index: 999;
  border-radius: inherit;
  box-sizing: border-box;
}
.layer-stage.dragging { cursor: grabbing; }

/* Child media must NOT capture mouse events; otherwise the inner
   <img>/<video> wins the mousedown the drag handler needs. */
.layer-stage > * { pointer-events: none; }
.layer-stage .handle { pointer-events: auto; }
.layer-stage .crop-handle { pointer-events: auto; }
/* (.handle styles live in the resize-handles block above) */

/* Stage 19i â€” `.layer-content` is the new clipped wrapper inside
   each layer-stage. It fills the stage and carries clip-path,
   border-radius, overflow:hidden, and the STYLE preset background.
   Handles live as siblings to it inside the stage and therefore
   escape the clip-path â€” fixes the user-reported "resize handles
   vanish after crop" bug from 2026-05-28. */
.layer-content {
  position: absolute;
  inset: 0;             /* top/right/bottom/left = 0 = fill parent */
  pointer-events: none;
  /* Stage 19k â€” always clip overflow. After bakeCrop runs, the
     inner image element becomes larger than the container and is
     translated into negative space; without overflow:hidden the
     "off-screen" portion of the image would render outside the
     layer-content's box and ruin the composition. */
  overflow: hidden;
}

/* Stage 19k â€” Crop-mode panel header + footer.
   When state.cropMode is true we replace the side panel with a
   tight focused UI: the title strip explains what's happening, the
   crop sliders, and a Done/Cancel button row. Other layer controls
   are gone â€” "all other controls disappear" per user request. */
.crop-mode-banner {
  background: rgba(41, 151, 255, 0.08);
  border: 1px solid rgba(41, 151, 255, 0.25);
  border-radius: var(--r-sm);
  padding: 10px 12px;
  margin-bottom: 14px;
  font-size: 11px;
  color: var(--accent-on-dark);
  line-height: 1.45;
}
.crop-mode-banner b { font-weight: 600; }
.crop-mode-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-top: 14px;
}
.crop-mode-actions .btn-primary,
.crop-mode-actions .btn-secondary {
  padding: 10px 12px;
  font-size: 12px;
  letter-spacing: -0.01em;
}

/* Crop handles â€” Action Blue, larger hit area for usability. */
.crop-handle {
  position: absolute;
  width: 16px; height: 16px;
  background: var(--accent-on-dark);
  border: 2px solid #1d1d1f;
  border-radius: 3px;
  z-index: 1001;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  cursor: pointer;
  transition: transform var(--t-fast) var(--ease-out);
}
.crop-handle:active { transform: translate(-50%, -50%) scale(0.92); }
.crop-handle.h-n { cursor: ns-resize; }
.crop-handle.h-s { cursor: ns-resize; }
.crop-handle.h-e { cursor: ew-resize; }
.crop-handle.h-w { cursor: ew-resize; }
.crop-overlay {
  position: absolute;
  border: 1.5px dashed var(--accent-on-dark);
  pointer-events: none;
  z-index: 1000;
}
/* When crop mode is active on the selected layer, dim its visible
   region edges slightly so the crop boundary stands out. */
.layer-stage.crop-mode .layer-content { filter: brightness(1.05); }

.layer-stage.bg-stage {
  cursor: move;
  /* Behind everything */
  z-index: 0 !important;
}
/* BG layer outline â€” not croppable, so the simple CSS outline still
   suffices. Dotted accent so it reads as "selected but locked-ish". */
.layer-stage.bg-stage.selected {
  outline: 2px dotted rgba(41, 151, 255, 0.7);
  outline-offset: 4px;
}

/* Resize handles on selected layer.
   Stage 19j â€” added a subtle accent ring + transition so the handles
   feel responsive to hover, and pop slightly when grabbed. */
.handle {
  position: absolute;
  width: 12px; height: 12px;
  background: var(--accent-on-dark);
  border: 1.5px solid #1d1d1f;
  border-radius: 50%;
  z-index: 1000;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 0 0 rgba(41, 151, 255, 0);
  transition: box-shadow var(--t-fast) var(--ease-out), transform var(--t-fast) var(--ease-out);
}
.handle:hover {
  box-shadow: 0 0 0 4px rgba(41, 151, 255, 0.18);
}
.handle:active {
  transform: translate(-50%, -50%) scale(0.9);
}
.handle.h-nw { top: 0;    left: 0;    cursor: nwse-resize; }
.handle.h-n  { top: 0;    left: 50%;  cursor: ns-resize; }
.handle.h-ne { top: 0;    left: 100%; cursor: nesw-resize; }
.handle.h-e  { top: 50%;  left: 100%; cursor: ew-resize; }
.handle.h-se { top: 100%; left: 100%; cursor: nwse-resize; }
.handle.h-s  { top: 100%; left: 50%;  cursor: ns-resize; }
.handle.h-sw { top: 100%; left: 0;    cursor: nesw-resize; }
.handle.h-w  { top: 50%;  left: 0;    cursor: ew-resize; }

/* Apple-style empty state â€” centered glyph, clear CTA hint. */
.empty-canvas {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: var(--ink-2);
  text-align: center;
  padding: 32px;
  pointer-events: none;
}
.empty-canvas .empty-glyph {
  width: 72px; height: 72px;
  border-radius: 50%;
  background:
    radial-gradient(circle at center, rgba(41, 151, 255, 0.18) 0%, transparent 70%),
    radial-gradient(circle at center, transparent 24px, var(--line-strong) 25px, transparent 26px),
    radial-gradient(circle at center, transparent 34px, var(--line) 35px, transparent 36px);
  display: grid; place-items: center;
  margin-bottom: 8px;
  opacity: 0.85;
}
.empty-canvas .empty-glyph::after {
  content: '';
  width: 14px; height: 14px;
  border-radius: 50%;
  background: var(--accent-on-dark);
}
.empty-canvas .empty-title {
  font-family: 'Inter', system-ui, sans-serif;
  font-weight: 600;
  font-size: 18px;
  letter-spacing: -0.02em;
  color: var(--ink-1);
}
.empty-canvas .empty-sub {
  font-size: 12px;
  letter-spacing: -0.005em;
  color: var(--ink-3);
  max-width: 320px;
  line-height: 1.5;
}
.empty-canvas em {
  color: var(--accent-on-dark);
  font-style: normal;
  font-weight: 500;
}

/* â”€â”€â”€ Quick-action toolbar on right panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

.quick-actions {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  margin-bottom: 10px;
}
.quick-actions .btn-secondary {
  padding: 7px 4px;
  font-size: 11px;
  text-align: center;
}
.quick-actions .btn-secondary.active {
  border-color: var(--accent-on-dark);
  color: var(--accent-on-dark);
}

/* â”€â”€â”€ Frames â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

/* Browser â€” Apple near-black surface tiles */
.fr-browser {
  background: #1d1d1f;
  border-radius: var(--r-md);
  overflow: hidden;
  box-shadow: var(--shadow-product);
}
.fr-browser .bar {
  background: #2a2a2c;
  padding: 9px 14px;
  display: flex; align-items: center; gap: 7px;
}
.fr-browser .dot { width: 11px; height: 11px; border-radius: 50%; }
.fr-browser .dot:nth-child(1) { background: #ff5f57; }
.fr-browser .dot:nth-child(2) { background: #ffbd2e; }
.fr-browser .dot:nth-child(3) { background: #28c941; }
.fr-browser .url {
  flex: 1; margin-left: 10px;
  background: #1d1d1f;
  border-radius: 5px;
  padding: 5px 12px;
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 10px; color: #8e8e93;
}
.fr-browser .body { background: #fff; display: block; }

/* Phone â€” near-black frame, Apple's Dynamic Island notch style */
.fr-phone {
  background: #1d1d1f;
  border-radius: 34px;
  padding: 9px;
  position: relative;
  box-shadow: var(--shadow-product);
}
.fr-phone .notch {
  position: absolute; top: 17px; left: 50%; transform: translateX(-50%);
  width: 80px; height: 20px;
  background: #1d1d1f;
  border-radius: 0 0 14px 14px;
  z-index: 4;
}
.fr-phone .screen {
  background: #fff;
  border-radius: 26px;
  overflow: hidden;
  position: relative;
  width: 100%; height: 100%;
}

/* Laptop â€” near-black with Apple shadow */
.fr-laptop { display: inline-block; width: 100%; height: 100%; }
.fr-laptop .screen {
  background: #1d1d1f;
  border-radius: 10px 10px 3px 3px;
  padding: 11px 11px 7px;
  box-shadow: var(--shadow-product);
}
.fr-laptop .content { background: #fff; border-radius: 2px; overflow: hidden; }
.fr-laptop .content img { width: 100%; height: 100%; object-fit: cover; }
.fr-laptop .content .ph { display: grid; place-items: center; height: 100%; color: #bbb; font-size: 11px; }
.fr-laptop .base {
  background: linear-gradient(to bottom, #2a2a2c, #1d1d1f);
  height: 9px;
  border-radius: 0 0 var(--r-sm) var(--r-sm);
  margin: 0 -10px;
  position: relative;
}
.fr-laptop .base::before {
  content: '';
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 65px; height: 3px;
  background: #161618;
  border-radius: 0 0 7px 7px;
}

/* Tablet â€” near-black, Apple shadow */
.fr-tablet {
  background: #1d1d1f;
  border-radius: 22px;
  padding: 12px;
  box-shadow: var(--shadow-product);
}
.fr-tablet .screen {
  background: #fff;
  border-radius: var(--r-md);
  overflow: hidden;
  width: 100%; height: 100%;
}
.fr-tablet .screen img { width: 100%; height: 100%; object-fit: cover; }
.fr-tablet .screen .ph { display: grid; place-items: center; height: 100%; color: #bbb; font-size: 11px; }

/* No frame â€” Apple product shadow */
.fr-none {
  background: #fff;
  border-radius: var(--r-sm);
  overflow: hidden;
  box-shadow: var(--shadow-product);
  width: 100%; height: 100%;
}
.fr-none img { width: 100%; height: 100%; display: block; object-fit: cover; }
.fr-none .ph { display: grid; place-items: center; height: 100%; color: #bbb; font-size: 11px; padding: 24px; }

/* Background-layer frame: like fr-none but no border-radius and no shadow */
.fr-bg {
  width: 100%; height: 100%;
  overflow: hidden;
  /* Stage 19k â€” establishes the containing block for the inner
     absolutely-positioned img/video that applyLayerVisuals sets
     when layer.imageBox is non-null. Without this the img would
     position relative to .layer-content (its grandparent) and
     escape the frame slot. */
  position: relative;
}
/* Stage 19k â€” same containing-block trick for every frame's image
   slot, so a baked imageBox lands inside the slot, not the layer. */
.fr-none,
.fr-browser .body,
.fr-phone .screen,
.fr-laptop .content,
.fr-tablet .screen { position: relative; }
.fr-bg img, .fr-bg video {
  width: 100%; height: 100%; display: block; object-fit: cover;
  /* Stage 19h â€” quality hint for high-res bg sources. Browsers
     default to bilinear which can look soft when a 4K source gets
     down-scaled to a 1600أ—1200 canvas. `high-quality` opts into the
     better algorithm where supported (Chromium 105+, Safari TP).
     NOTE: do NOT add `-webkit-optimize-contrast` here â€” that flag is
     a misnomer and actually forces nearest-neighbor in Chromium,
     making the image look WORSE for photographic bg images. */
  image-rendering: auto;
  image-rendering: high-quality;
}

/* All frames render video the same way as img â€” same object-fit */
.fr-browser .body video,
.fr-phone .screen video,
.fr-laptop .content video,
.fr-tablet .screen video,
.fr-none video { width: 100%; height: 100%; display: block; object-fit: cover; }

/* Stage 18.2 â€” video picker thumbs need a â–¶ badge so the user knows
   a tile is a video, not just a still. */
.pick-thumb.is-video {
  background-color: #1d1d1f;
}
.pick-thumb.is-video::after {
  content: 'â–¶';
  position: absolute;
  inset: auto 4px 4px auto;
  background: rgba(0,0,0,0.7);
  color: #fff;
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 3px;
  pointer-events: none;
}
.pick-thumb { position: relative; }
.pick-thumb video {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
  border-radius: inherit;
  pointer-events: none;
}

/* Apple-style export FAB â€” pill CTA in Action Blue. */
.fab-export {
  position: absolute; bottom: 18px; right: 18px;
  padding: 11px 22px;
  background: var(--accent-on-dark);
  color: #1d1d1f;
  border: none;
  border-radius: var(--r-pill);
  font-size: 13px; font-weight: 600;
  cursor: pointer;
  letter-spacing: -0.01em;
  z-index: 50;
  transition: transform var(--t-fast) var(--ease-out),
              background var(--t-fast) var(--ease-out);
}
.fab-export:hover { background: #4db0ff; }
.fab-export:active { transform: scale(0.95); background: var(--accent); }
.fab-export:disabled { opacity: 0.5; cursor: progress; transform: none; }
.fab-export--ghost {
  background: var(--surface-1);
  color: var(--ink-1);
  border: 1px solid var(--line-strong);
}
.fab-export--ghost:hover {
  background: var(--surface-2);
  border-color: var(--accent-on-dark);
  color: var(--accent-on-dark);
}
.fab-export--ghost:active { background: var(--surface-3); transform: scale(0.95); }

.no-selection {
  color: var(--ink-3);
  font-size: 11px;
  letter-spacing: -0.01em;
  padding: 16px 0;
  text-align: center;
}

.hint-bar {
  position: absolute;
  bottom: 18px; left: 18px;
  background: rgba(29, 29, 31, 0.80);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: var(--r-sm);
  padding: 8px 12px;
  font-family: 'SF Mono', ui-monospace, monospace;
  font-size: 10px;
  color: var(--ink-3);
  z-index: 50;
}
.hint-bar kbd {
  background: var(--surface-3);
  padding: 1px 5px;
  border-radius: 3px;
  border: 1px solid var(--line-strong);
  color: var(--ink-1);
  font-family: inherit;
  font-size: 9px;
}

.frame-container {
  position: absolute;
  box-shadow: 0 0 0 1px var(--line);
  overflow: hidden; /* For clipContent */
}
.frame-label {
  position: absolute;
  top: -24px;
  left: 0;
  font-size: 12px;
  color: var(--ink-2);
  pointer-events: none;
}

</style>
</head>
<body>

<div class="app">
  {# â”€â”€â”€ Left sidebar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
  <aside class="sidebar sidebar-left">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true">M</div>
      <div>
        <div class="brand-name">Mockup Studio</div>
        <div class="brand-tag">v1.0 آ· for designers</div>
      </div>
    </div>

    <div class="section">
      <div class="section-label">Canvas</div>
      <select id="presetSelect" class="select" style="margin-bottom:8px">
        <option value="1600x1200">Dribbble shot آ· 1600 أ— 1200</option>
        <option value="800x600">Dribbble teaser آ· 800 أ— 600</option>
        <option value="1080x1080">Instagram square آ· 1080 أ— 1080</option>
        <option value="1080x1350">Instagram portrait آ· 1080 أ— 1350</option>
        <option value="1600x900">Twitter/X آ· 1600 أ— 900</option>
        <option value="1200x630">Open Graph آ· 1200 أ— 630</option>
        <option value="1920x1080">Full HD آ· 1920 أ— 1080</option>
        <option value="2560x1440">2K آ· 2560 أ— 1440</option>
        <option value="3840x2160">4K آ· 3840 أ— 2160</option>
        <option value="custom">â€” custom â€”</option>
      </select>
      <div class="field-row">
        <label>W</label>
        <input id="canvasW" class="num-input" type="number" min="200" max="6000" value="1600">
        <label>H</label>
        <input id="canvasH" class="num-input" type="number" min="200" max="6000" value="1200">
      </div>
    </div>

    <div class="section">
      <div class="section-label">Background</div>
      <div class="bg-grid" id="gradientGrid"></div>
      <div style="margin-top:10px;font-size:9px;color:var(--text-tertiary);text-transform:uppercase;letter-spacing:1.5px">Or click an image to use as bg layer</div>
      <div id="bgImagePicker" class="image-picker" style="margin-top:6px">
        <div class="pick-loading">loadingâ€¦</div>
      </div>
      {# Stage 19h â€” Match BG resolution. The canvas defaults to
         1600أ—1200; a 4K bg image gets down-scaled to fit and looks
         softer than the source. This button sets canvas dims to the
         current bg image's natural size so it renders 1:1. #}
      <button class="btn-secondary" id="matchBgResBtn"
              style="margin-top:8px;width:100%;display:none">
        â¤¢ Match BG resolution (<span id="matchBgResHint">â€”</span>)
      </button>
      <p style="font-size:9px;color:var(--text-tertiary);margin-top:6px;line-height:1.4">
        Background image becomes a draggable layer at z=0. Select it from the
        Layers panel to move / scale / rotate it like any other layer.
      </p>
    </div>

    {# â”€â”€â”€ Stage 19c â€” Canvas Bg Effects â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
    <div class="section">
      <div class="section-label">Bg Effects</div>
      <div class="slider-row">
        <div class="slider-label"><span>Noise</span><span class="slider-value"><span id="bgNoiseVal">0</span>%</span></div>
        <input type="range" id="bgNoiseSlider" min="0" max="100" value="0">
      </div>
      <div class="slider-row" style="margin-top:6px">
        <div class="slider-label"><span>Blur</span><span class="slider-value"><span id="bgBlurVal">0</span>px</span></div>
        <input type="range" id="bgBlurSlider" min="0" max="40" value="0">
      </div>
      <p style="font-size:9px;color:var(--text-tertiary);margin-top:6px;line-height:1.4">
        Noise = monochrome grain overlay on the canvas. Blur only affects the
        bg image (gradients have nothing to blur).
      </p>
    </div>

    {# â”€â”€â”€ Stage 19d â€” Shadow Scene overlays â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
    <div class="section">
      <div class="section-label">Scene</div>
      <div class="fx-row" id="sceneRow">
        <button class="fx-card active" data-scene="none">None</button>
        <button class="fx-card" data-scene="shadow">Shadow</button>
        <button class="fx-card" data-scene="shapes">Shapes</button>
      </div>
      <div class="fx-toggle-row" id="scenePosRow">
        <button class="fx-toggle active" data-scene-pos="underlay">Underlay</button>
        <button class="fx-toggle" data-scene-pos="overlay">Overlay</button>
      </div>
      <div class="slider-row" style="margin-top:8px">
        <div class="slider-label"><span>Strength</span><span class="slider-value"><span id="sceneStrengthVal">50</span>%</span></div>
        <input type="range" id="sceneStrengthSlider" min="0" max="100" value="50">
      </div>
    </div>

    {# â”€â”€â”€ Stage 19e â€” VFX presets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
    <div class="section">
      <div class="section-label">VFX</div>
      <div class="fx-row" id="vfxRow" style="flex-wrap:wrap">
        <button class="fx-card active" data-vfx="none">None</button>
        <button class="fx-card" data-vfx="vignette">Vignette</button>
        <button class="fx-card" data-vfx="grain">Grain</button>
      </div>
      <div class="fx-row" style="margin-top:6px">
        <button class="fx-card" data-vfx="chromatic">Chromatic</button>
        <button class="fx-card" data-vfx="tilt_shift">Tilt-shift</button>
      </div>
    </div>

    {# â”€â”€â”€ Stage 19f â€” Drafts & Folders â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
    <div class="section">
      <div class="section-label">Drafts</div>
      <div style="display:flex;gap:6px;margin-bottom:8px">
        <button class="btn-primary" id="saveDraftBtn" style="flex:1">ًں’¾ Save</button>
        <button class="btn-secondary" id="newFolderBtn" title="New folder">ًں“پ+</button>
      </div>
      <input type="text" class="url-input" id="currentDraftName"
             placeholder="Untitled mockup" style="margin-bottom:8px">
      <select id="draftFolderPick" class="select" style="margin-bottom:8px">
        <option value="">â€” Unfiled â€”</option>
      </select>
      <div id="draftsTree" style="max-height:280px;overflow-y:auto;font-size:11px">
        <div class="pick-loading">loading draftsâ€¦</div>
      </div>
    </div>
  </aside>

  {# â”€â”€â”€ Center: Canvas + toolbar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
  <main class="canvas-area">
    <div class="canvas-toolbar">
      <span class="chip"><strong id="dimChip">1600أ—1200</strong></span>
      <div class="divider"></div>
      <button class="btn-secondary" id="addFrameBtn" title="Frame (F)" style="font-family: monospace">â—° Frame</button>
      <button class="btn-secondary" id="addTextBtn" title="Text (T)" style="font-family: monospace">T Text</button>
      <button class="btn-secondary" id="addRectBtn" title="Rectangle (R)" style="font-family: monospace">â–¢ Rect</button>
      <button class="btn-secondary" id="addCircleBtn" title="Circle (O)" style="font-family: monospace">â—‹ Circle</button>
      <div class="divider"></div>
      <button class="zoom-btn" id="zoomOutBtn" title="Zoom out">âˆ’</button>
      <span class="zoom-display" id="zoomChip">100%</span>
      <button class="zoom-btn" id="zoomInBtn" title="Zoom in">+</button>
      <div class="divider"></div>
      <button class="btn-secondary" id="zoomFitBtn" title="Fit canvas to viewport">â¤¢ Fit</button>
      <button class="btn-secondary" id="zoom100Btn" title="Zoom 100%">100%</button>
    </div>

    <div class="canvas-viewport" id="canvasViewport">
      <div class="canvas-spacer">
        <div class="canvas-outer" id="canvasOuter">
          <div id="canvas">
            <div class="empty-canvas" id="emptyHint">
              <div class="empty-glyph" aria-hidden="true"></div>
              <div class="empty-title">Start your composition</div>
              <div class="empty-sub">Pick a background on the left, then hit <em>+ Add layer</em> to drop in a screenshot.</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="hint-bar">
      <kbd>â†‘â†“â†گâ†’</kbd> nudge 1px آ·
      <kbd>Shift</kbd>+arrows nudge 10px آ·
      <kbd>Del</kbd> delete آ·
      <kbd>Ctrl+D</kbd> duplicate آ·
      <kbd>Alt</kbd>+drag duplicate آ·
      <kbd>Shift</kbd>+resize = lock ratio آ·
      <kbd>Shift+2</kbd> zoom to selection آ·
      <kbd>T</kbd> text آ· <kbd>R</kbd> rect آ· <kbd>O</kbd> circle آ· <kbd>G</kbd> triangle آ· <kbd>L</kbd> line
    </div>

    <div style="position:absolute;bottom:18px;right:18px;display:flex;gap:8px;z-index:50">
      <button class="fab-export" id="exportBtn" style="position:static">Export PNG</button>
      <button class="fab-export fab-export--ghost" id="exportVideoBtn" style="position:static" title="Record a 5s WebM video of the canvas">Record WebM</button>
    </div>
  </main>

  {# â”€â”€â”€ Right sidebar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ #}
  <aside class="sidebar sidebar-right">
    <div class="section">
      <div class="section-label">Layers</div>
      <div style="display:flex;gap:6px;margin-bottom:10px">
        <button class="btn-primary" id="addLayerBtn">+ Add layer</button>
      </div>
      <div class="layer-list" id="layerList">
        <div class="empty-layers">no layers yet</div>
      </div>
    </div>

    <div class="section">
      <div class="section-label">Selected layer</div>
      <div id="layerControls">
        <div class="no-selection">no layer selected</div>
      </div>
    </div>
  </aside>
</div>

  <script type="module" src="{{ url_for('static', filename='js/mockup-studio/main.js') }}"></script>
  <script type="module">
    const state = window.state;
    const { renderCanvas, renderLayerList, renderLayerControls, renderAll,
            setZoom, fitZoom, addLayer, deleteLayer, duplicateLayer,
            groupSelectedLayers, ungroupSelectedLayers, frameSelection,
            moveLayerZ, moveLayerToFront, moveLayerToBack,
            toggleLayerLock, toggleLayerVisibility, renameLayer,
            isLayerLocked, selectedLayerObj, clearSelection, saveHistorySnapshot,
            undo, redo, updateCanvasSelection, exitCropMode,
            loadDraftIndex, saveCurrentAsDraft, createFolder,
            withFullSizeCanvas, snapshotCanvasElement, _resizeLayerToMedia,
            initContextMenu, renderGradientGrid, _wireCanvasFxControls,
            loadFonts, loadImages, GRADIENTS, syncInputs, _esc,
            hideContextMenu, closeAllPopups, currentFrame } = window;
    const newId = window.newId;

    state.bgGradient = GRADIENTS[0].value;
    document.getElementById("zoomInBtn").onclick = () => setZoom(state.zoom * 1.25);
    document.getElementById("zoomOutBtn").onclick = () => setZoom(state.zoom / 1.25);
    document.getElementById("zoom100Btn").onclick = () => setZoom(1);
    document.getElementById("zoomFitBtn").onclick = () => setZoom(fitZoom(), true);
    document.getElementById("addLayerBtn").onclick = () => window.addLayer();
    const btnFrame = document.getElementById("addFrameBtn"); if (btnFrame) btnFrame.onclick = () => addFrameShortcut();
    const btnText = document.getElementById("addTextBtn"); if (btnText) btnText.onclick = () => window.addTextLayer();
    const btnRect = document.getElementById("addRectBtn"); if (btnRect) btnRect.onclick = () => window.addShape('rectangle');
    const btnCircle = document.getElementById("addCircleBtn"); if (btnCircle) btnCircle.onclick = () => window.addShape('circle');

    function addFrameShortcut() {
      const newF = {
        id: 'frame_' + Date.now(),
        name: 'Frame ' + (state.frames.length + 1),
        x: state.viewport.panX * -1 + 100,
        y: state.viewport.panY * -1 + 100,
        width: 1600, height: 1200,
        bgGradient: GRADIENTS[0].value,
        bgLayer: null,
        bgNoise: 0, bgBlur: 0,
        shadowScene: 'none',
        shadowScenePosition: 'underlay',
        shadowSceneStrength: 50,
        vfx: 'none',
        clipContent: true,
      };
      state.frames.push(newF);
      state.selectedFrameId = newF.id;
      window.clearSelection();
      window.renderAll();
    }

    const draftStore = {
      folders: [],
      drafts: [],
      currentDraftId: null,
      currentName: "",
      currentFolderId: null,
    };
    window.draftStore = draftStore;
    function renderDraftsTree() {
      const list = document.getElementById("draftsList");
      if (!list) return;
      list.innerHTML = "";
      if (!draftStore.drafts.length && !draftStore.folders.length) {
        list.innerHTML = '<div style="padding:8px;opacity:.5;font-size:12px">no drafts yet</div>';
        return;
      }
      draftStore.folders.forEach(f => {
        const section = document.createElement("div");
        section.innerHTML = `<div style="font-size:11px;opacity:.5;padding:4px 0 2px">${_esc(f.name)}</div>`;
        const folderDrafts = draftStore.drafts.filter(d => d.folder_id === f.id);
        folderDrafts.forEach(d => _appendDraftRow(section, d));
        list.appendChild(section);
      });
      const unfiled = draftStore.drafts.filter(d => !d.folder_id);
      unfiled.forEach(d => _appendDraftRow(list, d));
    }
    function _appendDraftRow(parent, d) {
      const row = document.createElement("div");
      row.className = "draft-row" + (draftStore.currentDraftId === d.id ? " active" : "");
      row.style.cssText = "display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:4px;cursor:pointer;font-size:12px";
      if (d.thumbnail) {
        const img = document.createElement("img");
        img.src = d.thumbnail; img.width = 36; img.height = 24;
        img.style.cssText = "object-fit:cover;border-radius:2px;flex-shrink:0";
        row.appendChild(img);
      }
      const lbl = document.createElement("span");
      lbl.textContent = d.name;
      lbl.style.cssText = "flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
      row.appendChild(lbl);
      row.addEventListener("click", () => window.loadDraftById(d.id));
      parent.appendChild(row);
    }
    function renderFolderPicker() {
      const fp = document.getElementById("draftFolderPick");
      if (!fp) return;
      fp.innerHTML = '<option value="">â€” no folder â€”</option>';
      draftStore.folders.forEach(f => {
        const opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.name;
        if (f.id === draftStore.currentFolderId) opt.selected = true;
        fp.appendChild(opt);
      });
    }
    window.renderDraftsTree  = renderDraftsTree;
    window.renderFolderPicker = renderFolderPicker;

    (function _wireDraftButtons() {
      const btnNewDraft = document.getElementById("btnNewDraft");
      if (btnNewDraft) btnNewDraft.onclick = () => window.location.reload();
      const btnSaveDraft = document.getElementById("btnSaveDraft");
      if (btnSaveDraft) btnSaveDraft.onclick = () => saveCurrentAsDraft();
      const btnNewFolder = document.getElementById("btnNewFolder");
      if (btnNewFolder) btnNewFolder.onclick = () => createFolder();
      const fp = document.getElementById("draftFolderPick");
      if (fp) fp.onchange = (e) => {
        draftStore.currentFolderId = e.target.value ? parseInt(e.target.value, 10) : null;
      };
    })();

    renderAll();
    loadImages();
    requestAnimationFrame(() => { state.zoom = fitZoom(); renderCanvas(); });

    // Infinite Canvas Pan & Zoom
    let isSpaceDown = false;
    let isPanning = false;
    let panStartX = 0, panStartY = 0, initPanX = 0, initPanY = 0;

    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        isSpaceDown = true;
        document.body.style.cursor = 'grab';
        e.preventDefault();
      }
      if (!['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        if (e.code === 'KeyF') { addFrameShortcut(); e.preventDefault(); }
        if (e.code === 'KeyT') { window.addTextLayer(); e.preventDefault(); }
        if (e.code === 'KeyR') { window.addShape('rectangle'); e.preventDefault(); }
        if (e.code === 'KeyO') { window.addShape('circle'); e.preventDefault(); }
        if (e.code === 'KeyL') { window.addShape('line'); e.preventDefault(); }
        if (e.code === 'KeyG') { window.addShape('triangle'); e.preventDefault(); }
        // P5-10: Shift+2 â†’ Zoom to Selection
        if (e.code === 'Digit2' && e.shiftKey) {
          const ids = state.selectedIds;
          if (ids && ids.length > 0) {
            const sel = ids.map(id => state.layers.find(l => l.id === id)).filter(Boolean);
            if (sel.length > 0) {
              const minX = Math.min(...sel.map(l => l.x));
              const minY = Math.min(...sel.map(l => l.y));
              const maxX = Math.max(...sel.map(l => l.x + l.width));
              const maxY = Math.max(...sel.map(l => l.y + l.height));
              const vp = document.getElementById('canvasViewport');
              if (vp) {
                const vpRect = vp.getBoundingClientRect();
                const pw = maxX - minX, ph = maxY - minY;
                if (pw > 0 && ph > 0) {
                  const frame = window.currentFrame();
                  const fx = frame ? frame.x : 0, fy = frame ? frame.y : 0;
                  const z = Math.min(vpRect.width / (pw * 1.2), vpRect.height / (ph * 1.2));
                  setZoom(z);
                  state.viewport.panX = (vpRect.width / z - pw) / 2 - minX - fx;
                  state.viewport.panY = (vpRect.height / z - ph) / 2 - minY - fy;
                  window.renderCanvas();
                }
              }
            }
          }
          e.preventDefault();
        }
      }
    });

    window.addEventListener('keyup', e => {
      if (e.code === 'Space') {
        isSpaceDown = false;
        document.body.style.cursor = '';
      }
    });

    const vp = document.getElementById('canvasViewport');
    if (vp) {
      vp.addEventListener('mousedown', e => {
        if (e.target !== vp && e.target.id !== 'canvasOuter' && e.target.id !== 'canvas' && !e.target.classList.contains('canvas-spacer')) {
          // If clicked inside a layer, let the layer's mousedown handle it
          return;
        }

        if (isSpaceDown || e.button === 1) {
          e.preventDefault();
          isPanning = true;
          document.body.style.cursor = 'grabbing';
          panStartX = e.clientX;
          panStartY = e.clientY;
          initPanX = state.viewport.panX;
          initPanY = state.viewport.panY;

          const onMove = ev => {
            const dx = ev.clientX - panStartX;
            const dy = ev.clientY - panStartY;
            state.viewport.panX = initPanX + dx / state.viewport.zoom;
            state.viewport.panY = initPanY + dy / state.viewport.zoom;
            window.renderCanvas();
          };
          const onUp = () => {
            isPanning = false;
            document.body.style.cursor = isSpaceDown ? 'grab' : '';
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        } else if (e.button === 0) {
          // P5-5: Marquee Select
          e.preventDefault();
          const startX = e.clientX;
          const startY = e.clientY;
          let isDragging = false;

          // Create marquee div
          const marquee = document.createElement('div');
          marquee.className = 'marquee-selection';
          marquee.style.cssText = 'position:fixed; border:1px solid var(--accent); background:var(--accent-soft); z-index:9999; pointer-events:none;';
          document.body.appendChild(marquee);

          const frame = window.currentFrame();
          if (!frame) return;

          const onMove = ev => {
            if (!isDragging && (Math.abs(ev.clientX - startX) > 3 || Math.abs(ev.clientY - startY) > 3)) {
              isDragging = true;
            }
            if (!isDragging) return;

            const x = Math.min(startX, ev.clientX);
            const y = Math.min(startY, ev.clientY);
            const w = Math.abs(ev.clientX - startX);
            const h = Math.abs(ev.clientY - startY);
            marquee.style.left = x + 'px';
            marquee.style.top = y + 'px';
            marquee.style.width = w + 'px';
            marquee.style.height = h + 'px';

            // Find intersecting layers
            const vpRect = vp.getBoundingClientRect();
            // Convert marquee screen coords to canvas conceptual coords
            const mcX = (x - vpRect.left) / state.viewport.zoom - state.viewport.panX - frame.x;
            const mcY = (y - vpRect.top)  / state.viewport.zoom - state.viewport.panY - frame.y;
            const mcW = w / state.viewport.zoom;
            const mcH = h / state.viewport.zoom;

            const selected = [];
            state.layers.forEach(l => {
              if (l.frameId !== frame.id) return;
              if (l.locked || l.hidden) return;
              // Check intersection
              if (l.x < mcX + mcW && l.x + l.width > mcX &&
                  l.y < mcY + mcH && l.y + l.height > mcY) {
                selected.push(l.id);
              }
            });

            if (JSON.stringify(state.selectedIds) !== JSON.stringify(selected)) {
               state.selectedIds = selected;
               state.selectedId = selected[selected.length - 1] || null;
               window.updateCanvasSelection();
               window.renderLayerList();
               window.renderLayerControls();
            }
          };

          const onUp = (ev) => {
            if (marquee.parentNode) marquee.parentNode.removeChild(marquee);
            if (!isDragging) {
               // Just a click on empty canvas -> clear selection
               window.clearSelection();
            }
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }
      });

      vp.addEventListener('wheel', e => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const zoomDelta = e.deltaY > 0 ? 0.9 : 1.1;
          setZoom(state.viewport.zoom * zoomDelta);
        } else {
          state.viewport.panX -= e.deltaX / state.viewport.zoom;
          state.viewport.panY -= e.deltaY / state.viewport.zoom;
          window.renderCanvas();
        }
      }, { passive: false });
    }

  </script>
</body>
</html>
`

## 3. All Project Files

` ext
C:\tmp\mockup-studio\.env.example
C:\tmp\mockup-studio\.gitignore
C:\tmp\mockup-studio\AI_CONSTRAINTS.md
C:\tmp\mockup-studio\alembic.ini
C:\tmp\mockup-studio\ARCHITECTURE_OVERHAUL_PLAN.md
C:\tmp\mockup-studio\audit_nulls.py
C:\tmp\mockup-studio\canvas_controls.txt
C:\tmp\mockup-studio\check_dom.py
C:\tmp\mockup-studio\check_errors.py
C:\tmp\mockup-studio\check_grid.py
C:\tmp\mockup-studio\DESIGN-framer.md
C:\tmp\mockup-studio\find_bad_patterns.py
C:\tmp\mockup-studio\find_funcs.py
C:\tmp\mockup-studio\find_scripts.py
C:\tmp\mockup-studio\fix_state_error.py
C:\tmp\mockup-studio\FUNCTIONAL_TREE.md
C:\tmp\mockup-studio\generate_audit.ps1
C:\tmp\mockup-studio\LAYER_CONTROLS.md
C:\tmp\mockup-studio\LICENSE
C:\tmp\mockup-studio\move_script.py
C:\tmp\mockup-studio\old_html.tmp
C:\tmp\mockup-studio\opencode.json
C:\tmp\mockup-studio\package-lock.json
C:\tmp\mockup-studio\package.json
C:\tmp\mockup-studio\patch_listeners.py
C:\tmp\mockup-studio\PLAN.md
C:\tmp\mockup-studio\PROJECT_AUDIT.md
C:\tmp\mockup-studio\PROJECT_AUDIT_FULL.md
C:\tmp\mockup-studio\pyproject.toml
C:\tmp\mockup-studio\README.md
C:\tmp\mockup-studio\RECOVERY_PLAN.md
C:\tmp\mockup-studio\requirements.txt
C:\tmp\mockup-studio\run.py
C:\tmp\mockup-studio\screenshot.py
C:\tmp\mockup-studio\screenshot_multi.py
C:\tmp\mockup-studio\tail_of_file.txt
C:\tmp\mockup-studio\test_fetch.html
C:\tmp\mockup-studio\test_interactions.py
C:\tmp\mockup-studio\test_load.py
C:\tmp\mockup-studio\UI_WIREFRAME.md
C:\tmp\mockup-studio\UX_REWRITE.md
C:\tmp\mockup-studio\.pytest_cache\.gitignore
C:\tmp\mockup-studio\.pytest_cache\CACHEDIR.TAG
C:\tmp\mockup-studio\.pytest_cache\README.md
C:\tmp\mockup-studio\.pytest_cache\v\cache\lastfailed
C:\tmp\mockup-studio\.pytest_cache\v\cache\nodeids
C:\tmp\mockup-studio\app\config.py
C:\tmp\mockup-studio\app\__init__.py
C:\tmp\mockup-studio\app\db\models.py
C:\tmp\mockup-studio\app\db\session.py
C:\tmp\mockup-studio\app\db\__init__.py
C:\tmp\mockup-studio\app\db\migrations\env.py
C:\tmp\mockup-studio\app\db\migrations\script.py.mako
C:\tmp\mockup-studio\app\db\migrations\versions\0001_initial.py
C:\tmp\mockup-studio\app\db\migrations\versions\__pycache__\0001_initial.cpython-314.pyc
C:\tmp\mockup-studio\app\db\migrations\__pycache__\env.cpython-314.pyc
C:\tmp\mockup-studio\app\db\__pycache__\models.cpython-314.pyc
C:\tmp\mockup-studio\app\db\__pycache__\session.cpython-314.pyc
C:\tmp\mockup-studio\app\db\__pycache__\__init__.cpython-314.pyc
C:\tmp\mockup-studio\app\routes\mockup.py
C:\tmp\mockup-studio\app\routes\__init__.py
C:\tmp\mockup-studio\app\routes\__pycache__\mockup.cpython-314.pyc
C:\tmp\mockup-studio\app\routes\__pycache__\__init__.cpython-314.pyc
C:\tmp\mockup-studio\app\static\js\mockup-studio\assets.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\canvas-fx.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\canvas-utils.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\capabilities.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\constants.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\drafts.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\export.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\frames.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\history.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\layers.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\main.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\render-canvas.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\render-layer.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\render.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\selection.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\state-io.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\state.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\transform.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\utils.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\context-menu.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\panel.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\popups.js
C:\tmp\mockup-studio\app\static\js\mockup-studio\ui\text-layer.js
C:\tmp\mockup-studio\app\templates\icons_spritesheet.html
C:\tmp\mockup-studio\app\templates\legacy-script.html
C:\tmp\mockup-studio\app\templates\mockup_studio.html
C:\tmp\mockup-studio\app\__pycache__\config.cpython-314.pyc
C:\tmp\mockup-studio\app\__pycache__\__init__.cpython-314.pyc
C:\tmp\mockup-studio\data\mockup-studio.db
C:\tmp\mockup-studio\data\mockup-studio.db-shm
C:\tmp\mockup-studio\data\mockup-studio.db-wal
C:\tmp\mockup-studio\fonts\_fd.meta.json
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\OTF\Aktura-Regular.otf
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\WEB\README.md
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\WEB\css\aktura.css
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\WEB\fonts\Aktura-Regular.eot
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\WEB\fonts\Aktura-Regular.ttf
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\WEB\fonts\Aktura-Regular.woff
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\Fonts\WEB\fonts\Aktura-Regular.woff2
C:\tmp\mockup-studio\fonts\Aktura_Complete\Aktura_Complete\License\FFL.txt
C:\tmp\mockup-studio\fonts\amoria\AMORIA.otf
C:\tmp\mockup-studio\fonts\amoria\Read Me!.txt
C:\tmp\mockup-studio\fonts\arabian-knight\ARABIAN KNIGHT.ttf
C:\tmp\mockup-studio\fonts\arabian-knight\Font License - Please Read.txt
C:\tmp\mockup-studio\fonts\arcade\Arcade.ttf
C:\tmp\mockup-studio\fonts\Aref_Ruqaa_Ink\ArefRuqaaInk-Bold.ttf
C:\tmp\mockup-studio\fonts\Aref_Ruqaa_Ink\ArefRuqaaInk-Regular.ttf
C:\tmp\mockup-studio\fonts\Aref_Ruqaa_Ink\OFL.txt
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\OTF\BebasNeue-Regular.otf
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\WEB\README.md
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\WEB\css\bebas-neue.css
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\WEB\fonts\BebasNeue-Regular.eot
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\WEB\fonts\BebasNeue-Regular.ttf
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\WEB\fonts\BebasNeue-Regular.woff
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\Fonts\WEB\fonts\BebasNeue-Regular.woff2
C:\tmp\mockup-studio\fonts\BebasNeue_Complete\BebasNeue_Complete\License\OFL.txt
C:\tmp\mockup-studio\fonts\black-knight\BlackKnightFLF.ttf
C:\tmp\mockup-studio\fonts\brado_quena\BradoQuena-Regular.ttf
C:\tmp\mockup-studio\fonts\brado_quena\Important note (DEMO FONT).txt
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\OTF\Britney-Bold.otf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\OTF\Britney-Light.otf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\OTF\Britney-Regular.otf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\OTF\Britney-Ultra.otf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\TTF\Britney-Variable.ttf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\README.md
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\css\britney.css
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Bold.eot
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Bold.ttf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Bold.woff
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Bold.woff2
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Light.eot
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Light.ttf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Light.woff
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Light.woff2
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Regular.eot
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Regular.ttf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Regular.woff
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Regular.woff2
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Ultra.eot
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Ultra.ttf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Ultra.woff
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Ultra.woff2
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Variable.eot
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Variable.ttf
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Variable.woff
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\Fonts\WEB\fonts\Britney-Variable.woff2
C:\tmp\mockup-studio\fonts\Britney_Complete\Britney_Complete\License\FFL.txt
C:\tmp\mockup-studio\fonts\Bungee_Spice\BungeeSpice-Regular.ttf
C:\tmp\mockup-studio\fonts\Bungee_Spice\OFL.txt
C:\tmp\mockup-studio\fonts\canterbury\Canterbury.ttf
C:\tmp\mockup-studio\fonts\Cherry_Bomb_One\CherryBombOne-Regular.ttf
C:\tmp\mockup-studio\fonts\Cherry_Bomb_One\OFL.txt
C:\tmp\mockup-studio\fonts\christmas-eve\christmaseve.ttf
C:\tmp\mockup-studio\fonts\christmas-eve\READ ME!!.txt
C:\tmp\mockup-studio\fonts\christmas-eve\show.png
C:\tmp\mockup-studio\fonts\DynaPuff\DynaPuff-VariableFont_wdth,wght.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\OFL.txt
C:\tmp\mockup-studio\fonts\DynaPuff\README.txt
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff-Bold.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff-Medium.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff-Regular.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff-SemiBold.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_Condensed-Bold.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_Condensed-Medium.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_Condensed-Regular.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_Condensed-SemiBold.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_SemiCondensed-Bold.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_SemiCondensed-Medium.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_SemiCondensed-Regular.ttf
C:\tmp\mockup-studio\fonts\DynaPuff\static\DynaPuff_SemiCondensed-SemiBold.ttf
C:\tmp\mockup-studio\fonts\erthqake\ERTHQAKE.TTF
C:\tmp\mockup-studio\fonts\erthqake\ERTHQAKE.txt
C:\tmp\mockup-studio\fonts\fight-this\FightThis.txt
C:\tmp\mockup-studio\fonts\fight-this\FIGHTT__.afm
C:\tmp\mockup-studio\fonts\fight-this\FIGHTT__.pfb
C:\tmp\mockup-studio\fonts\fight-this\FIGHTT__.pfm
C:\tmp\mockup-studio\fonts\fight-this\FIGHTT__.ttf
C:\tmp\mockup-studio\fonts\gang-of-three\go3v2.ttf
C:\tmp\mockup-studio\fonts\lms-beyond-infinity\LMS Beyond Infinity.ttf
C:\tmp\mockup-studio\fonts\lollipop_2\Lollipop PERSONAL USE ONLY!.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\OTF\Melodrama-Bold.otf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\OTF\Melodrama-Light.otf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\OTF\Melodrama-Medium.otf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\OTF\Melodrama-Regular.otf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\OTF\Melodrama-Semibold.otf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\TTF\Melodrama-Variable.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\README.md
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\css\melodrama.css
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Bold.eot
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Bold.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Bold.woff
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Bold.woff2
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Light.eot
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Light.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Light.woff
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Light.woff2
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Medium.eot
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Medium.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Medium.woff
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Medium.woff2
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Regular.eot
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Regular.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Regular.woff
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Regular.woff2
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Semibold.eot
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Semibold.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Semibold.woff
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Semibold.woff2
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Variable.eot
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Variable.ttf
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Variable.woff
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\Fonts\WEB\fonts\Melodrama-Variable.woff2
C:\tmp\mockup-studio\fonts\Melodrama_Complete\Melodrama_Complete\License\FFL.txt
C:\tmp\mockup-studio\fonts\monster-ag\Monster AG.ttf
C:\tmp\mockup-studio\fonts\monterey\MontereyFLF-Bold.ttf
C:\tmp\mockup-studio\fonts\monterey\MontereyFLF-BoldItalic.ttf
C:\tmp\mockup-studio\fonts\monterey\MontereyFLF-Italic.ttf
C:\tmp\mockup-studio\fonts\monterey\MontereyFLF.ttf
C:\tmp\mockup-studio\fonts\monterey\MontereyMediumFLF.ttf
C:\tmp\mockup-studio\fonts\motion-picture\License - READ THIS.txt
C:\tmp\mockup-studio\fonts\motion-picture\MotionPicture_PersonalUseOnly.ttf
C:\tmp\mockup-studio\fonts\motion-picture\motion_picture_flag.png
C:\tmp\mockup-studio\fonts\motion-picture\motion_picture_poster.png
C:\tmp\mockup-studio\fonts\Nabla\Nabla-Regular-VariableFont_EDPT,EHLT.ttf
C:\tmp\mockup-studio\fonts\Nabla\OFL.txt
C:\tmp\mockup-studio\fonts\Nabla\README.txt
C:\tmp\mockup-studio\fonts\nicholas\Nicholas.otf
C:\tmp\mockup-studio\fonts\nicholas\Nicholas.ttf
C:\tmp\mockup-studio\fonts\nightmare-before-christmas\Nightmare Before Christmas.ttf
C:\tmp\mockup-studio\fonts\open-24-display\copyfont.txt
C:\tmp\mockup-studio\fonts\open-24-display\Open 24 Display St.ttf
C:\tmp\mockup-studio\fonts\optien\License - READ THIS.txt
C:\tmp\mockup-studio\fonts\optien\Optien.ttf
C:\tmp\mockup-studio\fonts\optien\Optien_flag.png
C:\tmp\mockup-studio\fonts\optien\Optien_poster.png
C:\tmp\mockup-studio\fonts\organo\Organo-poster.png
C:\tmp\mockup-studio\fonts\organo\Organo.ttf
C:\tmp\mockup-studio\fonts\organo\Terms.txt
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-Black.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-Bold.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-ExtraBold.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-ExtraLight.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-Light.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-Medium.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-Regular.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-SemiBold.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\OTF\Outfit-Thin.otf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\TTF\Outfit-Variable.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\README.md
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\css\outfit.css
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Black.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Black.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Black.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Black.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Bold.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Bold.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Bold.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Bold.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraBold.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraBold.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraBold.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraBold.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraLight.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraLight.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraLight.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-ExtraLight.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Light.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Light.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Light.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Light.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Medium.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Medium.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Medium.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Medium.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Regular.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Regular.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Regular.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Regular.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-SemiBold.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-SemiBold.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-SemiBold.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-SemiBold.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Thin.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Thin.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Thin.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Thin.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Variable.eot
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Variable.ttf
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Variable.woff
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\Fonts\WEB\fonts\Outfit-Variable.woff2
C:\tmp\mockup-studio\fonts\Outfit_Complete\Outfit_Complete\License\OFL.txt
C:\tmp\mockup-studio\fonts\paladin\PaladinFLF.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Black.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-BlackItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Bold.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-BoldItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-ExtraBold.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-ExtraBoldItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-ExtraLight.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-ExtraLightItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Italic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Light.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-LightItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Medium.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-MediumItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Regular.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-SemiBold.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-SemiBoldItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-Thin.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\OTF\Poppins-ThinItalic.otf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\TTF\Poppins-Variable.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\TTF\Poppins-VariableItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\README.md
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\css\poppins.css
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Black.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Black.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Black.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Black.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BlackItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BlackItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BlackItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BlackItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Bold.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Bold.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Bold.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Bold.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BoldItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BoldItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BoldItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-BoldItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBold.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBold.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBold.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBold.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBoldItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBoldItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBoldItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraBoldItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLight.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLight.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLight.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLight.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLightItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLightItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLightItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ExtraLightItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Italic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Italic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Italic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Italic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Light.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Light.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Light.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Light.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-LightItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-LightItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-LightItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-LightItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Medium.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Medium.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Medium.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Medium.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-MediumItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-MediumItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-MediumItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-MediumItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Regular.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Regular.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Regular.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Regular.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBold.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBold.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBold.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBold.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBoldItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBoldItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBoldItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-SemiBoldItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Thin.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Thin.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Thin.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Thin.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ThinItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ThinItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ThinItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-ThinItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Variable.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Variable.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Variable.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-Variable.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-VariableItalic.eot
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-VariableItalic.ttf
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-VariableItalic.woff
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\Fonts\WEB\fonts\Poppins-VariableItalic.woff2
C:\tmp\mockup-studio\fonts\Poppins_Complete\Poppins_Complete\License\OFL.txt
C:\tmp\mockup-studio\fonts\Reem_Kufi_Ink\OFL.txt
C:\tmp\mockup-studio\fonts\Reem_Kufi_Ink\ReemKufiInk-Regular.ttf
C:\tmp\mockup-studio\fonts\riesling\riesling.ttf
C:\tmp\mockup-studio\fonts\ruthless-two\drippin2.png
C:\tmp\mockup-studio\fonts\ruthless-two\License - READ THIS.txt
C:\tmp\mockup-studio\fonts\ruthless-two\RuthlessDrippin2.ttf
C:\tmp\mockup-studio\fonts\ruthless-two\RuthlessWreckin2.ttf
C:\tmp\mockup-studio\fonts\ruthless-two\wreckin2.png
C:\tmp\mockup-studio\fonts\saint_carell\READ_BEFORE_ANY_USE.txt
C:\tmp\mockup-studio\fonts\saint_carell\SaintCarellClean_PERSONAL_USE_ONLY.otf
C:\tmp\mockup-studio\fonts\saint_carell\SaintCarell_PERSONAL_USE_ONLY.otf
C:\tmp\mockup-studio\fonts\saint_carell\img\saint-carell_flag.png
C:\tmp\mockup-studio\fonts\saint_carell\img\saint-carell_poster01.png
C:\tmp\mockup-studio\fonts\saint_carell\img\saint-carell_poster02.png
C:\tmp\mockup-studio\fonts\saint_carell\img\saint-carell_poster03.png
C:\tmp\mockup-studio\fonts\saint_carell\img\saint-carell_poster04.png
C:\tmp\mockup-studio\fonts\saint_carell\img\saint-carell_poster07.png
C:\tmp\mockup-studio\fonts\sakire\Sakire.ttf
C:\tmp\mockup-studio\fonts\sex_face\Sex Face Italic.ttf
C:\tmp\mockup-studio\fonts\sex_face\Sex Face License.txt
C:\tmp\mockup-studio\fonts\sex_face\Sex Face Sample.pdf
C:\tmp\mockup-studio\fonts\sex_face\Sex Face.ttf
C:\tmp\mockup-studio\fonts\Shizuru\OFL.txt
C:\tmp\mockup-studio\fonts\Shizuru\Shizuru-Regular.ttf
C:\tmp\mockup-studio\fonts\silverandes\Read Me.txt
C:\tmp\mockup-studio\fonts\silverandes\Silverandes Trial.otf
C:\tmp\mockup-studio\fonts\somelist\More Info.txt
C:\tmp\mockup-studio\fonts\somelist\Read Me.pdf
C:\tmp\mockup-studio\fonts\somelist\Somelist.jpg
C:\tmp\mockup-studio\fonts\somelist\Somelist.otf
C:\tmp\mockup-studio\fonts\somelist\Somelist.ttf
C:\tmp\mockup-studio\fonts\the-incredibles\Incredibles.ttf
C:\tmp\mockup-studio\fonts\you-murderer\font info.txt
C:\tmp\mockup-studio\fonts\you-murderer\youmurdererbb_reg.ttf
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrows_Reload_01.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Down.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Down_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Down_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Up.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Up_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Circle_Up_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Left_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Left_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Left_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Right_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Right_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Right_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Down_Up.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Left_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Left_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Left_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Left_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Reload_02.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Right_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Right_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Right_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Down_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Down_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Left_Down.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Left_Up.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Right_Down.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Right_Up.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Up_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Sub_Up_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Undo_Down_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Undo_Down_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Undo_Up_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Undo_Up_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_Left_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_Left_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_Left_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_Right_LG.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_Right_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_Right_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Arrow_Up_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Circle_Down.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Circle_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Circle_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Circle_Up.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Down_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Down_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Left_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Right_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Up_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Caret_Up_SM.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Down.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Down_Duo.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Left.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Left_Duo.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Left_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Right.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Right_Duo.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Right_MD.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Up.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Chevron_Up_Duo.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Expand.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Shrink.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Unfold_Less.svg
C:\tmp\mockup-studio\icons.svg\Arrows\Arrow\Unfold_More.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_Column.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_Minus_Square.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_Plus.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_Plus_Circle.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_Plus_Square.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_Row.svg
C:\tmp\mockup-studio\icons.svg\Edit\Add_To_Queue.svg
C:\tmp\mockup-studio\icons.svg\Edit\Bold.svg
C:\tmp\mockup-studio\icons.svg\Edit\Close_Circle.svg
C:\tmp\mockup-studio\icons.svg\Edit\Close_Square.svg
C:\tmp\mockup-studio\icons.svg\Edit\Columns.svg
C:\tmp\mockup-studio\icons.svg\Edit\Combine_Cells.svg
C:\tmp\mockup-studio\icons.svg\Edit\Copy.svg
C:\tmp\mockup-studio\icons.svg\Edit\Crop.svg
C:\tmp\mockup-studio\icons.svg\Edit\Delete_Column.svg
C:\tmp\mockup-studio\icons.svg\Edit\Delete_Row.svg
C:\tmp\mockup-studio\icons.svg\Edit\Double_Quotes_L.svg
C:\tmp\mockup-studio\icons.svg\Edit\Double_Quotes_R.svg
C:\tmp\mockup-studio\icons.svg\Edit\Edit_Pencil_01.svg
C:\tmp\mockup-studio\icons.svg\Edit\Edit_Pencil_02.svg
C:\tmp\mockup-studio\icons.svg\Edit\Edit_Pencil_Line_01.svg
C:\tmp\mockup-studio\icons.svg\Edit\Edit_Pencil_Line_02.svg
C:\tmp\mockup-studio\icons.svg\Edit\Figma.svg
C:\tmp\mockup-studio\icons.svg\Edit\Font.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading_H1.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading_H2.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading_H3.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading_H4.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading_H5.svg
C:\tmp\mockup-studio\icons.svg\Edit\Heading_H6.svg
C:\tmp\mockup-studio\icons.svg\Edit\Hide.svg
C:\tmp\mockup-studio\icons.svg\Edit\Italic.svg
C:\tmp\mockup-studio\icons.svg\Edit\Layer.svg
C:\tmp\mockup-studio\icons.svg\Edit\Layers.svg
C:\tmp\mockup-studio\icons.svg\Edit\List_Add.svg
C:\tmp\mockup-studio\icons.svg\Edit\List_Check.svg
C:\tmp\mockup-studio\icons.svg\Edit\List_Checklist.svg
C:\tmp\mockup-studio\icons.svg\Edit\List_Ordered.svg
C:\tmp\mockup-studio\icons.svg\Edit\List_Remove.svg
C:\tmp\mockup-studio\icons.svg\Edit\List_Unordered.svg
C:\tmp\mockup-studio\icons.svg\Edit\Mention.svg
C:\tmp\mockup-studio\icons.svg\Edit\Move.svg
C:\tmp\mockup-studio\icons.svg\Edit\Move_Horizontal.svg
C:\tmp\mockup-studio\icons.svg\Edit\Move_Vertical.svg
C:\tmp\mockup-studio\icons.svg\Edit\Paperclip_Attechment_Horizontal.svg
C:\tmp\mockup-studio\icons.svg\Edit\Paperclip_Attechment_Tilt.svg
C:\tmp\mockup-studio\icons.svg\Edit\Paragraph.svg
C:\tmp\mockup-studio\icons.svg\Edit\Path.svg
C:\tmp\mockup-studio\icons.svg\Edit\Redo.svg
C:\tmp\mockup-studio\icons.svg\Edit\Remove_Minus.svg
C:\tmp\mockup-studio\icons.svg\Edit\Remove_Minus_Circle.svg
C:\tmp\mockup-studio\icons.svg\Edit\Rows.svg
C:\tmp\mockup-studio\icons.svg\Edit\Ruler.svg
C:\tmp\mockup-studio\icons.svg\Edit\Select_Multiple.svg
C:\tmp\mockup-studio\icons.svg\Edit\Show.svg
C:\tmp\mockup-studio\icons.svg\Edit\Single_Quotes_L.svg
C:\tmp\mockup-studio\icons.svg\Edit\Single_Quotes_R.svg
C:\tmp\mockup-studio\icons.svg\Edit\Sort_Ascending.svg
C:\tmp\mockup-studio\icons.svg\Edit\Sort_Descending.svg
C:\tmp\mockup-studio\icons.svg\Edit\Strikethrough.svg
C:\tmp\mockup-studio\icons.svg\Edit\Swatches_Palette.svg
C:\tmp\mockup-studio\icons.svg\Edit\Table.svg
C:\tmp\mockup-studio\icons.svg\Edit\Table_Add.svg
C:\tmp\mockup-studio\icons.svg\Edit\Table_Remove.svg
C:\tmp\mockup-studio\icons.svg\Edit\Text.svg
C:\tmp\mockup-studio\icons.svg\Edit\Text_Align_Center.svg
C:\tmp\mockup-studio\icons.svg\Edit\Text_Align_Justify.svg
C:\tmp\mockup-studio\icons.svg\Edit\Text_Align_Left.svg
C:\tmp\mockup-studio\icons.svg\Edit\Text_Align_Right.svg
C:\tmp\mockup-studio\icons.svg\Edit\Underline.svg
C:\tmp\mockup-studio\icons.svg\Edit\Undo.svg
C:\tmp\mockup-studio\icons.svg\Environment\Bulb.svg
C:\tmp\mockup-studio\icons.svg\Environment\Coffee.svg
C:\tmp\mockup-studio\icons.svg\Environment\Coffe_To_Go.svg
C:\tmp\mockup-studio\icons.svg\Environment\Cookie.svg
C:\tmp\mockup-studio\icons.svg\Environment\Cupcake.svg
C:\tmp\mockup-studio\icons.svg\Environment\First_Aid.svg
C:\tmp\mockup-studio\icons.svg\Environment\Leaf.svg
C:\tmp\mockup-studio\icons.svg\Environment\Moon.svg
C:\tmp\mockup-studio\icons.svg\Environment\Planet.svg
C:\tmp\mockup-studio\icons.svg\Environment\Puzzle.svg
C:\tmp\mockup-studio\icons.svg\Environment\Rainbow.svg
C:\tmp\mockup-studio\icons.svg\Environment\Sun.svg
C:\tmp\mockup-studio\icons.svg\Environment\Water_Drop.svg
C:\tmp\mockup-studio\icons.svg\File\Archive.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Add.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Check.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Close.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Download.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Off.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Remove.svg
C:\tmp\mockup-studio\icons.svg\File\Cloud_Upload.svg
C:\tmp\mockup-studio\icons.svg\File\Download_Package.svg
C:\tmp\mockup-studio\icons.svg\File\Files.svg
C:\tmp\mockup-studio\icons.svg\File\File_Add.svg
C:\tmp\mockup-studio\icons.svg\File\File_Blank.svg
C:\tmp\mockup-studio\icons.svg\File\File_Check.svg
C:\tmp\mockup-studio\icons.svg\File\File_Close.svg
C:\tmp\mockup-studio\icons.svg\File\File_Code.svg
C:\tmp\mockup-studio\icons.svg\File\File_Document.svg
C:\tmp\mockup-studio\icons.svg\File\File_Download.svg
C:\tmp\mockup-studio\icons.svg\File\File_Edit.svg
C:\tmp\mockup-studio\icons.svg\File\File_Remove.svg
C:\tmp\mockup-studio\icons.svg\File\File_Search.svg
C:\tmp\mockup-studio\icons.svg\File\File_Upload.svg
C:\tmp\mockup-studio\icons.svg\File\Folder.svg
C:\tmp\mockup-studio\icons.svg\File\Folders.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Add.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Check.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Close.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Code.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Document.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Download.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Edit.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Open.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Remove.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Search.svg
C:\tmp\mockup-studio\icons.svg\File\Folder_Upload.svg
C:\tmp\mockup-studio\icons.svg\File\Note.svg
C:\tmp\mockup-studio\icons.svg\File\Notebook.svg
C:\tmp\mockup-studio\icons.svg\File\Note_Edit.svg
C:\tmp\mockup-studio\icons.svg\File\Note_Search.svg
C:\tmp\mockup-studio\icons.svg\Interface\Book.svg
C:\tmp\mockup-studio\icons.svg\Interface\Bookmark.svg
C:\tmp\mockup-studio\icons.svg\Interface\Book_Open.svg
C:\tmp\mockup-studio\icons.svg\Interface\Chart_Bar_Horizontal_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Chart_Bar_Vertical_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Chart_Line.svg
C:\tmp\mockup-studio\icons.svg\Interface\Chart_Pie.svg
C:\tmp\mockup-studio\icons.svg\Interface\Check.svg
C:\tmp\mockup-studio\icons.svg\Interface\Checkbox_Check.svg
C:\tmp\mockup-studio\icons.svg\Interface\Checkbox_Fill.svg
C:\tmp\mockup-studio\icons.svg\Interface\Checkbox_Unchecked.svg
C:\tmp\mockup-studio\icons.svg\Interface\Check_All.svg
C:\tmp\mockup-studio\icons.svg\Interface\Check_All_Big.svg
C:\tmp\mockup-studio\icons.svg\Interface\Check_Big.svg
C:\tmp\mockup-studio\icons.svg\Interface\Command.svg
C:\tmp\mockup-studio\icons.svg\Interface\Credit_Card_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Credit_Card_02.svg
C:\tmp\mockup-studio\icons.svg\Interface\Download.svg
C:\tmp\mockup-studio\icons.svg\Interface\Drag_Horizontal.svg
C:\tmp\mockup-studio\icons.svg\Interface\Drag_Vertical.svg
C:\tmp\mockup-studio\icons.svg\Interface\Dummy_Circle.svg
C:\tmp\mockup-studio\icons.svg\Interface\Dummy_Circle_Small.svg
C:\tmp\mockup-studio\icons.svg\Interface\Dummy_Square.svg
C:\tmp\mockup-studio\icons.svg\Interface\Dummy_Square_Small.svg
C:\tmp\mockup-studio\icons.svg\Interface\Exit.svg
C:\tmp\mockup-studio\icons.svg\Interface\External_Link.svg
C:\tmp\mockup-studio\icons.svg\Interface\Filter.svg
C:\tmp\mockup-studio\icons.svg\Interface\Filter_Off.svg
C:\tmp\mockup-studio\icons.svg\Interface\Gift.svg
C:\tmp\mockup-studio\icons.svg\Interface\Handbag.svg
C:\tmp\mockup-studio\icons.svg\Interface\Heart_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Heart_02.svg
C:\tmp\mockup-studio\icons.svg\Interface\Instance.svg
C:\tmp\mockup-studio\icons.svg\Interface\Label.svg
C:\tmp\mockup-studio\icons.svg\Interface\Line_L.svg
C:\tmp\mockup-studio\icons.svg\Interface\Line_M.svg
C:\tmp\mockup-studio\icons.svg\Interface\Line_S.svg
C:\tmp\mockup-studio\icons.svg\Interface\Line_Xl.svg
C:\tmp\mockup-studio\icons.svg\Interface\Link.svg
C:\tmp\mockup-studio\icons.svg\Interface\Link_Break.svg
C:\tmp\mockup-studio\icons.svg\Interface\Link_Horizontal.svg
C:\tmp\mockup-studio\icons.svg\Interface\Link_Horizontal_Off.svg
C:\tmp\mockup-studio\icons.svg\Interface\Link_Vertical.svg
C:\tmp\mockup-studio\icons.svg\Interface\Loading.svg
C:\tmp\mockup-studio\icons.svg\Interface\Lock.svg
C:\tmp\mockup-studio\icons.svg\Interface\Lock_Open.svg
C:\tmp\mockup-studio\icons.svg\Interface\Log_Out.svg
C:\tmp\mockup-studio\icons.svg\Interface\Magnifying_Glass_Minus.svg
C:\tmp\mockup-studio\icons.svg\Interface\Magnifying_Glass_Plus.svg
C:\tmp\mockup-studio\icons.svg\Interface\Main_Component.svg
C:\tmp\mockup-studio\icons.svg\Interface\Option.svg
C:\tmp\mockup-studio\icons.svg\Interface\Radio_Fill.svg
C:\tmp\mockup-studio\icons.svg\Interface\Radio_Unchecked.svg
C:\tmp\mockup-studio\icons.svg\Interface\Search_Magnifying_Glass.svg
C:\tmp\mockup-studio\icons.svg\Interface\Settings.svg
C:\tmp\mockup-studio\icons.svg\Interface\Settings_Future.svg
C:\tmp\mockup-studio\icons.svg\Interface\Shopping_Bag_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Shopping_Bag_02.svg
C:\tmp\mockup-studio\icons.svg\Interface\Shopping_Cart_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Shopping_Cart_02.svg
C:\tmp\mockup-studio\icons.svg\Interface\Slider_01.svg
C:\tmp\mockup-studio\icons.svg\Interface\Slider_02.svg
C:\tmp\mockup-studio\icons.svg\Interface\Slider_03.svg
C:\tmp\mockup-studio\icons.svg\Interface\Star.svg
C:\tmp\mockup-studio\icons.svg\Interface\Suitcase.svg
C:\tmp\mockup-studio\icons.svg\Interface\Swicht_Left.svg
C:\tmp\mockup-studio\icons.svg\Interface\Swicht_Right.svg
C:\tmp\mockup-studio\icons.svg\Interface\Tag.svg
C:\tmp\mockup-studio\icons.svg\Interface\Ticket_Voucher.svg
C:\tmp\mockup-studio\icons.svg\Interface\Trash_Empty.svg
C:\tmp\mockup-studio\icons.svg\Interface\Trash_Full.svg
C:\tmp\mockup-studio\icons.svg\Interface\Trending_Down.svg
C:\tmp\mockup-studio\icons.svg\Interface\Trending_Up.svg
C:\tmp\mockup-studio\icons.svg\Media\Airplay.svg
C:\tmp\mockup-studio\icons.svg\Media\Chromecast.svg
C:\tmp\mockup-studio\icons.svg\Media\Forward.svg
C:\tmp\mockup-studio\icons.svg\Media\Headphones.svg
C:\tmp\mockup-studio\icons.svg\Media\Image_01.svg
C:\tmp\mockup-studio\icons.svg\Media\Image_02.svg
C:\tmp\mockup-studio\icons.svg\Media\Pause.svg
C:\tmp\mockup-studio\icons.svg\Media\Pause_Circle.svg
C:\tmp\mockup-studio\icons.svg\Media\Play.svg
C:\tmp\mockup-studio\icons.svg\Media\Play_Circle.svg
C:\tmp\mockup-studio\icons.svg\Media\Rewind.svg
C:\tmp\mockup-studio\icons.svg\Media\Shuffle.svg
C:\tmp\mockup-studio\icons.svg\Media\Skip_Back.svg
C:\tmp\mockup-studio\icons.svg\Media\Skip_Forward.svg
C:\tmp\mockup-studio\icons.svg\Media\Stop.svg
C:\tmp\mockup-studio\icons.svg\Media\Stop_Circle.svg
C:\tmp\mockup-studio\icons.svg\Media\Volume_Max.svg
C:\tmp\mockup-studio\icons.svg\Media\Volume_Min.svg
C:\tmp\mockup-studio\icons.svg\Media\Volume_Minus.svg
C:\tmp\mockup-studio\icons.svg\Media\Volume_Off.svg
C:\tmp\mockup-studio\icons.svg\Media\Volume_Off_02.svg
C:\tmp\mockup-studio\icons.svg\Media\Volume_Plus.svg
C:\tmp\mockup-studio\icons.svg\Menu\Close_LG.svg
C:\tmp\mockup-studio\icons.svg\Menu\Close_MD.svg
C:\tmp\mockup-studio\icons.svg\Menu\Close_SM.svg
C:\tmp\mockup-studio\icons.svg\Menu\Hamburger_LG.svg
C:\tmp\mockup-studio\icons.svg\Menu\Hamburger_MD.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Alt_01.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Alt_02.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Alt_03.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Alt_04.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Alt_05.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Duo_LG.svg
C:\tmp\mockup-studio\icons.svg\Menu\Menu_Duo_MD.svg
C:\tmp\mockup-studio\icons.svg\Menu\More_Grid_Big.svg
C:\tmp\mockup-studio\icons.svg\Menu\More_Grid_Small.svg
C:\tmp\mockup-studio\icons.svg\Menu\More_Horizontal.svg
C:\tmp\mockup-studio\icons.svg\Menu\More_Vertical.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Building_01.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Building_02.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Building_03.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Building_04.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Car_Auto.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Compass.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Flag.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Globe.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_01.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_02.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_03.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_Add.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_Check.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_Close.svg
C:\tmp\mockup-studio\icons.svg\Navigation\House_Remove.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Map.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Map_Pin.svg
C:\tmp\mockup-studio\icons.svg\Navigation\Navigation.svg
C:\tmp\mockup-studio\icons.svg\Shape\Circle.svg
C:\tmp\mockup-studio\icons.svg\Shape\Octagon.svg
C:\tmp\mockup-studio\icons.svg\Shape\Shield.svg
C:\tmp\mockup-studio\icons.svg\Shape\Square.svg
C:\tmp\mockup-studio\icons.svg\Shape\Triangle.svg
C:\tmp\mockup-studio\icons.svg\Shape\Wavy.svg
C:\tmp\mockup-studio\icons.svg\System\Bar_Bottom.svg
C:\tmp\mockup-studio\icons.svg\System\Bar_Left.svg
C:\tmp\mockup-studio\icons.svg\System\Bar_Right.svg
C:\tmp\mockup-studio\icons.svg\System\Bar_Top.svg
C:\tmp\mockup-studio\icons.svg\System\Camera.svg
C:\tmp\mockup-studio\icons.svg\System\Code.svg
C:\tmp\mockup-studio\icons.svg\System\Cylinder.svg
C:\tmp\mockup-studio\icons.svg\System\Data.svg
C:\tmp\mockup-studio\icons.svg\System\Desktop.svg
C:\tmp\mockup-studio\icons.svg\System\Desktop_Tower.svg
C:\tmp\mockup-studio\icons.svg\System\Devices.svg
C:\tmp\mockup-studio\icons.svg\System\Keyboard.svg
C:\tmp\mockup-studio\icons.svg\System\Laptop.svg
C:\tmp\mockup-studio\icons.svg\System\Mobile.svg
C:\tmp\mockup-studio\icons.svg\System\Mobile_Button.svg
C:\tmp\mockup-studio\icons.svg\System\Monitor.svg
C:\tmp\mockup-studio\icons.svg\System\Monitor_Play.svg
C:\tmp\mockup-studio\icons.svg\System\Mouse.svg
C:\tmp\mockup-studio\icons.svg\System\Moving_Desk.svg
C:\tmp\mockup-studio\icons.svg\System\Printer.svg
C:\tmp\mockup-studio\icons.svg\System\Qr_Code.svg
C:\tmp\mockup-studio\icons.svg\System\Save.svg
C:\tmp\mockup-studio\icons.svg\System\Tablet.svg
C:\tmp\mockup-studio\icons.svg\System\Tablet_Button.svg
C:\tmp\mockup-studio\icons.svg\System\Terminal.svg
C:\tmp\mockup-studio\icons.svg\System\Wifi_High.svg
C:\tmp\mockup-studio\icons.svg\System\Wifi_Low.svg
C:\tmp\mockup-studio\icons.svg\System\Wifi_Medium.svg
C:\tmp\mockup-studio\icons.svg\System\Wifi_None.svg
C:\tmp\mockup-studio\icons.svg\System\Wifi_Off.svg
C:\tmp\mockup-studio\icons.svg\System\Wifi_Problem.svg
C:\tmp\mockup-studio\icons.svg\System\Window.svg
C:\tmp\mockup-studio\icons.svg\System\Window_Check.svg
C:\tmp\mockup-studio\icons.svg\System\Window_Close.svg
C:\tmp\mockup-studio\icons.svg\System\Window_Code_Block.svg
C:\tmp\mockup-studio\icons.svg\System\Window_Sidebar.svg
C:\tmp\mockup-studio\icons.svg\System\Window_Terminal.svg
C:\tmp\mockup-studio\icons.svg\Warning\Circle_Check.svg
C:\tmp\mockup-studio\icons.svg\Warning\Circle_Help.svg
C:\tmp\mockup-studio\icons.svg\Warning\Circle_Warning.svg
C:\tmp\mockup-studio\icons.svg\Warning\Help.svg
C:\tmp\mockup-studio\icons.svg\Warning\Info.svg
C:\tmp\mockup-studio\icons.svg\Warning\Octagon_Check.svg
C:\tmp\mockup-studio\icons.svg\Warning\Octagon_Help.svg
C:\tmp\mockup-studio\icons.svg\Warning\Octagon_Warning.svg
C:\tmp\mockup-studio\icons.svg\Warning\Shield_Check.svg
C:\tmp\mockup-studio\icons.svg\Warning\Shield_Warning.svg
C:\tmp\mockup-studio\icons.svg\Warning\Square_Check.svg
C:\tmp\mockup-studio\icons.svg\Warning\Square_Help.svg
C:\tmp\mockup-studio\icons.svg\Warning\Square_Warning.svg
C:\tmp\mockup-studio\icons.svg\Warning\Stop_Sign.svg
C:\tmp\mockup-studio\icons.svg\Warning\Triangle_Check.svg
C:\tmp\mockup-studio\icons.svg\Warning\Triangle_Warning.svg
C:\tmp\mockup-studio\icons.svg\Warning\Warning.svg
C:\tmp\mockup-studio\icons.svg\Warning\Wavy_Check.svg
C:\tmp\mockup-studio\icons.svg\Warning\Wavy_Help.svg
C:\tmp\mockup-studio\icons.svg\Warning\Wavy_Warning.svg
C:\tmp\mockup-studio\images\.gitkeep
C:\tmp\mockup-studio\images\0750901c24da79fd06b0e7e23bf61ff0.jpg
C:\tmp\mockup-studio\images\0d809645-6856-46f9-92b4-c87dabe94fd9_3840w.jpg
C:\tmp\mockup-studio\images\1d56915cf84b5c6530ccceeffd4114ad.jpg
C:\tmp\mockup-studio\images\2185ed183652fdf85ff10db22d9f47ae.jpg
C:\tmp\mockup-studio\images\2df5985104593a101742dea5b65bb76d.jpg
C:\tmp\mockup-studio\images\2f99972b24798c754710acdf33b4fa8a.jpg
C:\tmp\mockup-studio\images\5a9e9e8a-a682-4b0c-814f-98f6cd78bd29_3840w.webp
C:\tmp\mockup-studio\images\668665f56f03b475dbf89d323aff727e.jpg
C:\tmp\mockup-studio\images\77a00ed4734d82229957d9cf49da9a2a.jpg
C:\tmp\mockup-studio\images\7aa83bce264bd3b919a65d9a5dab2464 (1).jpg
C:\tmp\mockup-studio\images\aesthetic-background-with-pink-neon-led-light-effect.jpg
C:\tmp\mockup-studio\images\babf04937867a59226178486b7d30220.jpg
C:\tmp\mockup-studio\images\ca9d2df5bd160624b7d1321b9898ae10.jpg
C:\tmp\mockup-studio\images\e60d0e2e-ac92-4e83-9d7d-1d6c445544b0_3840w.webp
C:\tmp\mockup-studio\images\e832ad8b-e3f8-4216-a959-3c2d86bad6dc_3840w.webp
C:\tmp\mockup-studio\images\f15181652133a38ae02eb9bdddb50339.jpg
C:\tmp\mockup-studio\images\imgi_101_9510dd568a14133224a30045aa9a8aee.webp
C:\tmp\mockup-studio\images\imgi_101_ef371f977f6d33494e88081112e4dc83.jpg
C:\tmp\mockup-studio\images\imgi_102_4fc9bc2f-8b51-4ed3-92cb-2a7c5a0eca01_800w.jpg
C:\tmp\mockup-studio\images\imgi_105_bb07f3a6473d4cf6c0022d487173517b.jpg
C:\tmp\mockup-studio\images\imgi_10_abstract-background-design-hd-dark-angel-blue_851755-64326.jpg
C:\tmp\mockup-studio\images\imgi_110_45c98d86fc34ed051ce0a6c191015232.jpg
C:\tmp\mockup-studio\images\imgi_120_4238747d20a5099d6bfef5a50d613c31.jpg
C:\tmp\mockup-studio\images\imgi_121_75134536-4198-40bf-9944-315511fe8c0b_800w.jpg
C:\tmp\mockup-studio\images\imgi_124_163fd20193e5d1ce62f86f91baec569a.jpg
C:\tmp\mockup-studio\images\imgi_127_834893a808e0c0ba2c1c6bc1c6819f33.jpg
C:\tmp\mockup-studio\images\imgi_189_a4780cd9-2a3d-4bdc-9e5f-85a097b3a8bf_800w.webp
C:\tmp\mockup-studio\images\imgi_29_f966c105eaf13b8fee7176b2541ed3e4.jpg
C:\tmp\mockup-studio\images\imgi_30_549164ce2cb59fd623d5509b1f2c4491.jpg
C:\tmp\mockup-studio\images\imgi_30_d3d88425-6c73-4aea-bb31-07c9435a43dc_800w.jpg
C:\tmp\mockup-studio\images\imgi_32_29960de95f3d0039852de17e382fb787.jpg
C:\tmp\mockup-studio\images\imgi_35_34f6731a500f08db53454125536b0392.0000000.jpg
C:\tmp\mockup-studio\images\imgi_35_c8136520b9f7d0f6583de6ef2ee644ad.jpg
C:\tmp\mockup-studio\images\imgi_41_684e492e7abc6a6a89938bd1ed1ac092.png
C:\tmp\mockup-studio\images\imgi_55_240edc0b68390674e0d3904b7e801ed5.jpg
C:\tmp\mockup-studio\images\imgi_61_d71fee96d7a0ef6c14b3b2cbccdc96b8.jpg
C:\tmp\mockup-studio\images\imgi_63_2033f2d1060b0a06610f5a14b56cee18.jpg
C:\tmp\mockup-studio\images\imgi_68_da0b37c102c6ead25384dc320f7469ae.jpg
C:\tmp\mockup-studio\images\imgi_70_5feabe2bdf45ad3c0b7752fb8cb60e21.webp
C:\tmp\mockup-studio\images\imgi_71_4cb71b44474312bdbac9354164283ac8.jpg
C:\tmp\mockup-studio\images\imgi_74_6de2ba6e07b531b47c444dea30ea75bb.jpg
C:\tmp\mockup-studio\images\imgi_74_a4f1adb0f16d0a1e9619a02769838a12.webp
C:\tmp\mockup-studio\images\imgi_75_f571ca671fd3dcc1758a8ea7e480c6c1.jpg
C:\tmp\mockup-studio\images\imgi_76_b1d6930da1874a30a467f5667c1f2ffe.jpg
C:\tmp\mockup-studio\images\imgi_77_9657c9dd7c7c438f795079dd72fcb15c.jpg
C:\tmp\mockup-studio\images\imgi_78_0f58db56a2ee90e3c26bfcfd875197d6.jpg
C:\tmp\mockup-studio\images\imgi_80_279e1dbb-efda-45a2-8cfd-c9e80acfae9e_800w.jpg
C:\tmp\mockup-studio\images\imgi_80_f265f63d0298047509a4a99fe69fca70.png
C:\tmp\mockup-studio\images\imgi_81_3add6bc0-5b25-47ff-bf8b-88c6ddc63e35_800w.jpg
C:\tmp\mockup-studio\images\imgi_82_78f9f5e1ff8213d2a94cc948f746e0d1.jpg
C:\tmp\mockup-studio\images\imgi_82_8e7df3fc1307b66a4e066f2e60324635.jpg
C:\tmp\mockup-studio\images\imgi_83_294f2b4fc8c430f7ff19c7afec00de5a.jpg
C:\tmp\mockup-studio\images\imgi_84_dd4e1c3777a54e0365425dbcec3d08aa.jpg
C:\tmp\mockup-studio\images\imgi_88_1306f536e31c22f3cce16fb047a44dc0.jpg
C:\tmp\mockup-studio\images\imgi_88_c15c24526308bd98a24dab50bbab4bb3.jpg
C:\tmp\mockup-studio\images\imgi_91_bef5d830370811f9f4325050b24842ad.jpg
C:\tmp\mockup-studio\images\imgi_92_71cac91410f6a45e937168dd08100e53.jpg
C:\tmp\mockup-studio\images\imgi_95_878c39683abfb2a784ba670752821339.jpg
C:\tmp\mockup-studio\images\imgi_97_3c2ca2ae8a4d56b55cf25b664206de2c.jpg
C:\tmp\mockup-studio\images\imgi_98_fdb8205372b66576f962a6c404158248.jpg
C:\tmp\mockup-studio\images\imgi_99_cc969cd64290f51bed1d6e853b539d69.png
C:\tmp\mockup-studio\images\vibrant-liquid-wavy-background-3d-illustration-abstract-iridescent-fluid-render-neon-holographic-smooth-su.jpg
C:\tmp\mockup-studio\images\_fd.meta.json
C:\tmp\mockup-studio\node_modules\.package-lock.json
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\CHANGELOG.md
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\LICENSE.md
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\package.json
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\README.md
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\ThirdPartyLicenses.json
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\index.cjs
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\index.cjs.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\index.mjs
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\index.mjs.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\resources.json
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\scripts\build.d.mts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\scripts\build.d.mts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\scripts\watch.d.mts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\scripts\watch.d.mts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\capabilities.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\capabilities.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\codecs.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\codecs.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\index.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\index.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\inference.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\inference.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\MimeType.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\MimeType.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\onnx.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\onnx.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\resource.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\resource.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\schema.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\schema.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\url.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\url.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\utils.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\utils.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\api\v1.d.ts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\src\api\v1.d.ts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\tmp\dist\index.d.cts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\tmp\dist\index.d.cts.map
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\tmp\dist\index.d.mts
C:\tmp\mockup-studio\node_modules\@imgly\background-removal\dist\tmp\dist\index.d.mts.map
C:\tmp\mockup-studio\node_modules\@protobufjs\aspromise\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\aspromise\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\aspromise\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\aspromise\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\aspromise\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\aspromise\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\base64\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\base64\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\base64\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\base64\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\base64\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\base64\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\codegen\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\codegen\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\codegen\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\codegen\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\codegen\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\codegen\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\CHANGELOG.md
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\eventemitter\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\CHANGELOG.md
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\tests\data\file.txt
C:\tmp\mockup-studio\node_modules\@protobufjs\fetch\util\fs.js
C:\tmp\mockup-studio\node_modules\@protobufjs\float\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\float\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\float\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\float\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\float\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\float\bench\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\float\bench\suite.js
C:\tmp\mockup-studio\node_modules\@protobufjs\float\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\path\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\path\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\path\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\path\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\path\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\path\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\.npmignore
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\pool\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\index.d.ts
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\LICENSE
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\package.json
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\README.md
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\tests\index.js
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\tests\data\surrogate_pair_bug.txt
C:\tmp\mockup-studio\node_modules\@protobufjs\utf8\tests\data\utf8.txt
C:\tmp\mockup-studio\node_modules\@types\node\assert.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\async_hooks.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\buffer.buffer.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\buffer.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\child_process.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\cluster.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\console.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\constants.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\crypto.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\dgram.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\diagnostics_channel.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\dns.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\domain.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\events.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\fs.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\globals.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\globals.typedarray.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\http.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\http2.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\https.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\index.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\inspector.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\inspector.generated.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\LICENSE
C:\tmp\mockup-studio\node_modules\@types\node\module.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\net.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\os.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\package.json
C:\tmp\mockup-studio\node_modules\@types\node\path.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\perf_hooks.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\process.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\punycode.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\querystring.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\quic.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\readline.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\README.md
C:\tmp\mockup-studio\node_modules\@types\node\repl.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\sea.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\sqlite.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\stream.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\string_decoder.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\test.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\timers.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\tls.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\trace_events.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\tty.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\url.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\util.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\v8.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\vm.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\wasi.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\worker_threads.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\zlib.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\assert\strict.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\dns\promises.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\fs\promises.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\inspector\promises.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\path\posix.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\path\win32.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\readline\promises.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\stream\consumers.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\stream\iter.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\stream\promises.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\stream\web.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\test\reporters.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\timers\promises.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\ts5.6\buffer.buffer.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\ts5.6\globals.typedarray.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\ts5.6\index.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\ts5.6\compatibility\float16array.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\ts5.7\index.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\ts5.7\compatibility\float16array.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\util\types.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\abortcontroller.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\blob.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\console.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\crypto.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\domexception.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\encoding.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\events.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\fetch.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\importmeta.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\messaging.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\navigator.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\performance.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\storage.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\streams.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\timers.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\web-globals\url.d.ts
C:\tmp\mockup-studio\node_modules\@types\node\zlib\iter.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\LICENSE
C:\tmp\mockup-studio\node_modules\flatbuffers\package.json
C:\tmp\mockup-studio\node_modules\flatbuffers\README.md
C:\tmp\mockup-studio\node_modules\flatbuffers\js\builder.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\builder.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\byte-buffer.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\byte-buffer.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\constants.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\constants.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\encoding.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\encoding.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flatbuffers.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flatbuffers.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flatbuffers.min.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\types.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\types.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\utils.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\utils.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\bit-width-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\bit-width-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\bit-width.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\bit-width.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\builder.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\builder.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\flexbuffers-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\flexbuffers-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\reference-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\reference-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\reference.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\reference.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\stack-value.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\stack-value.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\value-type-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\value-type-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\value-type.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\js\flexbuffers\value-type.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\builder.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\builder.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\byte-buffer.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\byte-buffer.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\constants.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\constants.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\encoding.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\encoding.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flatbuffers.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flatbuffers.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\types.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\types.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\utils.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\utils.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\bit-width-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\bit-width-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\bit-width.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\bit-width.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\builder.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\builder.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\flexbuffers-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\flexbuffers-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\reference-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\reference-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\reference.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\reference.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\stack-value.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\stack-value.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\value-type-util.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\value-type-util.js
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\value-type.d.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\mjs\flexbuffers\value-type.js
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\builder.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\byte-buffer.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\constants.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\encoding.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flatbuffers.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\types.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\utils.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\bit-width-util.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\bit-width.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\builder.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\flexbuffers-util.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\reference-util.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\reference.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\stack-value.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\value-type-util.ts
C:\tmp\mockup-studio\node_modules\flatbuffers\ts\flexbuffers\value-type.ts
C:\tmp\mockup-studio\node_modules\guid-typescript\package.json
C:\tmp\mockup-studio\node_modules\guid-typescript\README.md
C:\tmp\mockup-studio\node_modules\guid-typescript\dist\guid.d.ts
C:\tmp\mockup-studio\node_modules\guid-typescript\dist\guid.js
C:\tmp\mockup-studio\node_modules\iota-array\.npmignore
C:\tmp\mockup-studio\node_modules\iota-array\iota.js
C:\tmp\mockup-studio\node_modules\iota-array\LICENSE
C:\tmp\mockup-studio\node_modules\iota-array\package.json
C:\tmp\mockup-studio\node_modules\iota-array\README.md
C:\tmp\mockup-studio\node_modules\is-buffer\index.js
C:\tmp\mockup-studio\node_modules\is-buffer\LICENSE
C:\tmp\mockup-studio\node_modules\is-buffer\package.json
C:\tmp\mockup-studio\node_modules\is-buffer\README.md
C:\tmp\mockup-studio\node_modules\is-buffer\test\basic.js
C:\tmp\mockup-studio\node_modules\lodash-es\add.js
C:\tmp\mockup-studio\node_modules\lodash-es\after.js
C:\tmp\mockup-studio\node_modules\lodash-es\array.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\array.js
C:\tmp\mockup-studio\node_modules\lodash-es\ary.js
C:\tmp\mockup-studio\node_modules\lodash-es\assign.js
C:\tmp\mockup-studio\node_modules\lodash-es\assignIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\assignInWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\assignWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\at.js
C:\tmp\mockup-studio\node_modules\lodash-es\attempt.js
C:\tmp\mockup-studio\node_modules\lodash-es\before.js
C:\tmp\mockup-studio\node_modules\lodash-es\bind.js
C:\tmp\mockup-studio\node_modules\lodash-es\bindAll.js
C:\tmp\mockup-studio\node_modules\lodash-es\bindKey.js
C:\tmp\mockup-studio\node_modules\lodash-es\camelCase.js
C:\tmp\mockup-studio\node_modules\lodash-es\capitalize.js
C:\tmp\mockup-studio\node_modules\lodash-es\castArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\ceil.js
C:\tmp\mockup-studio\node_modules\lodash-es\chain.js
C:\tmp\mockup-studio\node_modules\lodash-es\chunk.js
C:\tmp\mockup-studio\node_modules\lodash-es\clamp.js
C:\tmp\mockup-studio\node_modules\lodash-es\clone.js
C:\tmp\mockup-studio\node_modules\lodash-es\cloneDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\cloneDeepWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\cloneWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\collection.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\collection.js
C:\tmp\mockup-studio\node_modules\lodash-es\commit.js
C:\tmp\mockup-studio\node_modules\lodash-es\compact.js
C:\tmp\mockup-studio\node_modules\lodash-es\concat.js
C:\tmp\mockup-studio\node_modules\lodash-es\cond.js
C:\tmp\mockup-studio\node_modules\lodash-es\conforms.js
C:\tmp\mockup-studio\node_modules\lodash-es\conformsTo.js
C:\tmp\mockup-studio\node_modules\lodash-es\constant.js
C:\tmp\mockup-studio\node_modules\lodash-es\countBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\create.js
C:\tmp\mockup-studio\node_modules\lodash-es\curry.js
C:\tmp\mockup-studio\node_modules\lodash-es\curryRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\date.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\date.js
C:\tmp\mockup-studio\node_modules\lodash-es\debounce.js
C:\tmp\mockup-studio\node_modules\lodash-es\deburr.js
C:\tmp\mockup-studio\node_modules\lodash-es\defaults.js
C:\tmp\mockup-studio\node_modules\lodash-es\defaultsDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\defaultTo.js
C:\tmp\mockup-studio\node_modules\lodash-es\defer.js
C:\tmp\mockup-studio\node_modules\lodash-es\delay.js
C:\tmp\mockup-studio\node_modules\lodash-es\difference.js
C:\tmp\mockup-studio\node_modules\lodash-es\differenceBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\differenceWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\divide.js
C:\tmp\mockup-studio\node_modules\lodash-es\drop.js
C:\tmp\mockup-studio\node_modules\lodash-es\dropRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\dropRightWhile.js
C:\tmp\mockup-studio\node_modules\lodash-es\dropWhile.js
C:\tmp\mockup-studio\node_modules\lodash-es\each.js
C:\tmp\mockup-studio\node_modules\lodash-es\eachRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\endsWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\entries.js
C:\tmp\mockup-studio\node_modules\lodash-es\entriesIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\eq.js
C:\tmp\mockup-studio\node_modules\lodash-es\escape.js
C:\tmp\mockup-studio\node_modules\lodash-es\escapeRegExp.js
C:\tmp\mockup-studio\node_modules\lodash-es\every.js
C:\tmp\mockup-studio\node_modules\lodash-es\extend.js
C:\tmp\mockup-studio\node_modules\lodash-es\extendWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\fill.js
C:\tmp\mockup-studio\node_modules\lodash-es\filter.js
C:\tmp\mockup-studio\node_modules\lodash-es\find.js
C:\tmp\mockup-studio\node_modules\lodash-es\findIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\findKey.js
C:\tmp\mockup-studio\node_modules\lodash-es\findLast.js
C:\tmp\mockup-studio\node_modules\lodash-es\findLastIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\findLastKey.js
C:\tmp\mockup-studio\node_modules\lodash-es\first.js
C:\tmp\mockup-studio\node_modules\lodash-es\flatMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\flatMapDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\flatMapDepth.js
C:\tmp\mockup-studio\node_modules\lodash-es\flatten.js
C:\tmp\mockup-studio\node_modules\lodash-es\flattenDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\flattenDepth.js
C:\tmp\mockup-studio\node_modules\lodash-es\flip.js
C:\tmp\mockup-studio\node_modules\lodash-es\floor.js
C:\tmp\mockup-studio\node_modules\lodash-es\flow.js
C:\tmp\mockup-studio\node_modules\lodash-es\flowRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\forEach.js
C:\tmp\mockup-studio\node_modules\lodash-es\forEachRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\forIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\forInRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\forOwn.js
C:\tmp\mockup-studio\node_modules\lodash-es\forOwnRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\fromPairs.js
C:\tmp\mockup-studio\node_modules\lodash-es\function.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\function.js
C:\tmp\mockup-studio\node_modules\lodash-es\functions.js
C:\tmp\mockup-studio\node_modules\lodash-es\functionsIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\get.js
C:\tmp\mockup-studio\node_modules\lodash-es\groupBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\gt.js
C:\tmp\mockup-studio\node_modules\lodash-es\gte.js
C:\tmp\mockup-studio\node_modules\lodash-es\has.js
C:\tmp\mockup-studio\node_modules\lodash-es\hasIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\head.js
C:\tmp\mockup-studio\node_modules\lodash-es\identity.js
C:\tmp\mockup-studio\node_modules\lodash-es\includes.js
C:\tmp\mockup-studio\node_modules\lodash-es\indexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\initial.js
C:\tmp\mockup-studio\node_modules\lodash-es\inRange.js
C:\tmp\mockup-studio\node_modules\lodash-es\intersection.js
C:\tmp\mockup-studio\node_modules\lodash-es\intersectionBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\intersectionWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\invert.js
C:\tmp\mockup-studio\node_modules\lodash-es\invertBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\invoke.js
C:\tmp\mockup-studio\node_modules\lodash-es\invokeMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\isArguments.js
C:\tmp\mockup-studio\node_modules\lodash-es\isArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\isArrayBuffer.js
C:\tmp\mockup-studio\node_modules\lodash-es\isArrayLike.js
C:\tmp\mockup-studio\node_modules\lodash-es\isArrayLikeObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\isBoolean.js
C:\tmp\mockup-studio\node_modules\lodash-es\isBuffer.js
C:\tmp\mockup-studio\node_modules\lodash-es\isDate.js
C:\tmp\mockup-studio\node_modules\lodash-es\isElement.js
C:\tmp\mockup-studio\node_modules\lodash-es\isEmpty.js
C:\tmp\mockup-studio\node_modules\lodash-es\isEqual.js
C:\tmp\mockup-studio\node_modules\lodash-es\isEqualWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\isError.js
C:\tmp\mockup-studio\node_modules\lodash-es\isFinite.js
C:\tmp\mockup-studio\node_modules\lodash-es\isFunction.js
C:\tmp\mockup-studio\node_modules\lodash-es\isInteger.js
C:\tmp\mockup-studio\node_modules\lodash-es\isLength.js
C:\tmp\mockup-studio\node_modules\lodash-es\isMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\isMatch.js
C:\tmp\mockup-studio\node_modules\lodash-es\isMatchWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\isNaN.js
C:\tmp\mockup-studio\node_modules\lodash-es\isNative.js
C:\tmp\mockup-studio\node_modules\lodash-es\isNil.js
C:\tmp\mockup-studio\node_modules\lodash-es\isNull.js
C:\tmp\mockup-studio\node_modules\lodash-es\isNumber.js
C:\tmp\mockup-studio\node_modules\lodash-es\isObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\isObjectLike.js
C:\tmp\mockup-studio\node_modules\lodash-es\isPlainObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\isRegExp.js
C:\tmp\mockup-studio\node_modules\lodash-es\isSafeInteger.js
C:\tmp\mockup-studio\node_modules\lodash-es\isSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\isString.js
C:\tmp\mockup-studio\node_modules\lodash-es\isSymbol.js
C:\tmp\mockup-studio\node_modules\lodash-es\isTypedArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\isUndefined.js
C:\tmp\mockup-studio\node_modules\lodash-es\isWeakMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\isWeakSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\iteratee.js
C:\tmp\mockup-studio\node_modules\lodash-es\join.js
C:\tmp\mockup-studio\node_modules\lodash-es\kebabCase.js
C:\tmp\mockup-studio\node_modules\lodash-es\keyBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\keys.js
C:\tmp\mockup-studio\node_modules\lodash-es\keysIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\lang.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\lang.js
C:\tmp\mockup-studio\node_modules\lodash-es\last.js
C:\tmp\mockup-studio\node_modules\lodash-es\lastIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\LICENSE
C:\tmp\mockup-studio\node_modules\lodash-es\lodash.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\lodash.js
C:\tmp\mockup-studio\node_modules\lodash-es\lowerCase.js
C:\tmp\mockup-studio\node_modules\lodash-es\lowerFirst.js
C:\tmp\mockup-studio\node_modules\lodash-es\lt.js
C:\tmp\mockup-studio\node_modules\lodash-es\lte.js
C:\tmp\mockup-studio\node_modules\lodash-es\map.js
C:\tmp\mockup-studio\node_modules\lodash-es\mapKeys.js
C:\tmp\mockup-studio\node_modules\lodash-es\mapValues.js
C:\tmp\mockup-studio\node_modules\lodash-es\matches.js
C:\tmp\mockup-studio\node_modules\lodash-es\matchesProperty.js
C:\tmp\mockup-studio\node_modules\lodash-es\math.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\math.js
C:\tmp\mockup-studio\node_modules\lodash-es\max.js
C:\tmp\mockup-studio\node_modules\lodash-es\maxBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\mean.js
C:\tmp\mockup-studio\node_modules\lodash-es\meanBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\memoize.js
C:\tmp\mockup-studio\node_modules\lodash-es\merge.js
C:\tmp\mockup-studio\node_modules\lodash-es\mergeWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\method.js
C:\tmp\mockup-studio\node_modules\lodash-es\methodOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\min.js
C:\tmp\mockup-studio\node_modules\lodash-es\minBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\mixin.js
C:\tmp\mockup-studio\node_modules\lodash-es\multiply.js
C:\tmp\mockup-studio\node_modules\lodash-es\negate.js
C:\tmp\mockup-studio\node_modules\lodash-es\next.js
C:\tmp\mockup-studio\node_modules\lodash-es\noop.js
C:\tmp\mockup-studio\node_modules\lodash-es\now.js
C:\tmp\mockup-studio\node_modules\lodash-es\nth.js
C:\tmp\mockup-studio\node_modules\lodash-es\nthArg.js
C:\tmp\mockup-studio\node_modules\lodash-es\number.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\number.js
C:\tmp\mockup-studio\node_modules\lodash-es\object.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\object.js
C:\tmp\mockup-studio\node_modules\lodash-es\omit.js
C:\tmp\mockup-studio\node_modules\lodash-es\omitBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\once.js
C:\tmp\mockup-studio\node_modules\lodash-es\orderBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\over.js
C:\tmp\mockup-studio\node_modules\lodash-es\overArgs.js
C:\tmp\mockup-studio\node_modules\lodash-es\overEvery.js
C:\tmp\mockup-studio\node_modules\lodash-es\overSome.js
C:\tmp\mockup-studio\node_modules\lodash-es\package.json
C:\tmp\mockup-studio\node_modules\lodash-es\pad.js
C:\tmp\mockup-studio\node_modules\lodash-es\padEnd.js
C:\tmp\mockup-studio\node_modules\lodash-es\padStart.js
C:\tmp\mockup-studio\node_modules\lodash-es\parseInt.js
C:\tmp\mockup-studio\node_modules\lodash-es\partial.js
C:\tmp\mockup-studio\node_modules\lodash-es\partialRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\partition.js
C:\tmp\mockup-studio\node_modules\lodash-es\pick.js
C:\tmp\mockup-studio\node_modules\lodash-es\pickBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\plant.js
C:\tmp\mockup-studio\node_modules\lodash-es\property.js
C:\tmp\mockup-studio\node_modules\lodash-es\propertyOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\pull.js
C:\tmp\mockup-studio\node_modules\lodash-es\pullAll.js
C:\tmp\mockup-studio\node_modules\lodash-es\pullAllBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\pullAllWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\pullAt.js
C:\tmp\mockup-studio\node_modules\lodash-es\random.js
C:\tmp\mockup-studio\node_modules\lodash-es\range.js
C:\tmp\mockup-studio\node_modules\lodash-es\rangeRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\README.md
C:\tmp\mockup-studio\node_modules\lodash-es\rearg.js
C:\tmp\mockup-studio\node_modules\lodash-es\reduce.js
C:\tmp\mockup-studio\node_modules\lodash-es\reduceRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\reject.js
C:\tmp\mockup-studio\node_modules\lodash-es\remove.js
C:\tmp\mockup-studio\node_modules\lodash-es\repeat.js
C:\tmp\mockup-studio\node_modules\lodash-es\replace.js
C:\tmp\mockup-studio\node_modules\lodash-es\rest.js
C:\tmp\mockup-studio\node_modules\lodash-es\result.js
C:\tmp\mockup-studio\node_modules\lodash-es\reverse.js
C:\tmp\mockup-studio\node_modules\lodash-es\round.js
C:\tmp\mockup-studio\node_modules\lodash-es\sample.js
C:\tmp\mockup-studio\node_modules\lodash-es\sampleSize.js
C:\tmp\mockup-studio\node_modules\lodash-es\seq.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\seq.js
C:\tmp\mockup-studio\node_modules\lodash-es\set.js
C:\tmp\mockup-studio\node_modules\lodash-es\setWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\shuffle.js
C:\tmp\mockup-studio\node_modules\lodash-es\size.js
C:\tmp\mockup-studio\node_modules\lodash-es\slice.js
C:\tmp\mockup-studio\node_modules\lodash-es\snakeCase.js
C:\tmp\mockup-studio\node_modules\lodash-es\some.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedIndexBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedLastIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedLastIndexBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedLastIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedUniq.js
C:\tmp\mockup-studio\node_modules\lodash-es\sortedUniqBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\split.js
C:\tmp\mockup-studio\node_modules\lodash-es\spread.js
C:\tmp\mockup-studio\node_modules\lodash-es\startCase.js
C:\tmp\mockup-studio\node_modules\lodash-es\startsWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\string.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\string.js
C:\tmp\mockup-studio\node_modules\lodash-es\stubArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\stubFalse.js
C:\tmp\mockup-studio\node_modules\lodash-es\stubObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\stubString.js
C:\tmp\mockup-studio\node_modules\lodash-es\stubTrue.js
C:\tmp\mockup-studio\node_modules\lodash-es\subtract.js
C:\tmp\mockup-studio\node_modules\lodash-es\sum.js
C:\tmp\mockup-studio\node_modules\lodash-es\sumBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\tail.js
C:\tmp\mockup-studio\node_modules\lodash-es\take.js
C:\tmp\mockup-studio\node_modules\lodash-es\takeRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\takeRightWhile.js
C:\tmp\mockup-studio\node_modules\lodash-es\takeWhile.js
C:\tmp\mockup-studio\node_modules\lodash-es\tap.js
C:\tmp\mockup-studio\node_modules\lodash-es\template.js
C:\tmp\mockup-studio\node_modules\lodash-es\templateSettings.js
C:\tmp\mockup-studio\node_modules\lodash-es\throttle.js
C:\tmp\mockup-studio\node_modules\lodash-es\thru.js
C:\tmp\mockup-studio\node_modules\lodash-es\times.js
C:\tmp\mockup-studio\node_modules\lodash-es\toArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\toFinite.js
C:\tmp\mockup-studio\node_modules\lodash-es\toInteger.js
C:\tmp\mockup-studio\node_modules\lodash-es\toIterator.js
C:\tmp\mockup-studio\node_modules\lodash-es\toJSON.js
C:\tmp\mockup-studio\node_modules\lodash-es\toLength.js
C:\tmp\mockup-studio\node_modules\lodash-es\toLower.js
C:\tmp\mockup-studio\node_modules\lodash-es\toNumber.js
C:\tmp\mockup-studio\node_modules\lodash-es\toPairs.js
C:\tmp\mockup-studio\node_modules\lodash-es\toPairsIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\toPath.js
C:\tmp\mockup-studio\node_modules\lodash-es\toPlainObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\toSafeInteger.js
C:\tmp\mockup-studio\node_modules\lodash-es\toString.js
C:\tmp\mockup-studio\node_modules\lodash-es\toUpper.js
C:\tmp\mockup-studio\node_modules\lodash-es\transform.js
C:\tmp\mockup-studio\node_modules\lodash-es\trim.js
C:\tmp\mockup-studio\node_modules\lodash-es\trimEnd.js
C:\tmp\mockup-studio\node_modules\lodash-es\trimStart.js
C:\tmp\mockup-studio\node_modules\lodash-es\truncate.js
C:\tmp\mockup-studio\node_modules\lodash-es\unary.js
C:\tmp\mockup-studio\node_modules\lodash-es\unescape.js
C:\tmp\mockup-studio\node_modules\lodash-es\union.js
C:\tmp\mockup-studio\node_modules\lodash-es\unionBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\unionWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\uniq.js
C:\tmp\mockup-studio\node_modules\lodash-es\uniqBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\uniqueId.js
C:\tmp\mockup-studio\node_modules\lodash-es\uniqWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\unset.js
C:\tmp\mockup-studio\node_modules\lodash-es\unzip.js
C:\tmp\mockup-studio\node_modules\lodash-es\unzipWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\update.js
C:\tmp\mockup-studio\node_modules\lodash-es\updateWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\upperCase.js
C:\tmp\mockup-studio\node_modules\lodash-es\upperFirst.js
C:\tmp\mockup-studio\node_modules\lodash-es\util.default.js
C:\tmp\mockup-studio\node_modules\lodash-es\util.js
C:\tmp\mockup-studio\node_modules\lodash-es\value.js
C:\tmp\mockup-studio\node_modules\lodash-es\valueOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\values.js
C:\tmp\mockup-studio\node_modules\lodash-es\valuesIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\without.js
C:\tmp\mockup-studio\node_modules\lodash-es\words.js
C:\tmp\mockup-studio\node_modules\lodash-es\wrap.js
C:\tmp\mockup-studio\node_modules\lodash-es\wrapperAt.js
C:\tmp\mockup-studio\node_modules\lodash-es\wrapperChain.js
C:\tmp\mockup-studio\node_modules\lodash-es\wrapperLodash.js
C:\tmp\mockup-studio\node_modules\lodash-es\wrapperReverse.js
C:\tmp\mockup-studio\node_modules\lodash-es\wrapperValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\xor.js
C:\tmp\mockup-studio\node_modules\lodash-es\xorBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\xorWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\zip.js
C:\tmp\mockup-studio\node_modules\lodash-es\zipObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\zipObjectDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\zipWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\_addMapEntry.js
C:\tmp\mockup-studio\node_modules\lodash-es\_addSetEntry.js
C:\tmp\mockup-studio\node_modules\lodash-es\_apply.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayAggregator.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayEach.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayEachRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayEvery.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayFilter.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayIncludes.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayIncludesWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayLikeKeys.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayPush.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayReduce.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayReduceRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arraySample.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arraySampleSize.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arrayShuffle.js
C:\tmp\mockup-studio\node_modules\lodash-es\_arraySome.js
C:\tmp\mockup-studio\node_modules\lodash-es\_asciiSize.js
C:\tmp\mockup-studio\node_modules\lodash-es\_asciiToArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_asciiWords.js
C:\tmp\mockup-studio\node_modules\lodash-es\_assignMergeValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\_assignValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\_assocIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseAggregator.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseAssign.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseAssignIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseAssignValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseAt.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseClamp.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseClone.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseConforms.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseConformsTo.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseCreate.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseDelay.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseDifference.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseEach.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseEachRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseEvery.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseExtremum.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFill.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFilter.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFindIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFindKey.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFlatten.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFor.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseForOwn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseForOwnRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseForRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseFunctions.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseGet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseGetAllKeys.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseGetTag.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseGt.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseHasIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIndexOfWith.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseInRange.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIntersection.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseInverter.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseInvoke.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsArguments.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsArrayBuffer.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsDate.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsEqual.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsEqualDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsMatch.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsNaN.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsNative.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsRegExp.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIsTypedArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseIteratee.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseKeys.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseKeysIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseLodash.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseLt.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseMatches.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseMatchesProperty.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseMean.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseMerge.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseMergeDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseNth.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseOrderBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\_basePick.js
C:\tmp\mockup-studio\node_modules\lodash-es\_basePickBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseProperty.js
C:\tmp\mockup-studio\node_modules\lodash-es\_basePropertyDeep.js
C:\tmp\mockup-studio\node_modules\lodash-es\_basePropertyOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\_basePullAll.js
C:\tmp\mockup-studio\node_modules\lodash-es\_basePullAt.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseRandom.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseRange.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseReduce.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseRepeat.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseRest.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSample.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSampleSize.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSetData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSetToString.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseShuffle.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSlice.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSome.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSortBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSortedIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSortedIndexBy.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSortedUniq.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseSum.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseTimes.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseToNumber.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseToPairs.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseToString.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseTrim.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseUnary.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseUniq.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseUnset.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseUpdate.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseValues.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseWhile.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseWrapperValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseXor.js
C:\tmp\mockup-studio\node_modules\lodash-es\_baseZipObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cacheHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_castArrayLikeObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\_castFunction.js
C:\tmp\mockup-studio\node_modules\lodash-es\_castPath.js
C:\tmp\mockup-studio\node_modules\lodash-es\_castRest.js
C:\tmp\mockup-studio\node_modules\lodash-es\_castSlice.js
C:\tmp\mockup-studio\node_modules\lodash-es\_charsEndIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\_charsStartIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneArrayBuffer.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneBuffer.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneDataView.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneRegExp.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneSymbol.js
C:\tmp\mockup-studio\node_modules\lodash-es\_cloneTypedArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_compareAscending.js
C:\tmp\mockup-studio\node_modules\lodash-es\_compareMultiple.js
C:\tmp\mockup-studio\node_modules\lodash-es\_composeArgs.js
C:\tmp\mockup-studio\node_modules\lodash-es\_composeArgsRight.js
C:\tmp\mockup-studio\node_modules\lodash-es\_copyArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_copyObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\_copySymbols.js
C:\tmp\mockup-studio\node_modules\lodash-es\_copySymbolsIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_coreJsData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_countHolders.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createAggregator.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createAssigner.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createBaseEach.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createBaseFor.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createBind.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createCaseFirst.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createCompounder.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createCtor.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createCurry.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createFind.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createFlow.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createHybrid.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createInverter.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createMathOperation.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createOver.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createPadding.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createPartial.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createRange.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createRecurry.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createRelationalOperation.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createRound.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createToPairs.js
C:\tmp\mockup-studio\node_modules\lodash-es\_createWrap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_customDefaultsAssignIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_customDefaultsMerge.js
C:\tmp\mockup-studio\node_modules\lodash-es\_customOmitClone.js
C:\tmp\mockup-studio\node_modules\lodash-es\_DataView.js
C:\tmp\mockup-studio\node_modules\lodash-es\_deburrLetter.js
C:\tmp\mockup-studio\node_modules\lodash-es\_defineProperty.js
C:\tmp\mockup-studio\node_modules\lodash-es\_equalArrays.js
C:\tmp\mockup-studio\node_modules\lodash-es\_equalByTag.js
C:\tmp\mockup-studio\node_modules\lodash-es\_equalObjects.js
C:\tmp\mockup-studio\node_modules\lodash-es\_escapeHtmlChar.js
C:\tmp\mockup-studio\node_modules\lodash-es\_escapeStringChar.js
C:\tmp\mockup-studio\node_modules\lodash-es\_flatRest.js
C:\tmp\mockup-studio\node_modules\lodash-es\_freeGlobal.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getAllKeys.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getAllKeysIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getFuncName.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getHolder.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getMapData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getMatchData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getNative.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getPrototype.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getRawTag.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getSymbols.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getSymbolsIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getTag.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getView.js
C:\tmp\mockup-studio\node_modules\lodash-es\_getWrapDetails.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Hash.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hashClear.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hashDelete.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hashGet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hashHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hashSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hasPath.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hasUnicode.js
C:\tmp\mockup-studio\node_modules\lodash-es\_hasUnicodeWord.js
C:\tmp\mockup-studio\node_modules\lodash-es\_initCloneArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_initCloneByTag.js
C:\tmp\mockup-studio\node_modules\lodash-es\_initCloneObject.js
C:\tmp\mockup-studio\node_modules\lodash-es\_insertWrapDetails.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isFlattenable.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isIterateeCall.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isKey.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isKeyable.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isLaziable.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isMaskable.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isMasked.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isPrototype.js
C:\tmp\mockup-studio\node_modules\lodash-es\_isStrictComparable.js
C:\tmp\mockup-studio\node_modules\lodash-es\_iteratorToArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_lazyClone.js
C:\tmp\mockup-studio\node_modules\lodash-es\_lazyReverse.js
C:\tmp\mockup-studio\node_modules\lodash-es\_lazyValue.js
C:\tmp\mockup-studio\node_modules\lodash-es\_LazyWrapper.js
C:\tmp\mockup-studio\node_modules\lodash-es\_ListCache.js
C:\tmp\mockup-studio\node_modules\lodash-es\_listCacheClear.js
C:\tmp\mockup-studio\node_modules\lodash-es\_listCacheDelete.js
C:\tmp\mockup-studio\node_modules\lodash-es\_listCacheGet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_listCacheHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_listCacheSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_LodashWrapper.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Map.js
C:\tmp\mockup-studio\node_modules\lodash-es\_MapCache.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mapCacheClear.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mapCacheDelete.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mapCacheGet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mapCacheHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mapCacheSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mapToArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_matchesStrictComparable.js
C:\tmp\mockup-studio\node_modules\lodash-es\_memoizeCapped.js
C:\tmp\mockup-studio\node_modules\lodash-es\_mergeData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_metaMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_nativeCreate.js
C:\tmp\mockup-studio\node_modules\lodash-es\_nativeKeys.js
C:\tmp\mockup-studio\node_modules\lodash-es\_nativeKeysIn.js
C:\tmp\mockup-studio\node_modules\lodash-es\_nodeUtil.js
C:\tmp\mockup-studio\node_modules\lodash-es\_objectToString.js
C:\tmp\mockup-studio\node_modules\lodash-es\_overArg.js
C:\tmp\mockup-studio\node_modules\lodash-es\_overRest.js
C:\tmp\mockup-studio\node_modules\lodash-es\_parent.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Promise.js
C:\tmp\mockup-studio\node_modules\lodash-es\_realNames.js
C:\tmp\mockup-studio\node_modules\lodash-es\_reEscape.js
C:\tmp\mockup-studio\node_modules\lodash-es\_reEvaluate.js
C:\tmp\mockup-studio\node_modules\lodash-es\_reInterpolate.js
C:\tmp\mockup-studio\node_modules\lodash-es\_reorder.js
C:\tmp\mockup-studio\node_modules\lodash-es\_replaceHolders.js
C:\tmp\mockup-studio\node_modules\lodash-es\_root.js
C:\tmp\mockup-studio\node_modules\lodash-es\_safeGet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Set.js
C:\tmp\mockup-studio\node_modules\lodash-es\_SetCache.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setCacheAdd.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setCacheHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setData.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setToArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setToPairs.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setToString.js
C:\tmp\mockup-studio\node_modules\lodash-es\_setWrapToString.js
C:\tmp\mockup-studio\node_modules\lodash-es\_shortOut.js
C:\tmp\mockup-studio\node_modules\lodash-es\_shuffleSelf.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Stack.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stackClear.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stackDelete.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stackGet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stackHas.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stackSet.js
C:\tmp\mockup-studio\node_modules\lodash-es\_strictIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\_strictLastIndexOf.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stringSize.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stringToArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_stringToPath.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Symbol.js
C:\tmp\mockup-studio\node_modules\lodash-es\_toKey.js
C:\tmp\mockup-studio\node_modules\lodash-es\_toSource.js
C:\tmp\mockup-studio\node_modules\lodash-es\_trimmedEndIndex.js
C:\tmp\mockup-studio\node_modules\lodash-es\_Uint8Array.js
C:\tmp\mockup-studio\node_modules\lodash-es\_unescapeHtmlChar.js
C:\tmp\mockup-studio\node_modules\lodash-es\_unicodeSize.js
C:\tmp\mockup-studio\node_modules\lodash-es\_unicodeToArray.js
C:\tmp\mockup-studio\node_modules\lodash-es\_unicodeWords.js
C:\tmp\mockup-studio\node_modules\lodash-es\_updateWrapDetails.js
C:\tmp\mockup-studio\node_modules\lodash-es\_WeakMap.js
C:\tmp\mockup-studio\node_modules\lodash-es\_wrapperClone.js
C:\tmp\mockup-studio\node_modules\long\index.d.ts
C:\tmp\mockup-studio\node_modules\long\index.js
C:\tmp\mockup-studio\node_modules\long\LICENSE
C:\tmp\mockup-studio\node_modules\long\package.json
C:\tmp\mockup-studio\node_modules\long\README.md
C:\tmp\mockup-studio\node_modules\long\types.d.ts
C:\tmp\mockup-studio\node_modules\long\umd\index.d.ts
C:\tmp\mockup-studio\node_modules\long\umd\index.js
C:\tmp\mockup-studio\node_modules\long\umd\package.json
C:\tmp\mockup-studio\node_modules\long\umd\types.d.ts
C:\tmp\mockup-studio\node_modules\ndarray\.travis.yml
C:\tmp\mockup-studio\node_modules\ndarray\LICENSE
C:\tmp\mockup-studio\node_modules\ndarray\ndarray.js
C:\tmp\mockup-studio\node_modules\ndarray\package.json
C:\tmp\mockup-studio\node_modules\ndarray\README.md
C:\tmp\mockup-studio\node_modules\onnxruntime-common\package.json
C:\tmp\mockup-studio\node_modules\onnxruntime-common\README.md
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\backend.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\env.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\index.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\index.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\index.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\index.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\inference-session.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-model.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-model.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-model.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-model.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-value.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-value.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-value.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\onnx-value.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\package.json
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-conversion.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-factory.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl-type-mapping.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl-type-mapping.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl-type-mapping.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl-type-mapping.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor-utils.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\tensor.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\trace.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\trace.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\trace.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\trace.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\type-helper.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\type-helper.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\type-helper.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\type-helper.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\version.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\version.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\version.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\cjs\version.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\backend.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\env.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\index.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\index.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\index.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\index.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\inference-session.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-model.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-model.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-model.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-model.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-value.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-value.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-value.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\onnx-value.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\package.json
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-conversion.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-factory.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl-type-mapping.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl-type-mapping.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl-type-mapping.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl-type-mapping.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils-impl.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils-impl.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils-impl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils-impl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor-utils.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\tensor.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\trace.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\trace.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\trace.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\trace.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\type-helper.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\type-helper.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\type-helper.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\type-helper.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\version.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\version.d.ts.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\version.js
C:\tmp\mockup-studio\node_modules\onnxruntime-common\dist\esm\version.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\backend-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\backend.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\env-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\env.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\index.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\inference-session-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\inference-session.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\onnx-model.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\onnx-value.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-conversion-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-conversion.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-factory-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-factory.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-impl-type-mapping.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-utils-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor-utils.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\tensor.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\trace.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\type-helper.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-common\lib\version.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\package.json
C:\tmp\mockup-studio\node_modules\onnxruntime-web\README.md
C:\tmp\mockup-studio\node_modules\onnxruntime-web\types.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.asyncify.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.asyncify.wasm
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.jsep.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.jsep.wasm
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.jspi.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.jspi.wasm
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort-wasm-simd-threaded.wasm
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.bundle.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.bundle.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.all.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.bundle.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.bundle.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.bundle.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.bundle.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.jspi.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.node.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.node.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.node.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.node.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.bundle.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.bundle.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.wasm.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgl.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgl.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgl.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgl.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgl.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.bundle.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.bundle.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.min.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.min.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.min.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.min.mjs.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\dist\ort.webgpu.mjs
C:\tmp\mockup-studio\node_modules\onnxruntime-web\docs\webgl-operators.md
C:\tmp\mockup-studio\node_modules\onnxruntime-web\docs\webgpu-operators.md
C:\tmp\mockup-studio\node_modules\onnxruntime-web\docs\webnn-operators.md
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\backend-onnxjs.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\backend-wasm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\build-def.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\index.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\version.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\attribute-with-cache-key.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\attribute-with-cache-key.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\attribute-with-cache-key.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\attribute.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\attribute.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\attribute.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backend.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backend.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backend.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\execution-plan.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\execution-plan.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\execution-plan.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\graph.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\graph.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\graph.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\instrument.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\instrument.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\instrument.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\model.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\model.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\model.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\operators.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\operators.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\operators.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\opset.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\opset.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\opset.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\session-handler-inference.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\session.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\session.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\session.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\tensor.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\tensor.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\tensor.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\util.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\util.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\util.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\backend-webgl.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\backend-webgl.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\backend-webgl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-array-lib.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-coordinate-lib.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-coordinate-lib.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-coordinate-lib.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-definitions.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-definitions.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-definitions.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-encoding-lib.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-encoding-lib.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-encoding-lib.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-fragcolor-lib.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-fragcolor-lib.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-fragcolor-lib.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-function-inliner.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-function-inliner.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-function-inliner.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-preprocessor.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-preprocessor.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-preprocessor.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-registered-libs.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-registered-libs.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-registered-libs.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-shape-utils-lib.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-shape-utils-lib.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-shape-utils-lib.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-source.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-source.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-source.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-vec-lib.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-vec-lib.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\glsl-vec-lib.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\inference-handler.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\inference-handler.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\inference-handler.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\op-resolve-rules.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\op-resolve-rules.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\op-resolve-rules.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\program-manager.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\program-manager.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\program-manager.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\session-handler.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\session-handler.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\session-handler.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-data-encoder.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-data-encoder.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-data-encoder.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-layout-strategy.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-layout-strategy.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-layout-strategy.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-layout.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-layout.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-layout.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-manager.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-manager.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\texture-manager.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\types.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\types.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\types.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\utils.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\utils.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\utils.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\webgl-context-factory.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\webgl-context-factory.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\webgl-context-factory.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\webgl-context.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\webgl-context.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\webgl-context.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\batch-normalization.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\batch-normalization.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\batch-normalization.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\binary-op.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\binary-op.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\binary-op.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\cast.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\cast.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\cast.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\concat-packed.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\concat-packed.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\concat-packed.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\concat.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\concat.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\concat.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-grouped.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-grouped.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-grouped.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-pack.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-pack.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-pack.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-transpose.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-transpose.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv-transpose.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\conv.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\depth-to-space.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\depth-to-space.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\depth-to-space.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\dot-product.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\dot-product.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\dot-product.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\flatten.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\flatten.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\flatten.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\fuse-utils.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\fuse-utils.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\fuse-utils.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\gather.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\gather.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\gather.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\gemm.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\gemm.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\gemm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\im2col-pack.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\im2col-pack.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\im2col-pack.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\im2col.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\im2col.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\im2col.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\image-scaler.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\image-scaler.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\image-scaler.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\instance-normalization.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\instance-normalization.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\instance-normalization.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\lrn.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\lrn.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\lrn.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\matmul-pack.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\matmul-pack.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\matmul-pack.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\matmul.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\matmul.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\matmul.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pack.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pack.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pack.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\packing-utils.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\packing-utils.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\packing-utils.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pad.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pad.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pad.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pool.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pool.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\pool.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reduce.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reduce.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reduce.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reshape-packed.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reshape-packed.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reshape-packed.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reshape.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reshape.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\reshape.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\resize-packed.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\resize-packed.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\resize-packed.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\shape.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\shape.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\shape.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\slice.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\slice.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\slice.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\softmax.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\softmax.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\softmax.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\split.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\split.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\split.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\squeeze.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\squeeze.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\squeeze.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\sum.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\sum.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\sum.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\tile.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\tile.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\tile.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\transpose.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\transpose.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\transpose.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\uint8-encode.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\uint8-encode.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\uint8-encode.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unary-op.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unary-op.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unary-op.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unpack.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unpack.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unpack.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unsqueeze.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unsqueeze.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\unsqueeze.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\upsample.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\upsample.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\backends\webgl\ops\upsample.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\ort-generated.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\ort-generated.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\ort-generated.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\README.md
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\arg-type-and-index.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\arg-type-and-index.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\arg-type-and-index.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\arg-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\arg-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\arg-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\attribute-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\attribute-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\attribute-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\attribute.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\attribute.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\attribute.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-kernel-create-infos.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-kernel-create-infos.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-kernel-create-infos.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-node-index-and-kernel-def-hash.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-node-index-and-kernel-def-hash.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-node-index-and-kernel-def-hash.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-session-state.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-session-state.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-session-state.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-sub-graph-session-state.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-sub-graph-session-state.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\deprecated-sub-graph-session-state.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension-value-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension-value-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension-value-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension-value.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension-value.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension-value.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\dimension.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\edge-end.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\edge-end.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\edge-end.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\graph.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\graph.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\graph.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\inference-session.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\inference-session.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\inference-session.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\kernel-type-str-args-entry.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\kernel-type-str-args-entry.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\kernel-type-str-args-entry.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\kernel-type-str-resolver.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\kernel-type-str-resolver.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\kernel-type-str-resolver.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\map-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\map-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\map-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\model.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\model.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\model.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node-edge.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node-edge.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node-edge.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\node.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\nodes-to-optimize-indices.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\nodes-to-optimize-indices.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\nodes-to-optimize-indices.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\op-id-kernel-type-str-args-entry.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\op-id-kernel-type-str-args-entry.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\op-id-kernel-type-str-args-entry.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\operator-set-id.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\operator-set-id.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\operator-set-id.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimization-record-container-entry.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimization-record-container-entry.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimization-record-container-entry.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimization-record.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimization-record.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimization-record.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimizations.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimizations.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\runtime-optimizations.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\sequence-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\sequence-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\sequence-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\shape.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\shape.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\shape.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\sparse-tensor.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\sparse-tensor.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\sparse-tensor.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\string-string-entry.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\string-string-entry.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\string-string-entry.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor-data-type.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor-data-type.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor-data-type.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor-type-and-shape.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor-type-and-shape.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor-type-and-shape.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\tensor.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\type-info-value.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\type-info-value.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\type-info-value.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\type-info.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\type-info.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\type-info.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\value-info.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\value-info.js.map
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\flatbuffers\onnxruntime\fbs\value-info.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\protobuf\onnx.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\protobuf\onnx.js
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\onnxjs\ort-schema\protobuf\README.md
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\proxy-messages.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\proxy-wrapper.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\run-options.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\session-handler-inference.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\session-options.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-common.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-core-impl.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-factory.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-types.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-utils-env.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-utils-import.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-utils-load-file.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\wasm-utils.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\backend-webgpu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\backend-webnn.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\init.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\log.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\tensor-view.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\util.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\attribute-with-cache-key.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\gpu-data-manager.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\op-resolve-rules.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\program-manager.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\types.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\argminmax.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\attention.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\batch-norm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\bias-add.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\bias-split-gelu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\binary-op.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\common.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\concat.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\conv-grouped.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\conv-transpose.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\conv.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\cumsum.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\depth-to-space.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\einsum.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\expand.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\fast-gelu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\fuse-utils.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\gather-block-quantized.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\gather-elements.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\gather-nd.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\gather.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\gemm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\grid-sample.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\group-query-attention.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\instance-norm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\layer-norm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\matmul-shaders.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\matmul.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\matmulnbits.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\multihead-attention.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\pad.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\pool.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\quantize-linear.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\range.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\reduce-shared.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\reduce.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\resize.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\rotary-embedding.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\scatter-nd.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\skip-layer-norm.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\slice.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\softmax.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\split.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\tile.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\transpose.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\unary-op.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\where.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\activation_util.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\conv2d_mm_webgpu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\conv3d_naive_webgpu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\conv_backprop_mm_webgpu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\conv_backprop_webgpu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\conv_util.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webgpu\ops\3rd-party\matmul_packed_webgpu.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webnn\tensor-manager.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\jsep\webnn\webnn.d.ts
C:\tmp\mockup-studio\node_modules\onnxruntime-web\lib\wasm\proxy-worker\main.ts
C:\tmp\mockup-studio\node_modules\platform\LICENSE
C:\tmp\mockup-studio\node_modules\platform\package.json
C:\tmp\mockup-studio\node_modules\platform\platform.js
C:\tmp\mockup-studio\node_modules\platform\README.md
C:\tmp\mockup-studio\node_modules\protobufjs\index.d.ts
C:\tmp\mockup-studio\node_modules\protobufjs\index.js
C:\tmp\mockup-studio\node_modules\protobufjs\LICENSE
C:\tmp\mockup-studio\node_modules\protobufjs\light.d.ts
C:\tmp\mockup-studio\node_modules\protobufjs\light.js
C:\tmp\mockup-studio\node_modules\protobufjs\minimal.d.ts
C:\tmp\mockup-studio\node_modules\protobufjs\minimal.js
C:\tmp\mockup-studio\node_modules\protobufjs\package.json
C:\tmp\mockup-studio\node_modules\protobufjs\README.md
C:\tmp\mockup-studio\node_modules\protobufjs\tsconfig.json
C:\tmp\mockup-studio\node_modules\protobufjs\dist\protobuf.js
C:\tmp\mockup-studio\node_modules\protobufjs\dist\protobuf.js.map
C:\tmp\mockup-studio\node_modules\protobufjs\dist\protobuf.min.js
C:\tmp\mockup-studio\node_modules\protobufjs\dist\protobuf.min.js.map
C:\tmp\mockup-studio\node_modules\protobufjs\dist\light\protobuf.js
C:\tmp\mockup-studio\node_modules\protobufjs\dist\light\protobuf.js.map
C:\tmp\mockup-studio\node_modules\protobufjs\dist\light\protobuf.min.js
C:\tmp\mockup-studio\node_modules\protobufjs\dist\light\protobuf.min.js.map
C:\tmp\mockup-studio\node_modules\protobufjs\dist\minimal\protobuf.js
C:\tmp\mockup-studio\node_modules\protobufjs\dist\minimal\protobuf.js.map
C:\tmp\mockup-studio\node_modules\protobufjs\dist\minimal\protobuf.min.js
C:\tmp\mockup-studio\node_modules\protobufjs\dist\minimal\protobuf.min.js.map
C:\tmp\mockup-studio\node_modules\protobufjs\ext\debug\index.js
C:\tmp\mockup-studio\node_modules\protobufjs\ext\debug\README.md
C:\tmp\mockup-studio\node_modules\protobufjs\ext\descriptor\index.d.ts
C:\tmp\mockup-studio\node_modules\protobufjs\ext\descriptor\index.js
C:\tmp\mockup-studio\node_modules\protobufjs\ext\descriptor\README.md
C:\tmp\mockup-studio\node_modules\protobufjs\ext\descriptor\test.js
C:\tmp\mockup-studio\node_modules\protobufjs\google\LICENSE
C:\tmp\mockup-studio\node_modules\protobufjs\google\README.md
C:\tmp\mockup-studio\node_modules\protobufjs\google\api\annotations.json
C:\tmp\mockup-studio\node_modules\protobufjs\google\api\annotations.proto
C:\tmp\mockup-studio\node_modules\protobufjs\google\api\http.json
C:\tmp\mockup-studio\node_modules\protobufjs\google\api\http.proto
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\api.json
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\api.proto
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\descriptor.json
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\descriptor.proto
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\source_context.json
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\source_context.proto
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\type.json
C:\tmp\mockup-studio\node_modules\protobufjs\google\protobuf\type.proto
C:\tmp\mockup-studio\node_modules\protobufjs\scripts\postinstall.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\common.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\converter.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\decoder.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\encoder.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\enum.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\field.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\index-light.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\index-minimal.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\index.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\mapfield.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\message.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\method.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\namespace.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\object.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\oneof.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\parse.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\reader.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\reader_buffer.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\root.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\roots.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\rpc.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\service.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\tokenize.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\type.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\types.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\typescript.jsdoc
C:\tmp\mockup-studio\node_modules\protobufjs\src\util.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\verifier.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\wrappers.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\writer.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\writer_buffer.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\rpc\service.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\util\fs.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\util\longbits.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\util\minimal.js
C:\tmp\mockup-studio\node_modules\protobufjs\src\util\patterns.js
C:\tmp\mockup-studio\node_modules\undici-types\agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\api.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\balanced-pool.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\cache-interceptor.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\cache.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\client-stats.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\client.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\connector.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\content-type.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\cookies.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\diagnostics-channel.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\dispatcher.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\dispatcher1-wrapper.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\env-http-proxy-agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\errors.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\eventsource.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\fetch.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\formdata.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\global-dispatcher.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\global-origin.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\h2c-client.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\handlers.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\header.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\index.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\interceptors.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\LICENSE
C:\tmp\mockup-studio\node_modules\undici-types\mock-agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\mock-call-history.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\mock-client.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\mock-errors.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\mock-interceptor.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\mock-pool.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\package.json
C:\tmp\mockup-studio\node_modules\undici-types\patch.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\pool-stats.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\pool.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\proxy-agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\readable.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\README.md
C:\tmp\mockup-studio\node_modules\undici-types\retry-agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\retry-handler.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\round-robin-pool.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\snapshot-agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\socks5-proxy-agent.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\util.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\utility.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\webidl.d.ts
C:\tmp\mockup-studio\node_modules\undici-types\websocket.d.ts
C:\tmp\mockup-studio\node_modules\zod\index.cjs
C:\tmp\mockup-studio\node_modules\zod\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\index.js
C:\tmp\mockup-studio\node_modules\zod\LICENSE
C:\tmp\mockup-studio\node_modules\zod\package.json
C:\tmp\mockup-studio\node_modules\zod\README.md
C:\tmp\mockup-studio\node_modules\zod\src\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\errors.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\external.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\standard-schema.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\types.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\ZodError.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\datetime.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\discriminatedUnion.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\ipv4.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\object.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\primitives.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\realworld.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\string.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\benchmarks\union.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\helpers\enumUtil.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\helpers\errorUtil.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\helpers\parseUtil.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\helpers\partialUtil.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\helpers\typeAliases.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\helpers\util.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\locales\en.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\all-errors.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\anyunknown.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\array.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\async-parsing.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\async-refinements.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\base.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\bigint.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\branded.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\catch.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\coerce.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\complex.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\custom.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\date.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\deepmasking.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\default.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\description.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\discriminated-unions.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\enum.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\error.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\firstparty.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\firstpartyschematypes.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\function.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\generics.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\instanceof.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\intersection.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\language-server.source.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\language-server.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\literal.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\map.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\masking.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\mocker.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\Mocker.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\nan.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\nativeEnum.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\nullable.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\number.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\object-augmentation.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\object-in-es5-env.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\object.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\optional.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\parser.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\parseUtil.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\partials.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\pickomit.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\pipeline.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\preprocess.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\primitive.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\promise.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\readonly.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\record.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\recursive.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\refine.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\safeparse.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\set.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\standard-schema.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\string.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\transformer.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\tuple.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\unions.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\validations.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v3\tests\void.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\checks.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\coerce.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\compat.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\errors.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\external.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\iso.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\parse.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\schemas.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\anyunknown.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\array.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\assignability.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\async-parsing.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\async-refinements.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\base.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\bigint.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\brand.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\catch.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\coalesce.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\coerce.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\continuability.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\custom.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\date.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\datetime.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\default.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\description.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\discriminated-unions.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\enum.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\error-utils.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\error.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\file.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\firstparty.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\function.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\generics.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\index.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\instanceof.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\intersection.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\json.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\lazy.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\literal.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\map.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\nan.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\nested-refine.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\nonoptional.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\nullable.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\number.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\object.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\optional.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\partial.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\pickomit.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\pipe.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\prefault.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\preprocess.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\primitive.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\promise.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\prototypes.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\readonly.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\record.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\recursive-types.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\refine.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\registries.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\set.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\standard-schema.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\string-formats.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\string.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\stringbool.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\template-literal.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\to-json-schema.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\transform.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\tuple.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\union.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\validations.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\classic\tests\void.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\api.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\checks.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\config.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\core.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\doc.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\errors.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\function.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\json-schema.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\parse.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\regexes.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\registries.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\schemas.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\standard-schema.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\to-json-schema.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\util.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\versions.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\zsf.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\tests\index.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\tests\locales\be.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\tests\locales\en.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\tests\locales\ru.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\core\tests\locales\tr.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ar.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\az.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\be.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ca.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\cs.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\de.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\en.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\eo.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\es.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\fa.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\fi.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\fr-CA.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\fr.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\he.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\hu.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\id.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\it.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ja.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\kh.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ko.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\mk.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ms.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\nl.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\no.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ota.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\pl.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ps.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\pt.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ru.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\sl.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\sv.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ta.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\th.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\tr.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ua.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\ur.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\vi.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\zh-CN.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\locales\zh-TW.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\checks.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\coerce.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\external.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\index.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\iso.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\parse.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\schemas.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\assignability.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\brand.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\checks.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\computed.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\error.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\functions.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\index.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\number.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\object.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\prototypes.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\recursive-types.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4\mini\tests\string.test.ts
C:\tmp\mockup-studio\node_modules\zod\src\v4-mini\index.ts
C:\tmp\mockup-studio\node_modules\zod\v3\errors.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\errors.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\errors.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\errors.js
C:\tmp\mockup-studio\node_modules\zod\v3\external.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\external.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\external.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\external.js
C:\tmp\mockup-studio\node_modules\zod\v3\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\index.js
C:\tmp\mockup-studio\node_modules\zod\v3\standard-schema.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\standard-schema.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\standard-schema.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\standard-schema.js
C:\tmp\mockup-studio\node_modules\zod\v3\types.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\types.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\types.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\types.js
C:\tmp\mockup-studio\node_modules\zod\v3\ZodError.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\ZodError.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\ZodError.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\ZodError.js
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\enumUtil.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\enumUtil.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\enumUtil.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\enumUtil.js
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\errorUtil.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\errorUtil.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\errorUtil.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\errorUtil.js
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\parseUtil.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\parseUtil.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\parseUtil.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\parseUtil.js
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\partialUtil.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\partialUtil.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\partialUtil.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\partialUtil.js
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\typeAliases.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\typeAliases.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\typeAliases.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\typeAliases.js
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\util.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\util.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\util.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\helpers\util.js
C:\tmp\mockup-studio\node_modules\zod\v3\locales\en.cjs
C:\tmp\mockup-studio\node_modules\zod\v3\locales\en.d.cts
C:\tmp\mockup-studio\node_modules\zod\v3\locales\en.d.ts
C:\tmp\mockup-studio\node_modules\zod\v3\locales\en.js
C:\tmp\mockup-studio\node_modules\zod\v4\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\index.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\checks.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\checks.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\checks.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\checks.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\coerce.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\coerce.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\coerce.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\coerce.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\compat.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\compat.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\compat.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\compat.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\errors.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\errors.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\errors.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\errors.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\external.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\external.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\external.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\external.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\index.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\iso.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\iso.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\iso.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\iso.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\parse.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\parse.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\parse.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\parse.js
C:\tmp\mockup-studio\node_modules\zod\v4\classic\schemas.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\classic\schemas.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\schemas.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\classic\schemas.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\api.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\api.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\api.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\api.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\checks.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\checks.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\checks.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\checks.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\core.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\core.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\core.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\core.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\doc.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\doc.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\doc.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\doc.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\errors.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\errors.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\errors.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\errors.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\function.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\function.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\function.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\function.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\index.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\json-schema.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\json-schema.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\json-schema.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\json-schema.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\parse.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\parse.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\parse.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\parse.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\regexes.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\regexes.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\regexes.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\regexes.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\registries.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\registries.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\registries.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\registries.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\schemas.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\schemas.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\schemas.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\schemas.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\standard-schema.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\standard-schema.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\standard-schema.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\standard-schema.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\to-json-schema.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\to-json-schema.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\to-json-schema.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\to-json-schema.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\util.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\util.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\util.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\util.js
C:\tmp\mockup-studio\node_modules\zod\v4\core\versions.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\core\versions.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\core\versions.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\core\versions.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ar.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ar.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ar.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ar.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\az.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\az.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\az.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\az.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\be.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\be.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\be.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\be.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ca.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ca.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ca.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ca.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\cs.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\cs.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\cs.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\cs.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\de.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\de.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\de.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\de.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\en.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\en.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\en.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\en.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\eo.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\eo.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\eo.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\eo.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\es.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\es.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\es.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\es.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fa.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fa.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fa.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fa.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fi.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fi.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fi.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fi.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr-CA.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr-CA.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr-CA.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr-CA.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\fr.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\he.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\he.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\he.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\he.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\hu.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\hu.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\hu.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\hu.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\id.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\id.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\id.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\id.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\index.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\it.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\it.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\it.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\it.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ja.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ja.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ja.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ja.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\kh.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\kh.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\kh.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\kh.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ko.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ko.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ko.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ko.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\mk.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\mk.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\mk.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\mk.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ms.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ms.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ms.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ms.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\nl.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\nl.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\nl.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\nl.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\no.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\no.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\no.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\no.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ota.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ota.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ota.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ota.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pl.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pl.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pl.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pl.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ps.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ps.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ps.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ps.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pt.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pt.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pt.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\pt.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ru.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ru.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ru.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ru.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sl.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sl.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sl.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sl.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sv.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sv.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sv.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\sv.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ta.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ta.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ta.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ta.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\th.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\th.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\th.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\th.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\tr.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\tr.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\tr.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\tr.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ua.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ua.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ua.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ua.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ur.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ur.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ur.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\ur.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\vi.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\vi.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\vi.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\vi.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-CN.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-CN.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-CN.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-CN.js
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-TW.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-TW.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-TW.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\locales\zh-TW.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\checks.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\checks.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\checks.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\checks.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\coerce.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\coerce.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\coerce.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\coerce.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\external.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\external.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\external.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\external.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\index.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\iso.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\iso.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\iso.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\iso.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\parse.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\parse.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\parse.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\parse.js
C:\tmp\mockup-studio\node_modules\zod\v4\mini\schemas.cjs
C:\tmp\mockup-studio\node_modules\zod\v4\mini\schemas.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\schemas.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4\mini\schemas.js
C:\tmp\mockup-studio\node_modules\zod\v4-mini\index.cjs
C:\tmp\mockup-studio\node_modules\zod\v4-mini\index.d.cts
C:\tmp\mockup-studio\node_modules\zod\v4-mini\index.d.ts
C:\tmp\mockup-studio\node_modules\zod\v4-mini\index.js
C:\tmp\mockup-studio\tests\conftest.py
C:\tmp\mockup-studio\tests\test_mockup_studio.py
C:\tmp\mockup-studio\tests\__init__.py
C:\tmp\mockup-studio\tests\__pycache__\conftest.cpython-314-pytest-9.0.2.pyc
C:\tmp\mockup-studio\tests\__pycache__\test_mockup_studio.cpython-314-pytest-9.0.2.pyc
C:\tmp\mockup-studio\tests\__pycache__\__init__.cpython-314.pyc
C:\tmp\mockup-studio\__pycache__\run.cpython-314.pyc
`

## 4. Documentation Files

### AI_CONSTRAINTS.md

`markdown

# AI_CONSTRAINTS.md â€” Mockup Studio
>
> âڑ ï¸ڈ ظ‡ط°ط§ ط§ظ„ظ…ظ„ظپ ط¥ظ„ط²ط§ظ…ظٹ. ط£ظٹ AI ظٹط¹ظ…ظ„ ط¹ظ„ظ‰ ظ‡ط°ط§ ط§ظ„ظ…ط´ط±ظˆط¹ ظٹط¬ط¨ ط£ظ† ظٹظ‚ط±ط£ظ‡ ط£ظˆظ„ط§ظ‹ ظ‚ط¨ظ„ ط£ظٹ طھط¹ط¯ظٹظ„.
> ط§ظ„ظ‚ظˆط§ط¹ط¯ ظ‡ظ†ط§ ظ…ط¨ظ†ظٹط© ط¹ظ„ظ‰ ط§ظ„ظƒظˆط¯ ط§ظ„ظپط¹ظ„ظٹ ظ„ظ€ mockup_studio.html.
> ظ…ط®ط§ظ„ظپط© ط£ظٹ ظ‚ط§ط¹ط¯ط© = ط±ط¬ظˆط¹ ط§ظ„ظƒظˆط¯ ظ„ظ„ط®ظ„ظپ ط£ظˆ ظƒط³ط± features ظ…ظˆط¬ظˆط¯ط©.

---

## ًں”´ NEVER DO (ظ…ظ…ظ†ظˆط¹ ط¨ط´ظƒظ„ ظ…ط·ظ„ظ‚)

### STATE MANAGEMENT

```
- NEVER mutate layer properties directly in the DOM â€” always go through state first.
- NEVER call renderAll() inside a drag/mousemove handler â€” use applyLayerTransform() or applyLayerVisuals() instead.
- NEVER save history snapshot during drag events â€” only on mouseup/pointerup.
- NEVER create a second state object â€” there is exactly ONE global `state` object.
- NEVER use localStorage as primary storage â€” the project uses a server API. localStorage is only for fallback.
```

### LAYER SYSTEM

```
- NEVER change the z-index of the bg layer (frame:'bg') above 0 â€” it is always z=0.
- NEVER allow drag/resize on locked layers (layer.locked === true).
- NEVER delete the bg layer â€” it persists forever; only clear its image/gradient.
- NEVER reorder layers by editing .style.zIndex directly on the DOM â€” always go through state.layers z-property and call reorderLayers().
- NEVER create a layer without a unique `id` â€” use _uid() function.
```

### DOM & RENDERING

```
- NEVER use innerHTML on #layerList or #canvas directly to clear and rewrite â€” use the reconciliation pattern in renderLayerList() and renderCanvas() that patches existing DOM nodes.
- NEVER add a new full-page modal or overlay that blocks the canvas â€” use the existing right sidebar panel system.
- NEVER use fixed pixel values for sidebar widths â€” left sidebar is always 240px, right sidebar is always 260px.
- NEVER add new <style> blocks for component-specific styles â€” add to the existing <style> section using the existing CSS variables.
- NEVER use inline style for colors â€” always use CSS variables (--accent-on-dark, --surface-2, --ink-1, etc.).
```

### EXPORT

```
- NEVER call html-to-image on the raw DOM without first calling withFullSizeCanvas() wrapper â€” it handles selection hiding, crop mode exit, and zoom normalization.
- NEVER set pixelRatio above 1 unless explicitly building the "Export 2x" feature.
```

### HISTORY / UNDO

```
- NEVER call saveHistorySnapshot() more than once per user action.
- NEVER save history inside loops (e.g., do not snapshot inside forEach over layers).
- NEVER push to history.past manually â€” always use saveHistorySnapshot().
- History max is 50 snapshots â€” NEVER change this limit without also updating the slice logic.
```

---

## ًںں، ALWAYS DO (ط¥ظ„ط²ط§ظ…ظٹ ط¯ط§ط¦ظ…ط§ظ‹)

### WHEN ADDING A NEW LAYER PROPERTY

```
1. Add the property to the layer data model with a sensible default.
2. Add it to the _defaultLayer() factory function (or equivalent).
3. Handle it in applyLayerVisuals(id) â€” the function that reads state and applies to DOM.
4. Add its UI control to renderLayerControls().
5. Make sure saveHistorySnapshot() captures it (it captures state.layers[] entirely so usually automatic).
6. Document it in PROJECT_AUDIT.md under section 2.1.
```

### WHEN ADDING A NEW KEYBOARD SHORTCUT

```
1. Add the handler inside the existing keydown listener â€” do NOT create a new listener.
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
2. All inputs MUST call saveHistorySnapshot() on change/blur â€” not on every keystroke.
3. Use existing input classes: .prop-input, .prop-label, .prop-row.
4. NEVER add a section that is visible when no layer is selected â€” check state.primaryId first.
5. Text-layer-only sections must check layer.textLayer === true before rendering.
6. Image-layer-only sections must check layer.image || layer.video before rendering.
```

### WHEN ADDING A NEW FRAME TYPE

```
1. Add the HTML template inside renderLayerEl() in the existing frame switch block.
2. Add the button to the frame type switcher in renderLayerControls().
3. Add frame dimensions to FRAME_DEFAULTS object if it has fixed aspect ratio.
4. Ensure the frame's screen/content slot has `position:relative` â€” required for imageBox positioning.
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

## ًں”µ CODE CONVENTIONS (ط§طھط¨ط¹ ظ‡ط°ط§ ط§ظ„ظ€ Style)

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
// NEVER use Date.now() alone â€” not unique enough under fast operations.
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

## ًںں¢ FEATURE FLAGS (ط§ظ„ظ…ظ…ظٹط²ط§طھ ط§ظ„ظ„ظٹ ط´ط؛ط§ظ„ط© ظپط¹ظ„ط§ظ‹)

ط§ط³طھط®ط¯ظ… ظ‡ط°ظ‡ ط§ظ„ظ‚ط§ط¦ظ…ط© ظ„ظ„طھط­ظ‚ظ‚ ظ‚ط¨ظ„ ظ…ط§ طھط¶ظٹظپ feature ط¬ط¯ظٹط¯ط© â€” ظ…ظ…ظƒظ† طھظƒظˆظ† ظ…ظˆط¬ظˆط¯ط© ظپط¹ظ„ط§ظ‹:

```
âœ… Multi-select (Shift+click in layer list)
âœ… Copy/Paste layers (with +20 offset)
âœ… Crop mode (enter/exit/cancel)
âœ… Group/Ungroup/Frame-Selection
âœ… Drag layers on canvas
âœ… Resize (8 handles)
âœ… Text inline edit (contenteditable overlay)
âœ… Video layers (with <video> element)
âœ… Background removal (@imgly/background-removal)
âœ… Shadow scenes (SVG/canvas generated)
âœ… VFX overlays (CSS/SVG)
âœ… Export PNG (html-to-image)
âœ… Export Video (MediaRecorder)
âœ… Undo/Redo (50 steps)
âœ… Draft save/load (server API)
âœ… Font loading (Google Fonts)
âœ… Context menu (14 items)
âœ… Keyboard shortcuts (20+ shortcuts)
```

---

## ًں”´ KNOWN BUGS â€” ظ„ط§ طھط­ط§ظˆظ„ طھطµظ„ط­ظ‡ظ… ط¨ط·ط±ظٹظ‚ط© workaround

```
BUG-01: Layer list drag & drop reorder â€” NOT IMPLEMENTED.
        ط§ظ„ط­ظ„ ط§ظ„طµط­: ط¥ط¶ط§ظپط© draggable="true" + dragover/drop events ط¹ظ„ظ‰ .layer-item
        ظˆط§ط³طھط¯ط¹ط§ط، reorderLayers(fromId, toId) + saveHistorySnapshot().
        ظ„ط§ طھط­ط§ظˆظ„ simulate ط§ظ„ظ€ reorder ط¨ط£ط²ط±ط§ط± Up/Down ظپظ‚ط·.

BUG-02: Effect params editor â€” ظ„ط§ ظٹظˆط¬ط¯ UI ظ„طھط؛ظٹظٹط± offsetX/Y/blur/color.
        ط§ظ„ط­ظ„ ط§ظ„طµط­: ط¥ط¶ط§ظپط© slider row ظ„ظƒظ„ parameter ط¯ط§ط®ظ„ ط§ظ„ظ€ effect row ظپظٹ renderLayerControls().
        ظ„ط§ طھط­ط§ظˆظ„ hard-code ظ‚ظٹظ… ط§ظ„ظ€ effects.

BUG-03: Group move ظ„ط§ ظٹط­ط±ظƒ children.
        ط§ظ„ط­ظ„ ط§ظ„طµط­: ظپظٹ drag handlerطŒ ظ„ظˆ layer.isGroup === trueطŒ
        ط§ط¨ط­ط« ط¹ظ† ظƒظ„ layer ط­ظٹط« layer.parentId === group.idطŒ ظˆط­ط±ظ‘ظƒظ‡ظ… ط¨ظ†ظپط³ ط§ظ„ظ€ dx/dy.

BUG-04: Context menu shortcut labels ط؛ظ„ط·.
        ط§ظ„ط­ظ„: ] = "Bring Forward (+1)", Ctrl+] = "Bring to Front"
        ط¹ظƒط³ظ‡ظ… ظپظٹ ط§ظ„ظ€ label ط¨ط³ ظ…ط´ ظپظٹ ط§ظ„ظ€ handler.

BUG-05: fillVisible initial state.
        layer.fillVisible = layer.fillVisible === false ط¨ظٹط±ط¬ط¹ false ط¹ظ†ط¯ ط£ظˆظ„ طھط¹ط¯ظٹظ„ ط¹ظ„ظ‰ layer ط¬ط¯ظٹط¯.
        ط§ظ„ط­ظ„ ط§ظ„طµط­: ط§ظ„طھط£ظƒط¯ ط£ظ† _defaultLayer() ط¨ظٹط­ط· fillVisible:true ط¨ط´ظƒظ„ طµط±ظٹط­.
```

---

## ًں“گ LAYOUT CONSTRAINTS (ظ„ط§ طھط؛ظٹط± ظ‡ط°ظ‡ ط§ظ„ط£ط¨ط¹ط§ط¯)

```css
/* Left sidebar â€” FIXED, never dynamic */
.sidebar-left  { width: 240px; }

/* Right sidebar â€” FIXED */
.sidebar-right { width: 260px; }

/* Bottom toolbar â€” centered FAB, NEVER fullwidth */
.bottom-toolbar { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); }

/* Export button â€” bottom-right corner */
.fab-export { position: absolute; bottom: 18px; right: 18px; }

/* Canvas â€” positioned absolute inside #viewport */
#canvas { position: absolute; top: 0; left: 0; transform-origin: top left; }
```

---

## ًںژ¨ DESIGN TOKENS (CSS Variables â€” ظ„ط§ طھط³طھط®ط¯ظ… raw colors)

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
--accent-on-dark: #2997ff;   /* Action Blue â€” buttons, active states, handles */
--accent: #0071e3;            /* Darker blue â€” pressed states */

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

## ًں“‹ PROMPT TEMPLATE (ط§ط³طھط®ط¯ظ… ظ‡ط°ط§ ط¹ظ†ط¯ ظƒطھط§ط¨ط© ط¨ط±ظˆظ…ط¨طھ ظ„ظ„ظ€ AI)

```
ط£ظ†ط§ ط£ط¹ظ…ظ„ ط¹ظ„ظ‰ Mockup Studio â€” single-file HTML app (mockup_studio.html).
ط§ظ‚ط±ط£ AI_CONSTRAINTS.md + FUNCTIONAL_TREE.md ظ‚ط¨ظ„ ط£ظٹ طھط¹ط¯ظٹظ„.

ط§ظ„ظ…ظ‡ظ…ط©: [ظˆطµظپ ط§ظ„ظ…ظ‡ظ…ط©]

ط§ظ„ظ‚ظٹظˆط¯:
- ظ„ط§ طھط؛ظٹط± ط£ظٹ feature ظ…ظˆط¬ظˆط¯ط© ظˆط´ط؛ط§ظ„ط©
- ط§ط³طھط®ط¯ظ… CSS variables ظ…ظ† Design Tokens ظپظ‚ط·
- ط£ظٹ property ط¬ط¯ظٹط¯ط© ظ„ظ„ظ€ layer طھط¶ظٹظپظ‡ط§ ظپظٹ _defaultLayer()
- saveHistorySnapshot() ط¹ظ„ظ‰ mouseup/blur/change â€” ظ„ظٹط³ ط£ط«ظ†ط§ط، drag
- ظ„ظˆ ط¨طھط¹ط¯ظ„ renderLayerControls() ط§طھط£ظƒط¯ ط¥ظ† ط§ظ„ظ€ panel ط¨ظٹط¸ظ‡ط± طµط­ ظپظٹ ط§ظ„ظ€ 3 ط­ط§ظ„ط§طھ:
  (1) no selection (2) crop mode (3) layer selected

ط§ظ„ظ…ظ„ظپط§طھ ط§ظ„ظ…ط±ط¬ط¹ظٹط©:
- PROJECT_AUDIT.md â†گ ط­ط§ظ„ط© ظƒظ„ feature
- FUNCTIONAL_TREE.md â†گ ط³ظ„ظˆظƒ ظƒظ„ interaction
- AI_CONSTRAINTS.md â†گ ظ‡ط°ط§ ط§ظ„ظ…ظ„ظپ
```

`

### ARCHITECTURE_OVERHAUL_PLAN.md

`markdown

# ARCHITECTURE_OVERHAUL_PLAN.md

## Mockup Studio v2 â€” ظ…ظ† "Canvas + Layers" ط¨ط³ظٹط· ط¥ظ„ظ‰ ظ…ظ†ط·ظ‚ طھط­ظƒظ… ط¨ظ…ط³طھظˆظ‰ ظپظٹط¬ظ…ط§

> **ط§ظ„ط¬ظ…ظ‡ظˆط± ط§ظ„ظ…ط³طھظ‡ط¯ظپ ظ„ظ‡ط°ط§ ط§ظ„ظ…ط³طھظ†ط¯:** ط£ظٹ ظ…ط·ظˆظ‘ط± (ط¥ظ†ط³ط§ظ† ط£ظˆ AI coding agent ط²ظٹ Claude Code/Cline) ظ‡ظٹط´طھط؛ظ„ ط¹ظ„ظ‰ ط§ظ„ظƒظˆط¯. ظƒظ„ Task ظپظٹظ‡ ظ‚ط§ط¨ظ„ ظ„ظ„طھظ†ظپظٹط° ط¨ط´ظƒظ„ ظ…ظ†ظپطµظ„طŒ ظ„ظ‡ Acceptance Criteria ظˆط§ط¶ط­ط©طŒ ظˆظ…ط±ط¨ظˆط· ط¨ط§ظ„ظ€ Tasks ط§ظ„طھط§ظ†ظٹط© ط§ظ„ظ„ظٹ ظٹط¹طھظ…ط¯ ط¹ظ„ظٹظ‡ط§ ط£ظˆ طھط¹طھظ…ط¯ ط¹ظ„ظٹظ‡.
>
> **ط§ظ„ظ…ظ„ظپ ط§ظ„ظ…ط±ط¬ط¹ظٹ ط§ظ„ظ…ط±طھط¨ط·:** `LAYER_CONTROLS.md` â€” ظ‡ط°ط§ ط§ظ„ظ…ط³طھظ†ط¯ ظ‡ظˆ ط®ط·ط© طھظ†ظپظٹط° ط§ظ„طھط؛ظٹظٹط±ط§طھ ط§ظ„ظ„ظٹ ظ„ط§ط²ظ… طھطھط¹ظ…ظ„ ط¹ظ„ظ‰ ط§ظ„ظ…ظ†ط·ظ‚ ط§ظ„ظ…ظˆطµظˆظپ ظپظٹظ‡. ظƒظ„ Phase ط¨طھط§ط¹ط© ظپظٹظ‡ط§ طھط­ط¯ظٹط« ظ…ط·ظ„ظˆط¨ ط¹ظ„ظ‰ `LAYER_CONTROLS.md` ظ†ظپط³ظ‡ ظپظ‰ ط¢ط®ط±ظ‡ط§.

---

## 0. ط§ظ„ط؛ط±ط¶ ظ…ظ† ظ‡ط°ط§ ط§ظ„ظ…ط³طھظ†ط¯

ط§ظ„ظ†ط³ط®ط© ط§ظ„ط­ط§ظ„ظٹط© ظ…ظ† ط§ظ„ظ€ control logic (ط§ظ„ظ…ظˆطµظˆظپط© ظپظ‰ `LAYER_CONTROLS.md`) ط¨ظ†ظٹط© ظ‚ظˆظٹط© ظ„ظƒظ†ظ‡ط§ ظپط¹ظ„ظٹظ‹ط§ طھط¹ظ…ظ„ ط¨ظ…ظ†ط·ظ‚ **"ط¥ط¶ط§ظپط© ط¹ظ†ط§طµط± ط¹ظ„ظ‰ ظ„ظˆط­ط© ط¨ط­ط¬ظ… ط«ط§ط¨طھ"** â€” ظ…ط´ ظ…ظ†ط·ظ‚ **"ظ…ط³ط§ط­ط© طھطµظ…ظٹظ…"** ط²ظٹ ظپظٹط¬ظ…ط§. ط§ظ„ظپط±ظ‚ ط¯ظ‡ ظ…ط´ طھط¬ظ…ظٹظ„ظٹطŒ ظ‡ظˆ ظپط±ظ‚ ظپظ‰ ط§ظ„ط¨ظ†ظٹط© طھط­طھظ‡ط§:

1. **Layers ظ…ط­ط¯ظˆط¯ط© ظˆط؛ظٹط± ظ…طھط¬ط§ظ†ط³ط© ظ…ظ†ط·ظ‚ظٹظ‹ط§** â€” ظپظٹظ‡ ط£ظ†ظˆط§ط¹ ظ…ظˆطµظˆظپط© (Image/Text/Shape/Group) ظ„ظƒظ† ط¥ط¹ط¯ط§ط¯ط§طھ ط§ظ„طھط­ظƒظ… ظ„ظƒظ„ ظ†ظˆط¹ ظپظٹظ‡ط§ طھط¹ط§ط±ط¶ط§طھ (ظ…ظپطµظ‘ظ„ط© ظپظ‰ آ§1.1)طŒ ظˆط§ظ„ظپط¹ظ„ظٹ ط§ظ„ظ…ظڈط³طھط®ط¯ظ… ط­ط§ظ„ظٹظ‹ط§ ظ‡ظˆ طµظˆط±ط© ط£ظˆ ظ†طµ ط¨ط³.
2. **ظ„ط§ ظٹظˆط¬ط¯ Infinite Canvas** â€” ط§ظ„ظƒط§ظ†ظپط§ط³ ظ…ظ‚ط§ط³ ط«ط§ط¨طھ ظˆط§ط­ط¯طŒ ط¨ط¯ظ„ ظ…ط³ط§ط­ط© ط¹ظ…ظ„ ظ„ط§ ظ†ظ‡ط§ط¦ظٹط© طھط­طھظˆظٹ ط£ظƒطھط± ظ…ظ† Frame.
3. **Group ظˆ Multi-select ظ…ظپظٹظ‡ظˆظ…ط´ ظ‡ظ†ط¯ط³ط© ط­ظ‚ظٹظ‚ظٹط©** â€” طھط­ط¯ظٹط¯ ط¹ظ†طµط±ظٹظ† ظˆطھظƒط¨ظٹط±ظ‡ظ… ظƒظˆط­ط¯ط© ظ…ط´ ظ…ظˆط¬ظˆط¯.
4. **ظ„ط§ ظٹظˆط¬ط¯ Snapping/Align/Distribute ط­ظ‚ظٹظ‚ظٹ** â€” ط§ظ„ظ…ظˆط¬ظˆط¯ ط­ط§ظ„ظٹظ‹ط§ ظ‡ظˆ "snap-to-default-value" ط¨ط³ (ظٹط±ط¬ط¹ 0% ط£ظˆ 100%)طŒ ظ…ط´ smart guides.
5. **طھط¶ط§ط±ط¨ ظپظ‰ ط§ظ„طھط³ظ…ظٹط©** â€” ظƒظ„ظ…ط© "Frame" ظ…ط³طھط®ط¯ظ…ط© ظ„ط­ط§ط¬طھظٹظ† ظ…ط®طھظ„ظپطھظٹظ† طھظ…ط§ظ…ظ‹ط§ (Device Skin ط²ظٹ iPhone/BrowserطŒ ظˆ artboard ط§ظ„ظ…ظپط±ظˆط¶ ظ†ط¶ظٹظپظ‡).

ظ‡ط°ط§ ط§ظ„ظ…ط³طھظ†ط¯ ط¨ظٹط­ظ„ ط§ظ„ط®ظ…ط³ ظ…ط´ط§ظƒظ„ ط¯ظˆظ„ ظƒط®ط·ط© ظˆط§ط­ط¯ط© ظ…طھط±ط§ط¨ط·ط©طŒ ظ…ظ‚ط³ظ‘ظ…ط© ظ„ظ€ 7 PhasesطŒ ظƒظ„ Phase ظ…ظ‚ط³ظ‘ظ…ط© ظ„ظ€ Tasks طµط؛ظٹط±ط© ظ‚ط§ط¨ظ„ط© ظ„ظ„طھظ†ظپظٹط° ظپظٹ ط¬ظ„ط³ط© ظˆط§ط­ط¯ط© ط£ظˆ ظٹظˆظ… ط´ط؛ظ„.

---

## 1. طھط´ط®ظٹطµ ط§ظ„ظˆط¶ط¹ ط§ظ„ط­ط§ظ„ظٹ ط¨ط§ظ„طھظپطµظٹظ„

### 1.1 طھط¶ط§ط±ط¨ط§طھ ظ…ظ†ط·ظ‚ظٹط© ظپظ‰ Property Applicability Matrix ط§ظ„ط­ط§ظ„ظٹط©

| ط§ظ„ظ…ط´ظƒظ„ط© | ط§ظ„ظ…ظˆط¬ظˆط¯ ط­ط§ظ„ظٹظ‹ط§ | ظ„ظٹظ‡ ظ…ط´ ظ…ظ†ط·ظ‚ظٹ |
|---|---|---|
| **Crop Mode** | âœ… ظ„ظ€ Text ظˆ Shape | ط§ظ„ظ€ Crop ط£طµظ„ط§ظ‹ ظ…ظپظ‡ظˆظ… ط®ط§طµ ط¨ظ€ "ظ‚طµ ظ…ظ†ط·ظ‚ط© ظ…ظ† طµظˆط±ط© ظ…ط³طھط·ظٹظ„ط©". ظ†طµ ط£ظˆ ط¯ط§ط¦ط±ط© ظ…ط§ظ„ظ‡ط§ ظ…ط¹ظ†ظ‰ طھطھظ‚طµ ط¨ظ†ظپط³ ط§ظ„ط¢ظ„ظٹط©. |
| **Fill color** | âœ… ظ…ظˆط­ظ‘ط¯ط© ظ„ظƒظ„ "Shape" | ط´ظƒظ„ `line` ط®ط· ظ…ط³طھظ‚ظٹظ… â€” ظ…ظپظ‡ظˆظ… "طھط¹ط¨ظٹظ‡ ط¨ط§ظ„ظ„ظˆظ†" (fill) ط؛ظٹط± ظ…ظ†ط·ظ‚ظٹ ظ„ظ‡طŒ ط§ظ„ط®ط· ط¨ط³ ط¹ظ†ط¯ظ‡ stroke. |
| **Corner radius / per-corner** | âœ… ظ…ظˆط­ظ‘ط¯ط© ظ„ظƒظ„ "Shape" | ط§ظ„ط¯ط§ط¦ط±ط© (`circle`) ظ…ط§ظ„ظ‡ط§ط´ ط²ظˆط§ظٹط§ ط£طµظ„ط§ظ‹ ط¹ط´ط§ظ† طھطھظ‚ظˆظ‘ط³. ط§ظ„ط®ط· (`line`) ظ…ظپظٹظ‡ظˆط´ ط²ظˆط§ظٹط§. ط§ظ„طھظ‚ظˆظٹط³ ظ…ظ†ط·ظ‚ظٹ ط¨ط³ ظ„ظ€ `rectangle` ظˆ `triangle`. |
| **Per-corner radius (TL/TR/BL/BR)** | ظ†ظپط³ ط§ظ„طھط­ظƒظ… ظ„ظƒظ„ ط§ظ„ظ„ظ‰ ط¹ظ†ط¯ظ‡ظ… radius | ط§ظ„طھط³ظ…ظٹط© ط¯ظٹ (TL/TR/BL/BR) ط®ط§طµط© ط¨ط£ط±ط¨ط¹ ط²ظˆط§ظٹط§ â€” طھظ†ط·ط¨ظ‚ ط¹ظ„ظ‰ `rectangle` ط¨ط³. ط§ظ„ظ€ `triangle` ط¹ظ†ط¯ظ‡ 3 ط±ط¤ظˆط³ ظ…ط´ 4طŒ ظپظ…ط­طھط§ط¬ طھط­ظƒظ… ظ…ط®طھظ„ظپ (Vertex radius ظˆط§ط­ط¯ ط¨ظٹطھط·ط¨ظ‚ ط¹ظ„ظ‰ ط§ظ„ط±ط¤ظˆط³ ط§ظ„ط«ظ„ط§ط«ط©). |
| **Stroke ظپظ‰ Text** | ط§ظ„ظ€ Matrix ط¨طھظ‚ظˆظ„ âœ… | ظ„ظƒظ† mockup ط­ط§ظ„ط© â‘¢ (Text Layer panel) ظ…ظپظٹظ‡ظˆط´ section ط§ط³ظ…ظ‡ط§ STROKE ط®ط§ظ„طµ â€” طھط¶ط§ط±ط¨ ط¨ظٹظ† ط§ظ„ط¬ط¯ظˆظ„ ظˆط§ظ„طھطµظ…ظٹظ… ط§ظ„ظپط¹ظ„ظٹ. |
| **Fill ظپظ‰ Text** | ط§ظ„ظ€ Matrix ط¨طھظ‚ظˆظ„ âœ… | ظ„ظƒظ† ظ…ظپظٹط´ طھظˆط¶ظٹط­ ط¥ظ† ط¯ظ‡ Fill ظ„ط®ظ„ظپظٹط© طµظ†ط¯ظˆظ‚ ط§ظ„ظ†طµ (background box) ظˆظ„ط§ ظ„ظˆظ† ط§ظ„ط­ط±ظˆظپ â€” ظˆط§ظ„ظ€ mockup ظ…ظپظٹظ‡ظˆط´ section ط§ط³ظ…ظ‡ط§ FILL ط£ظˆ BACKGROUND ظ„ظ„ظ†طµ ط®ط§ظ„طµ. |
| **Resize handles (8 ظ†ظ‚ط§ط·)** | âœ… ظ…ظˆط­ظ‘ط¯ط© ظ„ظƒظ„ ط§ظ„ط£ظ†ظˆط§ط¹ | ط´ظƒظ„ `line` ط¨ظٹظڈط¹ط±ظ‘ظپ ط¨ظ†ظ‚ط·طھظٹظ† (ط¨ط¯ط§ظٹط©/ظ†ظ‡ط§ظٹط©)طŒ ظ…ط´ ط¨طµظ†ط¯ظˆظ‚. 8 handles ط­ظˆظ„ ط®ط· ظ…ط³طھظ‚ظٹظ… طھط¬ط±ط¨ط© ط§ط³طھط®ط¯ط§ظ… ط؛ط±ظٹط¨ط©. |

**ط§ظ„ط£ط«ط±:** ط£ظٹ ظ…ط·ظˆظ‘ط± (ط£ظˆ AI agent) ط¨ظٹظ‚ط±ط£ ط§ظ„ظ€ matrix ظ‡ظٹط¨ظ†ظٹ ظˆط§ط¬ظ‡ط© ظپظٹظ‡ط§ ط£ط²ط±ط§ط± ظˆط®ظٹط§ط±ط§طھ ظ…ط§ظ„ظ‡ط§ط´ طھط£ط«ظٹط± ظپط¹ظ„ظٹطŒ ط£ظˆ ط§ظ„ط¹ظƒط³ â€” طھط­ظƒظ… ظ…ظ†ط·ظ‚ظٹ ظ†ط§ظ‚طµ.

### 1.2 ط؛ظٹط§ط¨ Infinite Canvas

ط§ظ„ظ€ state ط§ظ„ط­ط§ظ„ظٹ:

```javascript
state = { canvas: { width, height }, bgGradient, bgLayer, layers: [...], zoom, ... }
```

ط¯ظ‡ ط¨ظٹظپطھط±ط¶ **ظ„ظˆط­ط© ظˆط§ط­ط¯ط© ط¨ط­ط¬ظ… ط«ط§ط¨طھ**. ظپظٹط¬ظ…ط§ (ظˆط§ظ„ظ€ roadmap ط¨طھط§ط¹ظƒ ظ†ظپط³ظ‡ ظپظ‰ "Multi-canvas presentations") ظ…ط­طھط§ط¬ ظ…ط³ط§ط­ط© ط¹ظ…ظ„ (`viewport`) ظ„ط§ ظ†ظ‡ط§ط¦ظٹط©طŒ ظˆط¬ظˆط§ظ‡ط§ ط¹ط¯ط¯ Frames (artboards) ظƒظ„ ظˆط§ط­ط¯ط© ظ…ط³طھظ‚ظ„ط© ط¨ط£ط¨ط¹ط§ط¯ظ‡ط§ ظˆط®ظ„ظپظٹطھظ‡ط§.

### 1.3 Group/Multi-select ط¨ط¯ظˆظ† ظ‡ظ†ط¯ط³ط©

ظپظ‰ ط§ظ„ظ€ matrix ط§ظ„ط­ط§ظ„ظٹط©طŒ ظƒظ„ ط®طµط§ط¦طµ ط§ظ„ظ€ Group (X/Y/W/H/rotate/scale/opacity) = â‌Œ. ظٹط¹ظ†ظٹ ط§ظ„ظ€ Group ط­ط§ظ„ظٹظ‹ط§ **container طھظ†ط¸ظٹظ…ظٹ ظپظ‰ ط§ظ„ظ‚ط§ط¦ظ…ط© ط¨ط³**طŒ ظ…ط´ ظƒظٹط§ظ† ظ„ظ‡ ظ…ظˆط¶ط¹ ظˆط­ط¬ظ… ط¹ظ„ظ‰ ط§ظ„ظƒط§ظ†ظپط§ط³. ط¯ظ‡ ط¹ظƒط³ ظپظٹط¬ظ…ط§ طھظ…ط§ظ…ظ‹ط§طŒ ط­ظٹط« ط§ظ„ظ€ Group (ظˆط§ظ„طھط­ط¯ظٹط¯ ط§ظ„ظ…طھط¹ط¯ط¯ ظ‚ط¨ظ„ ط­طھظ‰ ظ…ط§ طھط¹ظ…ظ„ Group) ط¹ظ†ط¯ظ‡ bounding box ظˆط§ط­ط¯ طھظ‚ط¯ط± طھظ€ move/resize/rotate ط¨ظٹظ‡ ظƒظ„ ط§ظ„ظ…ط­طھظˆظ‰ ظƒظˆط­ط¯ط©.

### 1.4 ط؛ظٹط§ط¨ Snapping/Align/Distribute

ط§ظ„ظ…ظˆط¬ظˆط¯: Rotate snap-to-0 (آ±2آ°) ظˆ Scale snap-to-100%. ط¯ظ‡ ظ…ظپظ‡ظˆظ… ظ…ط®طھظ„ظپ طھظ…ط§ظ…ظ‹ط§ ط¹ظ† Smart Guides (ظ…ط­ط§ط°ط§ط© ظ„ط­ظˆط§ظپ/ظ…ط±ط§ظƒط² layers طھط§ظ†ظٹط© ظˆظ‚طھ ط§ظ„ط³ط­ط¨) ط£ظˆ ط£ط²ط±ط§ط± Align/Distribute ظ„ظ„طھط­ط¯ظٹط¯ ط§ظ„ظ…طھط¹ط¯ط¯. ط§ظ„ط§طھظ†ظٹظ† ظ…ط´ ظ…ظˆط¬ظˆط¯ظٹظ† ط®ط§ظ„طµ.

### 1.5 طھط¶ط§ط±ط¨ ط§ظ„طھط³ظ…ظٹط©: "Frame"

ط§ظ„ظƒظ„ظ…ط© "Frame" ظ…ط³طھط®ط¯ظ…ط© ط­ط§ظ„ظٹظ‹ط§ ظ„ظ€:

- (ط£) ط§ظ„ظ€ Device Skin ط­ظˆظ„ طµظˆط±ط© (`browser`/`phone`/`laptop`/`tablet`/`none`) â€” ظ…ظˆط¬ظˆط¯ط© ظپظ‰ ط§ظ„ظ€ matrix ظƒظ€ "Frame type".
- (ط¨) ط£ط¯ط§ط© ط§ظ„ط¥ظ†ط´ط§ط، "F" ط¨طھط¹ظ…ظ„ Image/Frame layer.
- (ط¬) ط£ظ…ط± ط§ظ„ظ€ context menu "Frame Selection" (`Ctrl+Alt+G`) â€” ظˆط¯ظ‡ ظپط¹ظ„ظٹظ‹ط§ ط£ظ‚ط±ط¨ ظ„ظ…ظپظ‡ظˆظ… ط§ظ„ظ€ artboard ط§ظ„ظ„ظٹ ط¥ط­ظ†ط§ ط±ط§ظٹط­ظٹظ† ظ†ط¨ظ†ظٹظ‡.

ظ„ظˆ ط¯ط®ظ‘ظ„ظ†ط§ ظ…ظپظ‡ظˆظ… Frame=Artboard ظ…ظ† ط؛ظٹط± ظ…ط§ ظ†ط­ظ„ ط§ظ„طھط¶ط§ط±ط¨ ط¯ظ‡ ط§ظ„ط£ظˆظ„طŒ ط§ظ„ظƒظˆط¯ ظˆط§ظ„ظ€ state ظ‡ظٹط¨ظ‚ظ‰ ظپظٹظ‡ ظ†ظپط³ ط§ظ„ط§ط³ظ… ظ„ط­ط§ط¬طھظٹظ† ظ…ط®طھظ„ظپطھظٹظ† طھظ…ط§ظ…ظ‹ط§ â€” ط£ظƒط¨ط± ظ…طµط¯ط± ط¨ظژظ„ط¨ظ„ط© ظ…طھظˆظ‚ط¹ ظپظ‰ ط§ظ„طھظ†ظپظٹط°.

---

## 2. ط§ظ„ظ…ط¨ط§ط¯ط¦ ط§ظ„ط­ط§ظƒظ…ط© (Design Principles)

ظƒظ„ ظ‚ط±ط§ط± ظپظ‰ ط§ظ„ظ€ Tasks ط§ظ„ظ„ظٹ ط¬ط§ظٹط© ظ„ط§ط²ظ… ظٹظ„طھط²ظ… ط¨ط§ظ„ظ…ط¨ط§ط¯ط¦ ط¯ظٹ:

1. **Single Source of Truth (SSOT):** ط£ظٹ ظ‚ظٹظ…ط© ظ…ظ…ظƒظ† طھظڈط­ط³ط¨ (bounding box ظ„ظ€ GroupطŒ ظ…ط«ظ„ظ‹ط§) **ظ„ط§ طھظڈط®ط²ظ‘ظ†** ظƒظ‚ظٹظ…ط© ظ…ظ†ظپطµظ„ط© ظپظ‰ ط§ظ„ظ€ state. طھظڈط­ط³ط¨ runtime ظ…ظ† ط§ظ„ظ‚ظٹظ… ط§ظ„ط£ط³ط§ط³ظٹط©. طھط®ط²ظٹظ† ظ†ط³ط®ط© ظ…ط­ط³ظˆط¨ط© ط¨ط¬ط§ظ†ط¨ ط§ظ„ط£طµظ„ = ظ…طµط¯ط±ظٹظ† ظ„ظ„ط­ظ‚ظٹظ‚ط© ظ…ظ…ظƒظ† ظٹطھظپط±ظ‚ظˆط§.
2. **Capability ط¨ط¯ظ„ Flat Matrix:** ط¨ط¯ظ„ ط¬ط¯ظˆظ„ âœ…/â‌Œ ط«ط§ط¨طھ ظ„ظƒظ„ "ظ†ظˆط¹"طŒ ظ„ط§ط²ظ… function ط§ط³ظ…ظ‡ط§ `getLayerCapabilities(layer)` طھط­ط³ط¨ ط§ظ„ط®طµط§ط¦طµ ط§ظ„ظ…طھط§ط­ط© ط¨ظ†ط§ط،ظ‹ ط¹ظ„ظ‰ `kind` + `shapeType` (ط£ظˆ ط£ظٹ طھظپط§طµظٹظ„ ظپط±ط¹ظٹط©) ظ…ط¬طھظ…ط¹ظٹظ†طŒ ظ…ط´ ط¨ظ†ط§ط،ظ‹ ط¹ظ„ظ‰ ط¹ظ…ظˆط¯ ظˆط§ط­ط¯ ظپظ‰ ط¬ط¯ظˆظ„.
3. **Schema Versioning:** ط£ظٹ طھط؛ظٹظٹط± ظپظ‰ ط´ظƒظ„ `state` ظ„ط§ط²ظ… ظٹط±ظپط¹ `state.schema_version` ظˆظٹط¶ظٹظپ `upgrader` function ط¨ظٹط­ظˆظ‘ظ„ ط§ظ„ظ†ط³ط®ط© ط§ظ„ظ‚ط¯ظٹظ…ط© ظ„ظ„ط¬ط¯ظٹط¯ط© â€” ط¯ظ‡ ظ…ط¨ط¯ط£ ظ…ظˆط¬ظˆط¯ ط¹ظ†ط¯ظƒ ط¨ط§ظ„ظپط¹ظ„ ظپظ‰ ط§ظ„ظ…ط´ط±ظˆط¹طŒ ط¥ط­ظ†ط§ ط¨ط³ ظ…ظ„طھط²ظ…ظٹظ† ط¨ظٹظ‡ ط¨ط¯ظ„ ظ…ط§ ظ†ظƒط³ط±ظ‡.
4. **ظ…ظپظٹط´ Full Rebuild ط£ط«ظ†ط§ط، Gesture:** ط£ظٹ Task ط¨طھظ„ظ…ط³ ط§ظ„ظ€ drag/resize/rotate ظ„ط§ط²ظ… طھط­ط§ظپط¸ ط¹ظ„ظ‰ ظ…ط¨ط¯ط£ `updateSelectedLayerStage()` (طھط¹ط¯ظٹظ„ DOM ظ…ط¨ط§ط´ط±طŒ ظ…ظپظٹط´ `renderAll()` ظˆط³ط· ط§ظ„ط­ط±ظƒط©) â€” ط¯ظ‡ ط§ظ„ظ…ط¨ط¯ط£ ط§ظ„ظ„ظٹ ط­ظ„ "Stage 18.5 bug" ط²ظٹ ظ…ط§ ظ…ظˆط¶ط­ ظپظ‰ ط§ظ„ظ€ README.
5. **Backward Compatibility:** ط£ظٹ Draft ظ‚ط¯ظٹظ… ظ…ط­ظپظˆط¸ ظپظ‰ SQLite ظ„ط§ط²ظ… ظٹظپطھط­ طµط­ظٹط­ ط¨ط¹ط¯ ظƒظ„ PhaseطŒ ط¹ط¨ط± ط§ظ„ظ€ upgrader functions. ظ…ظپظٹط´ Phase طھظڈط¹طھط¨ط± "طھظ…طھ" ظ„ظˆ ظƒط³ط±طھ drafts ظ‚ط¯ظٹظ…ط©.

---

## 3. ط®ط±ظٹط·ط© ط§ظ„طھط¨ط¹ظٹط© ط§ظ„ط¹ط§ظ…ط©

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
    P3 --> P6["Phase 6 (ط§ط®طھظٹط§ط±ظٹ)\nExpanded Shape/Vector Primitives"]
```

**ط®ظ„ط§طµط© ط§ظ„ط¬ط¯ظˆظ„:**

| Phase | طھط¹طھظ…ط¯ ط¹ظ„ظ‰ | ظ…ظ…ظƒظ† طھطھط¹ظ…ظ„ ط¨ط§ظ„طھظˆط§ط²ظٹ ظ…ط¹ |
|---|---|---|
| 0 â€” Terminology + Audit | ظ„ط§ ط´ظٹط، | â€” |
| 1 â€” Infinite Canvas + Frames | 0 | 2, 3 |
| 2 â€” Group/Multi-select Transform | 0 | 1, 3 (ظ„ظƒظ† ط¬ط²ط، "Multi-select panel" ظٹط³طھظ†ظ‰ Phase 3) |
| 3 â€” Capability System | 0 | 1, 2 |
| 4 â€” Snapping + Align/Distribute | 1, 2 | â€” |
| 5 â€” Modifier Keys + Marquee | 2, 4 | â€” |
| 6 â€” Expanded Shapes (ط§ط®طھظٹط§ط±ظٹ) | 3 | ظٹطھط¹ظ…ظ„ ط¢ط®ط± ط­ط§ط¬ط©طŒ ظ…ط´ ط­ط±ط¬ |

---

## Phase 0 â€” Terminology Fix + Matrix Audit

**ط§ظ„ظ‡ط¯ظپ:** طھظ†ط¸ظٹظپ ط§ظ„ط£ط±ط¶ ظ‚ط¨ظ„ ط£ظٹ ط¨ظ†ط§ط، ط¬ط¯ظٹط¯. ظ…ظپظٹط´ ظ…ظ†ط·ظ‚ ط¬ط¯ظٹط¯ ظ‡ظ†ط§طŒ ط¨ط³ طھطµط­ظٹط­ ظˆطھط³ظ…ظٹط©.

### Task P0-1 â€” ط¥ط¹ط§ط¯ط© طھط³ظ…ظٹط© Device Skin

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط£ظٹ ط­ظ‚ظ„/ظ…طھط؛ظٹط±/UI label ط§ط³ظ…ظ‡ `frameType` (browser/phone/laptop/tablet/none) ظٹطھط­ظˆظ‘ظ„ ظ„ظ€ `deviceSkin`. ط¹ظ†ظˆط§ظ† section ط§ظ„ظ€ panel "FRAME (images)" ظٹطھط­ظˆظ„ ظ„ظ€ **"DEVICE SKIN"**.
**ط§ظ„ط³ط¨ط¨:** طھط¬ظ†ط¨ ط§ظ„طھط¹ط§ط±ط¶ ظ…ط¹ Frame=Artboard ظپظ‰ Phase 1.
**Acceptance Criteria:** ط¨ط­ط« ط´ط§ظ…ظ„ ظپظ‰ `mockup_studio.html` ط¹ظ† `frameType` ظˆ"Frame" ظپظ‰ ط§ظ„ظ€ UI stringsطŒ ظˆط§ط³طھط¨ط¯ط§ظ„ظ‡ط§. ظ„ط§ طھط£ط«ظٹط± ظˆط¸ظٹظپظٹ â€” ظپظ‚ط· طھط³ظ…ظٹط©. ط§ظ„ظ€ drafts ط§ظ„ظ‚ط¯ظٹظ…ط© ظ„ط³ظ‡ طھظپطھط­ طµط­ (ظ„ظˆ ط§ظ„ط­ظ‚ظ„ ظ…ط®ط²ظ‘ظ† ظپظ‰ ط§ظ„ظ€ JSON ط¨ط§ط³ظ… ظ‚ط¯ظٹظ…طŒ ط§ظ„ظ€ upgrader ظٹط¹ظ…ظ„ rename ظ„ظ„ط­ظ‚ظ„).
**ط§ظ„ط­ط¬ظ…:** S

### Task P0-2 â€” طھطµط­ظٹط­ Property Applicability Matrix

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط¥ط¹ط§ط¯ط© ظƒطھط§ط¨ط© ط§ظ„ط¬ط¯ظˆظ„ ظپظ‰ `LAYER_CONTROLS.md` ط¨ط­ظٹط« ظٹظƒظˆظ† **per shapeType** ظ…ط´ ط¹ظ…ظˆط¯ ظˆط§ط­ط¯ ظ„ظ€ "Shape":

| ط§ظ„ط®ط§طµظٹط© | rectangle | circle | triangle | line |
|---|:-:|:-:|:-:|:-:|
| Fill | âœ… | âœ… | âœ… | â‌Œ |
| Corner radius (master) | âœ… | â‌Œ | âœ… (vertex radius) | â‌Œ |
| Per-corner radius (TL/TR/BL/BR) | âœ… | â‌Œ | â‌Œ | â‌Œ |
| Resize handles | 8-point box | 8-point box | 8-point box | **2 endpoint handles** |
| Crop mode | â‌Œ | â‌Œ | â‌Œ | â‌Œ |

ظˆطھطµط­ظٹط­ طµظپ Crop Mode ط¹ط§ظ„ظ…ظٹظ‹ط§: âœ… ظ„ظ€ Image/Frame-kind layer ط¨ط³طŒ â‌Œ ظ„ظƒظ„ ط§ظ„ط¨ط§ظ‚ظٹ (Text, ظƒظ„ ط£ظ†ظˆط§ط¹ Shape, Group).

**Acceptance Criteria:** ط§ظ„ط¬ط¯ظˆظ„ ط§ظ„ط¬ط¯ظٹط¯ ظپظ‰ `LAYER_CONTROLS.md` ظ…ظپظٹظ‡ظˆط´ ط£ظٹ طµظپ ط¨ظٹظ‚ظˆظ„ âœ… ظ„ط®ط§طµظٹط© ط¨ظ„ط§ طھط£ط«ظٹط± ط¨طµط±ظٹ ظپط¹ظ„ظٹ.
**ط§ظ„ط­ط¬ظ…:** S (طھظˆط«ظٹظ‚ ط¨ط³ ظپظ‰ ظ‡ط°ظ‡ ط§ظ„ظ€ Task â€” ط§ظ„طھظ†ظپظٹط° ط§ظ„ظپط¹ظ„ظٹ ظپظ‰ Phase 3)

### Task P0-3 â€” ط­ط³ظ… Fill/Stroke ط§ظ„ط®ط§طµط© ط¨ط§ظ„ظ€ Text

**ط§ظ„ظ‚ط±ط§ط± ط§ظ„ظ…ط·ظ„ظˆط¨ ط§طھط®ط§ط°ظ‡ (ظˆظƒطھط§ط¨طھظ‡ ظپظ‰ `LAYER_CONTROLS.md`):**

- `Fill` ظ„ظ„ظ†طµ = ط®ظ„ظپظٹط© طµظ†ط¯ظˆظ‚ ط§ظ„ظ†طµ (background box)طŒ ظ…ط´ ظ„ظˆظ† ط§ظ„ط­ط±ظˆظپ. ظٹظڈط¹ط§ط¯ طھط³ظ…ظٹطھظ‡ ظپظ‰ ط§ظ„ظ€ UI ظ„ظ€ **"Background"** طھط­طھ TEXT layerطŒ ظ…ظ†ظپطµظ„ ط¹ظ† `TEXT COLOR`.
- `Stroke` ظ„ظ„ظ†طµ: **ظٹظڈط­ط°ظپ ظ…ظ† ط§ظ„ظ€ matrix** ظ„ظˆ ظ…ظپظٹط´ ط§ط³طھط®ط¯ط§ظ… ط­ظ‚ظٹظ‚ظٹ ظ„ظٹظ‡ (outline ط­ظˆظ„ ط§ظ„ط­ط±ظˆظپ ظ†ط§ط¯ط± ط§ظ„ط§ط³طھط®ط¯ط§ظ… ظˆظ…ظڈظƒظ„ظ‘ظپ ط¨طµط±ظٹظ‹ط§ ظپظ‰ ظ†طµ طµط؛ظٹط±). ظ„ظˆ ظپط¹ظ„ط§ظ‹ ظ…ط·ظ„ظˆط¨طŒ ظٹظڈط¶ط§ظپ ظƒظ€ control ظ…ظ†ظپطµظ„ ط§ط³ظ…ظ‡ "Text Outline" طھط­طھ TYPOGRAPHY ظ…ط´ STROKE ط§ظ„ط¹ط§ظ…ط©.
**Acceptance Criteria:** ظ‚ط±ط§ط± ظ…ظƒطھظˆط¨ ظˆظˆط§ط¶ط­ ظپظ‰ ط§ظ„ظ€ docطŒ ظ…ظپظٹط´ "âœ… ط¨ط¯ظˆظ† طھظ†ظپظٹط° ظ…ط±ط¦ظٹ" ط¨ط¹ط¯ ظƒط°ط§.
**ط§ظ„ط­ط¬ظ…:** S

---

## Phase 1 â€” Infinite Canvas + Frames (Artboards)

**ط§ظ„ظ‡ط¯ظپ:** طھط­ظˆظٹظ„ ط§ظ„ظƒط§ظ†ظپط§ط³ ظ…ظ† ظ„ظˆط­ط© ظˆط§ط­ط¯ط© ظ„ظ…ط³ط§ط­ط© ط¹ظ…ظ„ ظ„ط§ ظ†ظ‡ط§ط¦ظٹط© ظپظٹظ‡ط§ ط¹ط¯ط¯ Frames.

### Task P1-1 â€” Schema ط§ظ„ط¬ط¯ظٹط¯

**ط§ظ„ظ…ط·ظ„ظˆط¨:** طھط؛ظٹظٹط± ط´ظƒظ„ ط§ظ„ظ€ state:

```javascript
state = {
  schema_version: N + 1,
  viewport: { panX: 0, panY: 0, zoom: 0.4 },     // ظ…ط³ط§ط­ط© ط§ظ„ط¹ظ…ظ„ ط§ظ„ظ„ط§ظ†ظ‡ط§ط¦ظٹط©

  frames: [
    {
      id: 'frame_1', name: 'Shot 1',
      x: 0, y: 0, width: 1600, height: 1200,      // ظ…ظˆط¶ط¹ ط§ظ„ظ€ Frame ظپظ‰ ط§ظ„ظ€ workspace
      bgGradient, bgLayer, bgNoise, bgBlur,
      shadowScene, shadowScenePosition, shadowSceneStrength,
      vfx,
      clipContent: true                            // ظٹظ‚طµظ‘ ط£ظٹ ظ…ط­طھظˆظ‰ ط²ط§ظٹط¯ ط¹ظ† ط­ط¯ظˆط¯ظ‡
    }
  ],

  layers: [
    { id, frameId: 'frame_1' | null, /* null = ط¹ط§ط¦ظ… ظپظ‰ ط§ظ„ظ€ workspace ط¨ط±ط§ظ‡ ط£ظٹ Frame */
      x, y, width, height, rotate, scale, ... }    // x/y ظ†ط³ط¨ظٹظ‹ط§ ظ„ظ…ظˆط¶ط¹ ط§ظ„ظ€ Frame
  ],

  selectedIds: [],   // ط¨ط¯ظ„ selectedId â€” ظ„ط§ط²ظ… Array ظ…ظ† ط§ظ„ط£ظˆظ„ (طھط£ط³ظٹط³ ظ„ظ€ Phase 2)
  history, clipboard, exportScale, activeTool
}
```

**ظ…ظ„ط§ط­ط¸ط© ظ…ط¹ظ…ط§ط±ظٹط©:** ظƒظ„ ط­ظ‚ظˆظ„ `bgGradient`/`bgLayer`/`bgNoise`/`bgBlur`/`shadowScene*`/`vfx` ط¨طھط§ط¹طھ `state` ط§ظ„ط¹ط§ظ…ط© ط§ظ„ط­ط§ظ„ظٹط©طŒ طھطھظ†ظ‚ظ„ ظ„ظ…ط³طھظˆظ‰ ظƒظ„ Frame. ط§ظ„ظ€ "BG layer" ط§ظ„ط®ط§طµط© (`state.selectedId === 'BG'`) طھطھط­ظˆظ„ ظ„ظ…ظپظ‡ظˆظ… **"طھط­ط¯ظٹط¯ ط§ظ„ظ€ Frame ظ†ظپط³ظ‡"** â€” ظٹط¹ظ†ظٹ ط­ط§ظ„ط© â‘  ط§ظ„ظ‚ط¯ظٹظ…ط© ظپظ‰ `LAYER_CONTROLS.md` ("ظ„ط§ ظٹظˆط¬ط¯ Layer ظ…ط­ط¯ط¯ â†’ Canvas Properties") طھطھط­ظˆظ„ ظ„ظ€ "Frame ظ…ط­ط¯ط¯ â†’ Frame Properties"طŒ ظˆظ„ظ…ط§ ظ…ظپظٹط´ ط­طھظ‰ Frame ظ…ط­ط¯ط¯ (طھط­ط¯ظٹط¯ ظپظ‰ ظپط¶ط§ط، ط§ظ„ظ€ workspace ط§ظ„ظپط§ط¶ظٹ) ظٹط¸ظ‡ط± panel ط£طµط؛ط± ط§ط³ظ…ظ‡ "Workspace" ظپظٹظ‡ ط¨ط³ export scale ظˆط­ط§ط¬ط§طھ ط¹ط§ظ…ط© ط¬ط¯ظ‹ط§.
**Acceptance Criteria:** ط§ظ„ظ€ schema ط§ظ„ط¬ط¯ظٹط¯ ظ…ظƒطھظˆط¨ ظˆظ…ظڈطھظپظ‚ ط¹ظ„ظٹظ‡ ظ‚ط¨ظ„ ط§ظ„ط¨ط¯ط، ظپظ‰ ط§ظ„ظƒظˆط¯.
**ط§ظ„ط­ط¬ظ…:** M

### Task P1-2 â€” Migration Upgrader

**ط§ظ„ظ…ط·ظ„ظˆط¨:** function `upgradeStateToFrames(oldState)` ط¨طھط­ظˆظ‘ظ„ ط£ظٹ draft ظ‚ط¯ظٹظ… ظ„ظ€: Frame ظˆط§ط­ط¯ ط§ط³ظ…ظ‡ "Frame 1" ط¨ظ†ظپط³ `canvas.width/height` ظˆ bg/FX ط§ظ„ظ‚ط¯ظٹظ…ط©طŒ ظˆظƒظ„ `layers` ط§ظ„ظ‚ط¯ط§ظ…ظ‰ ظٹطھط§ط®ط¯ظˆط§ `frameId = 'frame_1'`.
**Acceptance Criteria:** ظپطھط­ ط£ظٹ draft ظ‚ط¯ظٹظ… ظ…ط­ظپظˆط¸ ظپط¹ظ„ظٹظ‹ط§ ظپظ‰ ظ‚ط§ط¹ط¯ط© ط§ظ„ط¨ظٹط§ظ†ط§طھ ظٹط·ظ„ط¹ ط¨طµظˆط±ط© ظ…ط·ط§ط¨ظ‚ط© 100% ظ„ظ„ط´ظƒظ„ ط§ظ„ظ‚ط¯ظٹظ…طŒ ط¨ط³ ط¬ظˆظ‡ Frame ظˆط§ط­ط¯.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P1-1

### Task P1-3 â€” طھط¹ط¯ظٹظ„ Pipeline ط§ظ„ط±ط³ظ… ظ„ط¯ط¹ظ… Frames ظ…طھط¹ط¯ط¯ط©

**ط§ظ„ظ…ط·ظ„ظˆط¨:** `renderCanvas()` طھطھط­ظˆظ„ ظ…ظ† ط¨ظ†ط§ط، ظƒط§ظ†ظپط§ط³ ظˆط§ط­ط¯طŒ ظ„ظ€ loop ط¹ظ„ظ‰ `state.frames` ظˆط¨ظ†ط§ط، ظƒظ„ Frame ظƒظ€ container ظ…ظ†ظپطµظ„ ط¨ظ…ظˆط¶ط¹ظ‡ ظپظ‰ ط§ظ„ظ€ workspace (`transform: translate(frame.x, frame.y)`)طŒ ظˆظƒظ„ layer ط¨ظٹطھظپظ„طھط± ط­ط³ط¨ `frameId` ط¨طھط§ط¹ظ‡ ظˆظٹطھط±ظ†ط¯ط± ط¬ظˆظ‡ ط§ظ„ظ€ container ط¨طھط§ط¹ ط§ظ„ظ€ Frame ط§ظ„طµط­ظٹط­. ط§ظ„ظ€ layers ط§ظ„ظ„ظٹ `frameId: null` ط¨طھطھط±ظ†ط¯ط± ظ…ط¨ط§ط´ط±ط© ط¹ظ„ظ‰ ط§ظ„ظ€ workspace.
**Acceptance Criteria:** ظپظٹظ„ظ… Frame ظˆط§ط­ط¯ ط¨ظٹطھط­ط±ظƒ ظ…ظƒط§ظ†ظ‡طŒ ظˆظƒظ„ children ط¨طھط§ط¹طھظ‡ ط¨طھطھط­ط±ظƒ ظ…ط¹ط§ظ‡ طھظ„ظ‚ط§ط¦ظٹظ‹ط§ (ظ„ط£ظ† ط§ظ„ط¥ط­ط¯ط§ط«ظٹط§طھ ظ†ط³ط¨ظٹط© ظ„ظ„ظ€ Frame).
**ط§ظ„ط­ط¬ظ…:** L
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P1-2

### Task P1-4 â€” Pan ظ…ظ†ظپطµظ„ ط¹ظ† Zoom

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط­ط³ظ… ظˆطھظ†ظپظٹط°:

- Scroll/Trackpad ط¹ط§ط¯ظٹ = **Pan** (طھط­ط±ظٹظƒ `viewport.panX/panY`).
- `Ctrl/Cmd + Scroll` = **Zoom** (ظƒظ…ط§ ظ‡ظˆ ط­ط§ظ„ظٹظ‹ط§).
- `Space + Drag` = Pan (ظ…ظˆط¬ظˆط¯طŒ ظٹظپط¶ظ„ ظƒظ…ط§ ظ‡ظˆ).
**Acceptance Criteria:** طھط¬ط±ط¨ط© Scroll طھطھط­ط±ظƒ ظپظٹظ‡ط§ ط§ظ„ظ…ط³ط§ط­ط© ط¨ط¯ظ„ ط§ظ„طھظƒط¨ظٹط±طŒ ظ…ط·ط§ط¨ظ‚ط© ظ„طھظˆظ‚ط¹ ط§ظ„ظ…ط³طھط®ط¯ظ… ط§ظ„ظ‚ط§ط¯ظ… ظ…ظ† ظپظٹط¬ظ…ط§.
**ط§ظ„ط­ط¬ظ…:** M

### Task P1-5 â€” ط£ط¯ط§ط© ط¥ظ†ط´ط§ط، Frame ط¬ط¯ظٹط¯ + طھظƒط¨ظٹط±/ظ†ظ‚ظ„/ظ‚ظپظ„-ط§ظ„ظ…ط­طھظˆظ‰

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط£ط¯ط§ط© ظپظ‰ ط´ط±ظٹط· ط§ظ„ط£ط¯ظˆط§طھ ظ„ط±ط³ظ… Frame ط¬ط¯ظٹط¯ ط¨ط§ظ„ط³ط­ط¨ ط¹ظ„ظ‰ ط§ظ„ظ€ workspace. ظƒظ„ Frame ظ‚ط§ط¨ظ„ ظ„ظ€ resize/move ط¨ظ†ظپط³ ط¢ظ„ظٹط© ط§ظ„ظ€ layersطŒ ظˆظپظٹظ‡ toggle ظ„ظ€ `clipContent` (ظٹظ‚طµظ‘ ط§ظ„ظ…ط­طھظˆظ‰ ط§ظ„ط·ط§ظ„ط¹ ط¨ط±ط§ ط­ط¯ظˆط¯ ط§ظ„ظ€ FrameطŒ ط²ظٹ ظپظٹط¬ظ…ط§).
**Acceptance Criteria:** ط¥ظ†ط´ط§ط، Frame ط¬ط¯ظٹط¯طŒ ظ†ظ‚ظ„ظ‡طŒ طھط؛ظٹظٹط± ط­ط¬ظ…ظ‡طŒ ط¨ط¯ظˆظ† ط£ظٹ طھط£ط«ظٹط± ط¹ظ„ظ‰ Frames ط§ظ„طھط§ظ†ظٹط©.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P1-3

### Task P1-6 â€” Export ظ…طھط¹ط¯ط¯ ط§ظ„ظ€ Frames

**ط§ظ„ظ…ط·ظ„ظˆط¨:** طھط¹ط¯ظٹظ„ export pipeline (PNG/WebM) ظ„ظٹط¯ط¹ظ…: (ط£) export ظ„ظ€ Frame ظˆط§ط­ط¯ ظ…ط­ط¯ط¯طŒ (ط¨) Batch export ظ„ظƒظ„ ط§ظ„ظ€ Frames ط¯ظپط¹ط© ظˆط§ط­ط¯ط© (ظƒظ„ Frame ظ…ظ„ظپ ظ…ط³طھظ‚ظ„).
**Acceptance Criteria:** طھطµط¯ظٹط± Frame ظˆط§ط­ط¯ ط¨ظٹط·ظ„ط¹ ظ…ط·ط§ط¨ظ‚ طھظ…ط§ظ…ظ‹ط§ ظ„ط³ظ„ظˆظƒ ط§ظ„طھطµط¯ظٹط± ط§ظ„ظ‚ط¯ظٹظ… (regression check). Batch export ط¨ظٹط·ظ„ط¹ ط¹ط¯ط¯ ظ…ظ„ظپط§طھ = ط¹ط¯ط¯ ط§ظ„ظ€ Frames.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P1-3
**ظ…ظ„ط§ط­ط¸ط©:** ظ‡ط°ط§ طھظ†ظپظٹط° ظ…ط¨ط§ط´ط± ظ„ظ€ roadmap item "Multi-canvas presentations" ط§ظ„ظ…ظˆط¬ظˆط¯ ط¹ظ†ط¯ظƒ ط¨ط§ظ„ظپط¹ظ„.

### طھط­ط¯ظٹط« `LAYER_CONTROLS.md` ط§ظ„ظ…ط·ظ„ظˆط¨ ط¨ط¹ط¯ Phase 1

- ط§ط³طھط¨ط¯ط§ظ„ ط­ط§ظ„ط© â‘  ط¨ط§ظ„ظƒط§ظ…ظ„ ط¨ظˆطµظپ "Frame Properties panel" + "Workspace panel" ط§ظ„ط¬ط¯ظٹط¯ظٹظ†.
- ط¥ط¶ط§ظپط© ظ‚ط³ظ… ط¬ط¯ظٹط¯ "Frames" ظپظ‰ ط´ط±ط­ ط§ظ„ظ€ State.
- طھط­ط¯ظٹط« ط¬ط¯ظˆظ„ ط§ظ„ظ€ Keyboard Shortcuts ط¨ط¥ط¶ط§ظپط© ط§ط®طھطµط§ط± ظ„ط¥ظ†ط´ط§ط، Frame (ظ…ط«ظ„ط§ظ‹ `A` ط£ظˆ `F` ط­ط³ط¨ ظ…ط§ ظٹطھظ‚ط±ط± ط¨ط¹ط¯ ط­ظ„ طھط¶ط§ط±ط¨ P0-1).

---

## Phase 2 â€” Group & Multi-select Transform

**ط§ظ„ظ‡ط¯ظپ:** ط£ظٹ طھط­ط¯ظٹط¯ (ظ…طھط¹ط¯ط¯ ط£ظˆ Group) ط¹ظ†ط¯ظ‡ bounding box ظˆط§ط­ط¯ ظ‚ط§ط¨ظ„ ظ„ظ€ move/resize/rotate/scale ظƒظˆط­ط¯ط©.

### Task P2-1 â€” `selectedIds` ط¨ط¯ظ„ `selectedId`

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ظƒظ„ ظ…ظƒط§ظ† ظپظ‰ ط§ظ„ظƒظˆط¯ ط¨ظٹظ‚ط±ط£/ظٹظƒطھط¨ `state.selectedId` ظٹطھط­ظˆظ„ ظ„ظ€ `state.selectedIds` (array). ط­ط§ظ„ط© "طھط­ط¯ظٹط¯ ظˆط§ط­ط¯" = array ط¨ط¹ظ†طµط± ظˆط§ط­ط¯.
**Acceptance Criteria:** ظƒظ„ ط§ظ„طھظپط§ط¹ظ„ط§طھ ط§ظ„ظ‚ط¯ظٹظ…ط© (طھط­ط¯ظٹط¯طŒ ط­ط°ظپطŒ ظ†ط³ط®) ط´ط؛ط§ظ„ط© ط¨ط¯ظˆظ† طھط؛ظٹظٹط± ط³ظ„ظˆظƒ ط¸ط§ظ‡ط±ظٹ ظ„ظˆ ط§ظ„طھط­ط¯ظٹط¯ ط¹ظ†طµط± ظˆط§ط­ط¯.
**ط§ظ„ط­ط¬ظ…:** M

### Task P2-2 â€” `getSelectionBounds(ids)`

**ط§ظ„ظ…ط·ظ„ظˆط¨:** function طھط­ط³ط¨ bounding box (x, y, width, height) ظ…ط­ظٹط· ط¨ظƒظ„ ط§ظ„ظ€ layers ط§ظ„ظ…ط­ط¯ط¯ط©طŒ ط¨ط­ط³ط§ط¨ طھط£ط«ظٹط± ط§ظ„ظ€ rotation ط¨طھط§ط¹ ظƒظ„ ط¹ظ†طµط± (axis-aligned bounding box ط­ظˆظ„ ط§ظ„طµظ†ط¯ظˆظ‚ ط§ظ„ظ…ظڈط¯ظˆظژظ‘ط±).
**Acceptance Criteria:** طھط­ط¯ظٹط¯ ط¹ظ†طµط±ظٹظ† ظپظ‰ ط£ظ…ط§ظƒظ† ظ…ط®طھظ„ظپط© ظٹط·ظ„ط¹ طµظ†ط¯ظˆظ‚ ظˆط§ط­ط¯ ظٹط­ظٹط· ط¨ط§ظ„ط§طھظ†ظٹظ† ط¨ط¯ظ‚ط©.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P2-1

### Task P2-3 â€” Transform Propagation Algorithm

**ط§ظ„ظ…ط·ظ„ظˆط¨:** طھط·ط¨ظٹظ‚ ط§ظ„طھط­ظˆظٹظ„ ط¹ظ„ظ‰ ط§ظ„طµظ†ط¯ظˆظ‚ ط§ظ„ظƒظ„ظٹ ط¨ط­ظٹط« ظٹظ†طھط´ط± ظ†ط³ط¨ظٹظ‹ط§ ط¹ظ„ظ‰ ظƒظ„ child:

- **Move:** delta ظˆط§ط­ط¯ (خ”x, خ”y) ظٹظڈط¶ط§ظپ ظ„ظƒظ„ child.
- **Resize:** `scaleX = newW/oldW`, `scaleY = newH/oldH` طھظڈط·ط¨ظ‘ظ‚ ط¹ظ„ظ‰ `x, y, width, height` ظ„ظƒظ„ child ظ†ط³ط¨ط©ظ‹ ظ„ط±ظƒظ† ط§ظ„طµظ†ط¯ظˆظ‚ ط§ظ„ظƒظ„ظٹ.
- **Rotate:** ط§ظ„ط¯ظˆط±ط§ظ† ط­ظˆظ„ **ظ…ط±ظƒط² ط§ظ„طµظ†ط¯ظˆظ‚ ط§ظ„ظƒظ„ظٹ** (ظ…ط´ ظ…ط±ظƒط² ظƒظ„ layer ظ„ظˆط­ط¯ظ‡) â€” ظ„ط§ط²ظ… matrix transform ظ„ط¥ط¹ط§ط¯ط© ط­ط³ط§ط¨ ظ…ظˆط¶ط¹ ظƒظ„ child ط­ظˆظ„ ظ†ظ‚ط·ط© ط§ظ„ط¯ظˆط±ط§ظ† ط§ظ„ظ…ط´طھط±ظƒط©.
**Acceptance Criteria:** طھط­ط¯ظٹط¯ 3 layers ظ…ط®طھظ„ظپط© ط§ظ„ط­ط¬ظ… ظˆط§ظ„ظ…ظˆط¶ط¹طŒ طھظƒط¨ظٹط± ط§ظ„طµظ†ط¯ظˆظ‚ ط§ظ„ظ…ظˆط­ظ‘ط¯ 150%طŒ ظƒظ„ ط§ظ„ظ€ layers طھظƒط¨ط± ط¨ظ†ظپط³ ط§ظ„ظ†ط³ط¨ط© ظˆطھط­ط§ظپط¸ ط¹ظ„ظ‰ ظ…ظˆط§ط¶ط¹ظ‡ط§ ط§ظ„ظ†ط³ط¨ظٹط© ظ„ط¨ط¹ط¶. طھط¯ظˆظٹط± ط§ظ„طµظ†ط¯ظˆظ‚ 45آ° ظٹط¯ظˆظ‘ط± ط§ظ„ظƒظ„ ط­ظˆظ„ ظ†ظپط³ ط§ظ„ظ…ط±ظƒط².
**ط§ظ„ط­ط¬ظ…:** L
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P2-2

### Task P2-4 â€” Group ظƒظ€ ط¹ظ„ط§ظ‚ط© ظ…ظ†ط·ظ‚ظٹط© ظ„ط§ ط¨ظٹط§ظ†ط§طھ ظ…ط­ط³ظˆط¨ط©

**ط§ظ„ظ…ط·ظ„ظˆط¨:** `Group` (`Ctrl+G`) طھظڈظ†ظپظژظ‘ط° ط¨ط¥ط¶ط§ظپط© `groupId` ظ…ط´طھط±ظƒ ط¹ظ„ظ‰ ط§ظ„ظ€ layers ط§ظ„ظ…ط­ط¯ط¯ط©. **ظ„ط§ ظٹظڈط®ط²ظژظ‘ظ†** ط£ظٹ x/y/width/height/rotate ط®ط§طµ ط¨ط§ظ„ظ€ Group â€” ط¨ظٹط§ظ†ط§طھظ‡ ط§ظ„ظ‡ظ†ط¯ط³ظٹط© = ظ†ظپط³ `getSelectionBounds()` ط¨طھط§ط¹ P2-2 ظ…ط­ط³ظˆط¨ط© ظ…ظ† children ظˆظ‚طھ ط§ظ„ط­ط§ط¬ط©. ظ‡ط°ط§ طھط·ط¨ظٹظ‚ ظ…ط¨ط§ط´ط± ظ„ظ…ط¨ط¯ط£ SSOT (آ§2.1).
**Acceptance Criteria:** Group ظ…طھط¯ط§ط®ظ„ (Group ط¬ظˆظ‡ Group) ظٹطھط­ط³ط¨ طµط­ recursively. ظپظƒ ط§ظ„طھط¬ظ…ظٹط¹ (`Ctrl+Shift+G`) ظٹظ…ط³ط­ `groupId` ط¨ط¯ظˆظ† ط£ظٹ طھط£ط«ظٹط± ط¹ظ„ظ‰ ظ…ظˆط§ط¶ط¹ ط§ظ„ظ€ children.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P2-3

### Task P2-5 â€” Opacity ط¹ظ„ظ‰ ظ…ط³طھظˆظ‰ ط§ظ„ظ€ Group

**ط§ظ„ظ…ط·ظ„ظˆط¨:** Group (ظپظ‚ط·) ظٹظƒطھط³ط¨ ط®ط§طµظٹط© `opacity` ط®ط§طµط© ط¨ظٹظ‡ (ظ…ط­ط³ظˆط¨ط© ظƒظ€ multiply ظ…ط¹ opacity ظƒظ„ child ظˆظ‚طھ ط§ظ„ط±ظ†ط¯ط±طŒ ظ…ط´ ظ…ط®ط²ظ‘ظ†ط© ط¹ظ„ظ‰ ط§ظ„ظ€ children). **ط¨ط¯ظˆظ†** Fill/Stroke/Radius â€” ط¯ظˆظ„ ظپط¶ظ„ظˆط§ â‌Œ ظ„ظ„ظ€ Group ط²ظٹ ط§ظ„ط£طµظ„طŒ ظ„ط£ظ† ط­طھظ‰ ظپظٹط¬ظ…ط§ ط§ظ„ظ€ Group (ظ…ط´ ط§ظ„ظ€ Frame) ظ…ط§ظ„ظˆط´ fill ط®ط§طµ ط¨ظٹظ‡.
**Acceptance Criteria:** طھط؛ظٹظٹط± opacity ط§ظ„ظ€ Group ظٹط£ط«ط± ط¨طµط±ظٹظ‹ط§ ط¹ظ„ظ‰ ظƒظ„ children ظƒظˆط­ط¯ط© ط´ظپط§ظپط© ظˆط§ط­ط¯ط©طŒ ظ…ط´ ظƒظ„ child ظٹظ‚ظ„ opacity ط¨ط´ظƒظ„ ظ…ظ†ظپطµظ„ ظٹط¨ظٹظ† ط§ظ„طھط¯ط§ط®ظ„ط§طھ طھط­طھ ط¨ط¹ط¶.
**ط§ظ„ط­ط¬ظ…:** S
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P2-4

### Task P2-6 â€” Multi-select Right Panel (ط­ط§ظ„ط© ط¬ط¯ظٹط¯ط© ظپظ‰ `LAYER_CONTROLS.md`)

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط­ط§ظ„ط© ط¬ط¯ظٹط¯ط© ظ„ظ„ظ€ panel (ط­ط§ظ„ط© â‘¤) طھط¸ظ‡ط± ظ„ظ…ط§ `selectedIds.length > 1`: طھط¹ط±ط¶ ط¨ط³ ط§ظ„ط®طµط§ط¦طµ **ط§ظ„ظ…ط´طھط±ظƒط©** ط¨ظٹظ† ظƒظ„ ط§ظ„ط¹ظ†ط§طµط± ط§ظ„ظ…ط­ط¯ط¯ط© (ط¨ط§ط³طھط®ط¯ط§ظ… `getLayerCapabilities()` ظ…ظ† Phase 3 â€” **ظ‡ط°ظ‡ ط§ظ„ظ€ Task ظپط¹ظ„ظٹظ‹ط§ ظ…ظڈط¹ظ„ظ‘ظ‚ط© ط¹ظ„ظ‰ ط¥ظ†ظ‡ط§ط، ط§ظ„ظ€ capability function ظپظ‰ P3-1 ط§ظ„ط£ظˆظ„**). ط£ظٹ ط®ط§طµظٹط© ظ…ط®طھظ„ظپط© ط§ظ„ظ‚ظٹظ…ط© ط¨ظٹظ† ط§ظ„ط¹ظ†ط§طµط± طھط¸ظ‡ط± ط¨ط­ط§ظ„ط© "Mixed" ط¨ط¯ظ„ ظ‚ظٹظ…ط© ظˆظ‡ظ…ظٹط©.
**Acceptance Criteria:** طھط­ط¯ظٹط¯ Text + Shape ظ…ط¹ظ‹ط§ ظٹط¹ط±ط¶ ط¨ط³ TRANSFORM + APPEARANCE ط§ظ„ظ…ط´طھط±ظƒط©طŒ ظˆظ…ظپظٹط´ TYPOGRAPHY (ط®ط§طµط© ط¨ط§ظ„ظ†طµ ط¨ط³) ط¸ط§ظ‡ط±ط©.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P2-3, **ظˆ** P3-1 (طھط¨ط¹ظٹط© ظ…طھظ‚ط§ط·ط¹ط© ط¨ظٹظ† Phase 2 ظˆ 3 â€” ظ„ط§ط²ظ… طھظڈظ†ظپظژظ‘ط° ط¨ط¹ط¯ ط§ظ„ط§طھظ†ظٹظ†)

### طھط­ط¯ظٹط« `LAYER_CONTROLS.md` ط§ظ„ظ…ط·ظ„ظˆط¨ ط¨ط¹ط¯ Phase 2

- طھط­ط¯ظٹط« طµظپ Group ط¨ط§ظ„ظƒط§ظ…ظ„ ظپظ‰ ط§ظ„ظ€ Matrix: Transform âœ… (ظ…ط­ط³ظˆط¨)طŒ Opacity âœ…طŒ ط¨ط§ظ‚ظٹ ط§ظ„ط£ط¹ظ…ط¯ط© â‌Œ ظƒظ…ط§ ظ‡ظٹ.
- ط¥ط¶ط§ظپط© "ط­ط§ظ„ط© â‘¤: طھط­ط¯ظٹط¯ ظ…طھط¹ط¯ط¯" ظپظ‰ ظ‚ط³ظ… Right Panel Controls.
- طھظˆط«ظٹظ‚ `getSelectionBounds()` ظˆ transform propagation algorithm ظپظ‰ ظ‚ط³ظ… Canvas Logic.

---

## Phase 3 â€” Capability System + ط¥ظ†ظ‡ط§ط، طھظ†ظپظٹط° Shape/Group

**ط§ظ„ظ‡ط¯ظپ:** ط­ظ„ ظ…ط´ظƒظ„ط© "ط¨ط¹ط¶ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ ط؛ظٹط± ظ…ظ†ط·ظ‚ظٹط©" ط¨ط´ظƒظ„ ط¨ظ†ظٹظˆظٹ ط¯ط§ط¦ظ…طŒ ظˆطھظپط¹ظٹظ„ Shape/Group ظپط¹ظ„ظٹظ‹ط§ ظƒط£ظ†ظˆط§ط¹ Layer ظƒط§ظ…ظ„ط© (ظ…ط´ ط¨ط³ ظ…ظˆطµظˆظپط© ظپظ‰ ط§ظ„طھظˆط«ظٹظ‚).

### Task P3-1 â€” `getLayerCapabilities(layer)`

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط§ط³طھط¨ط¯ط§ظ„ ط£ظٹ ظƒظˆط¯ ط¨ظٹظ‚ط±ط£ ظ…ظ† ط¬ط¯ظˆظ„ ط«ط§ط¨طھ (ظ„ظˆ ظ…ظˆط¬ظˆط¯ ظپط¹ظ„ظٹظ‹ط§ ظپظ‰ ط§ظ„ظƒظˆط¯ ط§ظ„ط­ط§ظ„ظٹ) ط¨ظ€ function ظˆط§ط­ط¯ط©:

```javascript
function getLayerCapabilities(layer) {
  // طھط±ط¬ط¹ object: { fill: bool, cornerRadius: bool, perCornerRadius: bool,
  //                 strokeWidth: bool, cropMode: bool, resizeHandleStyle: '8-point'|'endpoints', ... }
  // ط§ظ„ظ‚ط±ط§ط± ظٹظڈط¨ظ†ظ‰ ط¹ظ„ظ‰ layer.kind + layer.shapeType ظ…ط¹ظ‹ط§طŒ ط­ط³ط¨ ط¬ط¯ظˆظ„ P0-2
}
```

**Acceptance Criteria:** ظƒظ„ Task ظ…ظ† P0-2 (ط§ظ„ط¬ط¯ظˆظ„ ط§ظ„ظ…ظڈطµط­ظژظ‘ط­) ظ…ظ†ط¹ظƒط³ط© 100% ظپظ‰ ظ…ظ†ط·ظ‚ ط§ظ„ظ€ function ط¯ظٹ. ط£ظٹ control ظپظ‰ ط§ظ„ظ€ panel ط¨ظٹطھط­ط¯ط¯ ط¸ظ‡ظˆط±ظ‡ ظ…ظ† ظ†طھظٹط¬ط© ظ‡ط°ظ‡ ط§ظ„ظ€ function ظپظ‚ط· â€” ظ…ظپظٹط´ `if` ظ…طھظپط±ظ‚ط© ظپظ‰ ط£ظ…ط§ظƒظ† ظ…ط®طھظ„ظپط© ظ…ظ† ط§ظ„ظƒظˆط¯ ط¨طھط§ط®ط¯ ط§ظ„ظ‚ط±ط§ط± ط¨ظ†ظپط³ظ‡ط§.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P0-2, P0-3

### Task P3-2 â€” طھظپط¹ظٹظ„ Shape layer ط¨ط§ظ„ظƒط§ظ…ظ„ (4 ط£ظ†ظˆط§ط¹)

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط§ظ„طھط£ظƒط¯ ظƒظ„ `shapeType` (rectangle/circle/triangle/line) ط´ط؛ظ‘ط§ظ„ ظپط¹ظ„ظٹظ‹ط§ ط¨ظ…ظ†ط·ظ‚ظ‡ ط§ظ„ط®ط§طµ:

- `rectangle`: fill + master radius + per-corner radius + 8-point handles.
- `circle`: fill + 8-point handlesطŒ **ط¨ط¯ظˆظ†** ط£ظٹ radius control.
- `triangle`: fill + **vertex radius ظˆط§ط­ط¯** (ظ…ط´ TL/TR/BL/BR) + 8-point handles.
- `line`: **ط¨ط¯ظˆظ†** fillطŒ ظپظ‚ط· stroke (width + color) + **2 endpoint handles** ط¨ط¯ظ„ ط§ظ„ظ€ 8 ظ†ظ‚ط§ط·.
**Acceptance Criteria:** ظƒظ„ ط´ظƒظ„ ظ…ظ† ط§ظ„ط£ط±ط¨ط¹ط© ظٹط·ظ„ط¹ ظپط¹ظ„ظٹظ‹ط§ ط¹ظ„ظ‰ ط§ظ„ظƒط§ظ†ظپط§ط³ ط¨ط³ظ„ظˆظƒ resize ظ…ط®طھظ„ظپ ط­ط³ط¨ ظ†ظˆط¹ظ‡ (ط§ظ„ظ…ط³طھط·ظٹظ„ ط¨ظ€ 8 ظ†ظ‚ط§ط·طŒ ط§ظ„ط®ط· ط¨ظ†ظ‚ط·طھظٹظ†).
**ط§ظ„ط­ط¬ظ…:** L
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P3-1

### Task P3-3 â€” Text Background/Outline ط­ط³ط¨ ظ‚ط±ط§ط± P0-3

**ط§ظ„ظ…ط·ظ„ظˆط¨:** طھظ†ظپظٹط° section "Background" ظپظ‰ panel ط§ظ„ظ†طµ (ظ…ظ†ظپطµظ„ط© ط¹ظ† Text Color)طŒ ظˆط±ط¨ط·ظ‡ط§ ط¨ظ€ `cornerRadius`/`perCornerRadius` (ظ†ظپط³ ظ…ظ†ط·ظ‚ ط§ظ„ظ€ rectangle). طھظ†ظپظٹط° ط£ظˆ ط­ط°ظپ Text Outline ط­ط³ط¨ ط§ظ„ظ‚ط±ط§ط± ط§ظ„ظ…ظƒطھظˆط¨ ظپظ‰ P0-3.
**Acceptance Criteria:** ط§ظ„ظ€ mockup ط§ظ„ظ…ظˆطµظˆظپ ظپظ‰ `LAYER_CONTROLS.md` ظ„ط­ط§ظ„ط© â‘¢ (Text Layer) ط¨ظ‚ظ‰ ظ…ط·ط§ط¨ظ‚ 100% ظ„ظ„طھظ†ظپظٹط° ط§ظ„ظپط¹ظ„ظٹ â€” ظ…ظپظٹط´ ظپط±ظ‚ ط¨ظٹظ† ط§ظ„طھظˆط«ظٹظ‚ ظˆط§ظ„ظƒظˆط¯.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P0-3, P3-1

### Task P3-4 â€” ط­ط°ظپ ط§ط²ط¯ظˆط§ط¬ظٹط© Shadow Preset ظ…ظ‚ط§ط¨ظ„ Effects

**ط§ظ„ظ…ط·ظ„ظˆط¨ (ط­ط³ط¨ ط§ظ„ظ‚ط±ط§ط± ط§ظ„ظ…ظ‚طھط±ط­ ظپظ‰ ط§ظ„ظ…ط±ط§ط¬ط¹ط© ط§ظ„ط³ط§ط¨ظ‚ط©):** ط­ط°ظپ dropdown ط§ظ„ظ€ "Shadow (none/sm/md/lg/xl)" ط§ظ„ظ…ط³طھظ‚ظ„ طھط­طھ APPEARANCE. ط§ظ„ظ€ Drop Shadow effect (طھط­طھ EFFECTS) ظٹظƒطھط³ط¨ طµظپظ‘ ظ…ظ† ط§ظ„ظ€ preset chips (none/sm/md/lg/xl) ظپظˆظ‚ ظ‚ظٹظ… X/Y/Blur/Color ط§ظ„ظ…ط®طµطµط© â€” ط§ط®طھظٹط§ط± preset ط¨ظٹظ€`populate` ظ†ظپط³ ط§ظ„ظ‚ظٹظ… ط¯ظٹ. **ظ…طµط¯ط± ط¨ظٹط§ظ†ط§طھ ظˆط§ط­ط¯** ط¨ط¯ظ„ ط§طھظ†ظٹظ†.
**Acceptance Criteria:** طھط؛ظٹظٹط± ط§ظ„ظ€ preset ظٹط­ط¯ظ‘ط« X/Y/Blur/Color ظ…ط¨ط§ط´ط±ط© ظˆطھظپطھط­ ط§ظ„ظ‚ظٹظ… ط¯ظٹ ظ„ظ„طھط¹ط¯ظٹظ„ ط§ظ„ظٹط¯ظˆظٹ ط¨ط¹ط¯ ظƒط°ط§ (ظ†ظپط³ ظپظ„ط³ظپط© ظƒظ„ design tool ظ…ط¹ط±ظˆظپ).
**ط§ظ„ط­ط¬ظ…:** S
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P3-1

### طھط­ط¯ظٹط« `LAYER_CONTROLS.md` ط§ظ„ظ…ط·ظ„ظˆط¨ ط¨ط¹ط¯ Phase 3

- ط§ط³طھط¨ط¯ط§ظ„ ط§ظ„ظ€ Property Applicability Matrix ط¨ط§ظ„ظƒط§ظ…ظ„ ط¨ط§ظ„ط¬ط¯ظˆظ„ ط§ظ„ط¬ط¯ظٹط¯ per-shapeType ظ…ظ† P0-2 (ظ…ط¹ ط§ظ„طھط·ط¨ظٹظ‚ ط§ظ„ظپط¹ظ„ظٹ ظ…ط´ ط§ظ„ظˆطµظپ ط¨ط³).
- طھط­ط¯ظٹط« mockup ط­ط§ظ„ط© â‘، ظˆâ‘¢ ط¨ط§ظ„ظ€ sections ط§ظ„طµط­ظٹط­ط© (Background ظ„ظ„ظ†طµطŒ Vertex Radius ظ„ظ„ظ…ط«ظ„ط«طŒ ط¥ظ„ط®).
- طھظˆط«ظٹظ‚ `getLayerCapabilities()` ظƒظ…طµط¯ط± ظˆط­ظٹط¯ ظ„ظ„ط­ظ‚ظٹظ‚ط© ظپظ‰ ظ‚ط³ظ… Canvas Logic.

---

## Phase 4 â€” Snapping, Smart Guides, Align & Distribute

**ط§ظ„ظ‡ط¯ظپ:** طھط­ظˆظٹظ„ "snap-to-default" ط§ظ„ط­ط§ظ„ظٹ ظ„ظ†ط¸ط§ظ… ظ…ط­ط§ط°ط§ط© ط­ظ‚ظٹظ‚ظٹ ط²ظٹ ظپظٹط¬ظ…ط§.

### Task P4-1 â€” Snap Targets Detection

**ط§ظ„ظ…ط·ظ„ظˆط¨:** ط£ط«ظ†ط§ط، drag/resize ظ„ط£ظٹ layer ط£ظˆ selectionطŒ ظپط­طµ: ط­ظˆط§ظپ ظˆظ…ط±ظƒط² ظƒظ„ layer طھط§ظ†ظٹ ظپظ‰ ظ†ظپط³ ط§ظ„ظ€ Frame + ط­ظˆط§ظپ ظˆظ…ط±ظƒط² ط§ظ„ظ€ Frame ظ†ظپط³ظ‡. ظ„ظˆ ط£ظٹ ط­ط§ظپط© ظ‚ط±ظٹط¨ط© ط¶ظ…ظ† threshold (ظ…ظ‚طھط±ط­: 4-6px ظپظ‰ screen-spaceطŒ ظٹط¹ظ†ظٹ `threshold / viewport.zoom` ظپظ‰ ط§ظ„ط¥ط­ط¯ط§ط«ظٹط§طھ ط§ظ„ط­ظ‚ظٹظ‚ظٹط©) â€” ظٹط¸ظ‡ط± ط®ط· ط¯ظ„ظٹظ„ ط±ظپظٹط¹ (smart guide) ظˆظٹطھظ… ط§ظ„ظ€ snap ط¨ط§ظ„ط¶ط¨ط· ط¹ظ„ظ‰ ط§ظ„ظ‚ظٹظ…ط©.
**Acceptance Criteria:** ط³ط­ط¨ layer ظ‚ط±ظٹط¨ ظ…ظ† ط­ط§ظپط© layer طھط§ظ†ظٹ ظٹط¸ظ‡ط± ط®ط· ظˆظٹظ€snap ط¹ظ„ظٹظ‡ طھظ„ظ‚ط§ط¦ظٹظ‹ط§طŒ ظˆظٹط®طھظپظٹ ط§ظ„ط®ط· ط¹ظ†ط¯ ط§ظ„ط¥ظپط±ط§ط¬ ط¹ظ† ط§ظ„ظ…ط§ظˆط³.
**ط§ظ„ط­ط¬ظ…:** L
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** Phase 1 (ط­ط¯ظˆط¯ Frame)طŒ Phase 2 (bounding box ط§ظ„طھط­ط¯ظٹط¯)

### Task P4-2 â€” Align Toolbar

**ط§ظ„ظ…ط·ظ„ظˆط¨:** Toolbar ظٹط¸ظ‡ط± طھظ„ظ‚ط§ط¦ظٹظ‹ط§ ظ„ظ…ط§ `selectedIds.length > 1`: Align Left/CenterH/RightطŒ Align Top/CenterV/Bottom. ط§ظ„ط­ط³ط§ط¨ ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰ `getSelectionBounds()` ظ…ظ† P2-2 ظƒظ…ط±ط¬ط¹.
**Acceptance Criteria:** ظ…ط­ط§ط°ط§ط© 3 layers ظ„ظ„ظٹط³ط§ط± طھط¬ط¹ظ„ ظƒظ„ `x` ط¨طھط§ط¹ظ‡ظ… = ط£طµط؛ط± `x` ظپظ‰ ط§ظ„ظ…ط¬ظ…ظˆط¹ط©طŒ ط¨ط¯ظˆظ† طھط؛ظٹظٹط± `y`.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P2-2

### Task P4-3 â€” Distribute Toolbar

**ط§ظ„ظ…ط·ظ„ظˆط¨:** Distribute Horizontal/Vertical â€” طھظˆط²ظٹط¹ ط§ظ„ظ…ط³ط§ظپط§طھ ط¨ط§ظ„طھط³ط§ظˆظٹ ط¨ظٹظ† ط£ظƒط«ط± ظ…ظ† layer ظ…ط­ط¯ط¯ (3 ط£ظˆ ط£ظƒطھط±).
**Acceptance Criteria:** طھظˆط²ظٹط¹ 4 layers ط£ظپظ‚ظٹظ‹ط§ ظٹط¬ط¹ظ„ ط§ظ„ظ…ط³ط§ظپط© ط¨ظٹظ† ظƒظ„ ط§طھظ†ظٹظ† ظ…طھطھط§ظ„ظٹظٹظ† ظ…طھط³ط§ظˆظٹط©.
**ط§ظ„ط­ط¬ظ…:** M
**ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰:** P4-2

### طھط­ط¯ظٹط« `LAYER_CONTROLS.md` ط§ظ„ظ…ط·ظ„ظˆط¨ ط¨ط¹ط¯ Phase 4

- ط¥ط¶ط§ظپط© ظ‚ط³ظ… "Snapping & Alignment" ط¬ط¯ظٹط¯ طھط­طھ Canvas Logic.
- ط¥ط¶ط§ظپط© ط§ظ„ظ€ Align/Distribute toolbar ظ„ظˆطµظپ ط§ظ„ظˆط§ط¬ظ‡ط©طŒ ظˆط±ط¨ط·ظ‡ط§ ظپظ‰ Context Menu ط£ظٹط¶ظ‹ط§.

---

## Phase 5 â€” Modifier Keys + Marquee + Drill-into-Group

**ط§ظ„ظ‡ط¯ظپ:** طµظ‚ظ„ ط§ظ„طھظپط§ط¹ظ„ ط§ظ„ظٹط¯ظˆظٹ ظ„ظٹط·ط§ط¨ظ‚ طھظˆظ‚ط¹ط§طھ ظ…ط³طھط®ط¯ظ… ظپظٹط¬ظ…ط§.

| Task | ط§ظ„ظ…ظپطھط§ط­/ط§ظ„ظپط¹ظ„ | ط§ظ„ظ†طھظٹط¬ط© | ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰ |
|---|---|---|---|
| P5-1 | `Shift` ط£ط«ظ†ط§ط، resize | طھط«ط¨ظٹطھ aspect ratio ظ…ط¤ظ‚طھ (ط؛ظٹط± ط§ظ„ظ‚ظپظ„ ط§ظ„ط¯ط§ط¦ظ… ط¨ط§ظ„ط£ظٹظ‚ظˆظ†ط©) | P3-1 |
| P5-2 | `Alt` ط£ط«ظ†ط§ط، resize | Resize ظ…ظ† ط§ظ„ظ…ظ†طھطµظپ (ظ…ط±ط§ظٹط§ ط¹ظ„ظ‰ ط§ظ„ط¬ط§ظ†ط¨ ط§ظ„طھط§ظ†ظٹ) | P3-1 |
| P5-3 | `Shift` ط£ط«ظ†ط§ط، rotate | Snap ظƒظ„ 15آ° | P2-3 |
| P5-4 | `Alt + Drag` | Duplicate-drag (ظ†ط³ط® ظ…ط¹ ط§ظ„ط³ط­ط¨طŒ ط§ظ„ط£طµظ„ ظٹظپط¶ظ„ ظپظ‰ ظ…ظƒط§ظ†ظ‡) | P2-1 |
| P5-5 | Drag ط¹ظ„ظ‰ ظپط¶ط§ط، ظپط§ط¶ظٹ ط¨ط§ظ„ظ€ Frame/Workspace | **Marquee select** â€” ط£ظٹ layer ظ…طھظ‚ط§ط·ط¹ ظ…ط¹ ط§ظ„ظ…ط³طھط·ظٹظ„ (ط؛ظٹط± locked/hidden) | P2-1, Phase 1 |
| P5-6 | `Shift` + Marquee | ط¥ط¶ط§ظپط© ظ„ظ„طھط­ط¯ظٹط¯ ط§ظ„ط­ط§ظ„ظٹ ط¨ط¯ظ„ ط§ظ„ط§ط³طھط¨ط¯ط§ظ„ | P5-5 |
| P5-7 | Click ط¹ظ„ظ‰ Group | طھط­ط¯ظٹط¯ ط§ظ„ظ€ Group ظƒطµظ†ط¯ظˆظ‚ ظˆط§ط­ط¯ | P2-4 |
| P5-8 | Double-click ط¹ظ„ظ‰ ط¹ظ†طµط± ط¬ظˆظ‡ Group | "ط¯ط®ظˆظ„" ط§ظ„ظ…ط¬ظ…ظˆط¹ط© ظˆطھط­ط¯ظٹط¯ ط§ظ„ط¹ظ†طµط± ط§ظ„ظپط±ط¯ظٹ ط¨ط¯ظˆظ† ظپظƒ طھط¬ظ…ظٹط¹ | P2-4 |
| P5-9 | `Escape` | ظٹط·ظ„ط¹ ظ…ط³طھظˆظ‰ ظˆط§ط­ط¯ ظ„ظ„ط£ط¹ظ„ظ‰ ظپظ‰ ط§ظ„طھط­ط¯ظٹط¯ (child â†’ group) ظ‚ط¨ظ„ ط§ظ„ظ€ deselect ط§ظ„ظƒط§ظ…ظ„ | P5-8 |
| P5-10 | `Shift+2` (ظ…ظ‚طھط±ط­) | Zoom to Selection | P2-2 |

**Acceptance Criteria ط§ظ„ط¹ط§ظ… ظ„ظ„ظ€ Phase:** ظƒظ„ طµظپ ظپظ‰ ط§ظ„ط¬ط¯ظˆظ„ ظ„ظ‡ ط§ط®طھط¨ط§ط± ظٹط¯ظˆظٹ ظ…ط³طھظ‚ظ„ ظ‚ط¨ظ„ ط§ظ„ظ‚ظپظ„ â€” ط§ظ†ط¸ط± آ§6 Checklist.
**ط§ظ„ط­ط¬ظ… ط§ظ„ظƒظ„ظٹ:** L (ظ‚ط§ط¨ظ„ط© ظ„ظ„طھظˆط²ظٹط¹ â€” ظƒظ„ طµظپ Task ظ…ط³طھظ‚ظ„ط© ط¹ظ† ط§ظ„طھط§ظ†ظٹط© طھظ‚ط±ظٹط¨ظ‹ط§طŒ ط¥ظ„ط§ P5-6/P5-9 ط§ظ„ظ…ط¹طھظ…ط¯ط© ط¹ظ„ظ‰ P5-5/P5-8)

### طھط­ط¯ظٹط« `LAYER_CONTROLS.md` ط§ظ„ظ…ط·ظ„ظˆط¨ ط¨ط¹ط¯ Phase 5

- طھط­ط¯ظٹط« ط¬ط¯ظˆظ„ "On-Canvas Interactions" ظˆ"Keyboard Shortcuts" ط¨ظƒظ„ ط§ظ„طµظپظˆظپ ط§ظ„ط¬ط¯ظٹط¯ط©.

---

## Phase 6 (ط§ط®طھظٹط§ط±ظٹ / Stretch) â€” طھظˆط³ظٹط¹ ط£ظ†ظˆط§ط¹ Shape/Vector

**ط§ظ„ظ‡ط¯ظپ:** ط­ظ„ ط´ظƒظˆظ‰ "ظƒظ„ ط´ظٹط، طµظˆط±ط© ط£ظˆ ظ†طµ" ط¨ط´ظƒظ„ ط¬ط°ط±ظٹطŒ ط¨ط¥ط¶ط§ظپط© ط£ط¯ظˆط§طھ طھطµظ…ظٹظ… ط­ظ‚ظٹظ‚ظٹط©. **ظ‡ط°ظ‡ Phase ط؛ظٹط± ظ…ط­ط³ظˆظ…ط© ط§ظ„ط¬ط¯ظˆظ„ط© â€” طھظڈط¨ط¯ط£ ظپظ‚ط· ط¨ط¹ط¯ ط§ط³طھظ‚ط±ط§ط± Phase 0-5.**

| Task | ط§ظ„ظˆطµظپ | ظ…ظ„ط§ط­ط¸ط© |
|---|---|---|
| P6-1 | ظپطµظ„ `ellipse` ط¹ظ† `circle` (ظ†ط³ط¨ط© ط¹ط±ط¶/ط§ط±طھظپط§ط¹ ط؛ظٹط± 1:1) | ط¨ط³ظٹط· ظ†ط³ط¨ظٹظ‹ط§طŒ ظٹط¹طھظ…ط¯ ط¹ظ„ظ‰ P3-1 |
| P6-2 | `polygon` (ط¹ط¯ط¯ ط£ط¶ظ„ط§ط¹ ظ…طھط؛ظٹظ‘ط±) | ظٹط­طھط§ط¬ UI ظ„ط§ط®طھظٹط§ط± ط¹ط¯ط¯ ط§ظ„ط£ط¶ظ„ط§ط¹ |
| P6-3 | `star` | ظٹط­طھط§ط¬ ظ†ط³ط¨ط© ظ†ظ‚ط·ط© ط¯ط§ط®ظ„ظٹط©/ط®ط§ط±ط¬ظٹط© |
| P6-4 | `arrow` (ط®ط· ط¨ط±ط£ط³ ط³ظ‡ظ…) | ط§ظ…طھط¯ط§ط¯ ظ…ط¨ط§ط´ط± ظ„ظ€ `line` ظ…ظ† P3-2 |
| P6-5 | Pen Tool / Custom Vector Path | **ظ†ط·ط§ظ‚ ظƒط¨ظٹط± ط¬ط¯ظ‹ط§** â€” ظٹط­طھط§ط¬ طھطµظ…ظٹظ… ظ…ظ†ظپطµظ„ ط¨ط§ظ„ظƒط§ظ…ظ„ (SVG path editing, anchor points, bezier handles). ظ„ط§ ظٹظڈظ‚ط¯ظژظ‘ط± ظ‡ظ†ط§طŒ ظٹط­طھط§ط¬ ظ…ط³طھظ†ط¯ Phase ظ…ط³طھظ‚ظ„ ظ„ظˆ طھظ‚ط±ط± ط§ظ„ظ…طھط§ط¨ط¹ط© ظپظٹظ‡. |

---

## 5. ظ…ظ„ط§ط­ط¸ط© ط¹ظ„ظ‰ ط§ظ„ظ€ Backend / ظ‚ط§ط¹ط¯ط© ط§ظ„ط¨ظٹط§ظ†ط§طھ

ظƒظ„ ط§ظ„طھط؛ظٹظٹط±ط§طھ ط£ط¹ظ„ط§ظ‡ طھظ‚ط±ظٹط¨ظ‹ط§ ط¯ط§ط®ظ„ `mockup_drafts.state` (JSON blob) â€” ظٹط¹ظ†ظٹ **ظ„ط§ ط­ط§ط¬ط© ظ„ط£ظٹ Alembic migration** ظپظ‰ ط£ط؛ظ„ط¨ ط§ظ„ظ€ PhasesطŒ ط·ط§ظ„ظ…ط§ ط§ظ„ط§ظ„طھط²ط§ظ… ط¨ظ€ schema_version + upgrader functions (ظ…ط¨ط¯ط£ آ§2.3). ط§ظ„ط§ط³طھط«ظ†ط§ط، ط§ظ„ظˆط­ظٹط¯ ط§ظ„ظ…ط­طھظ…ظ„: ظ„ظˆ Batch Export (P1-6) ط§ط­طھط§ط¬ طھط®ط²ظٹظ† ط³ط¬ظ„ ظ„ظƒظ„ export ظ…ظ†ظپطµظ„ ط¨ط¯ظ„ ط§ظ„ط§ط¹طھظ…ط§ط¯ ط¹ظ„ظ‰ client-side ظپظ‚ط· â€” ظˆظ‚طھظ‡ط§ طھظڈظپطھط­ Task ط¥ط¶ط§ظپظٹط© ظ„طھط¹ط¯ظٹظ„ `app/db/models.py`. ظ„ط§ طھظڈظپطھط±ط¶ ظ‡ط°ظ‡ ط§ظ„ط­ط§ط¬ط© ط§ظ„ط¢ظ†.

---

## 6. Definition of Done â€” ظ‚ط§ط¦ظ…ط© ظ…ط±ط§ط¬ط¹ط© ط¹ط§ظ…ط© ظ„ظƒظ„ Task

ظ‚ط¨ظ„ ط§ط¹طھط¨ط§ط± ط£ظٹ Task ظ…ظ† ط§ظ„ظ‚ط§ط¦ظ…ط© ظپظˆظ‚ "ظ…ظƒطھظ…ظ„ط©":

- [ ] ط§ظ„طھظ†ظپظٹط° ظ…ط·ط§ط¨ظ‚ ظ„ظ„ظ€ Acceptance Criteria ط§ظ„ظ…ظƒطھظˆط¨ط© ظپظ‰ ط§ظ„ظ€ Task ط¨ط¯ظ‚ط©.
- [ ] ظ„ظˆ ط§ظ„ظ€ Task ط؛ظٹظ‘ط±طھ ط´ظƒظ„ `state` â†’ `schema_version` ط§ط±طھظپط¹ + upgrader function ظ…ظƒطھظˆط¨ط© ظˆظ…ظڈط®طھط¨ط±ط© ط¹ظ„ظ‰ draft ظ‚ط¯ظٹظ… ط­ظ‚ظٹظ‚ظٹ.
- [ ] `pytest tests/` ظ„ط³ظ‡ ط¨ظٹط¹ط¯ظ‘ظٹ 12/12 (ط£ظˆ ط£ظƒطھط± ظ„ظˆ ط£ظڈط¶ظٹظپطھ ط§ط®طھط¨ط§ط±ط§طھ ط¬ط¯ظٹط¯ط©) ط¨ط¯ظˆظ† regression.
- [ ] ظ„ظˆ طھط؛ظٹظٹط± UI â†’ screenshot ظ‚ط¨ظ„/ط¨ط¹ط¯ ظپظ‰ ط§ظ„ظ€ PR (ط­ط³ط¨ Contributing convention ط§ظ„ظ…ظˆط¬ظˆط¯ط© ظپظ‰ README ط¨ط§ظ„ظپط¹ظ„).
- [ ] ظ„ظˆ طھط؛ظٹظٹط± ط³ظ„ظˆظƒ (behavior) â†’ test ظٹط¯ظˆظٹ ظ…ظˆطµظˆظپ ط£ظˆ pytest ط¬ط¯ظٹط¯ (ظ†ظپط³ ط§ظ„ظ€ convention ط§ظ„ظ…ظˆط¬ظˆط¯ط©).
- [ ] ظ„ط§ ظٹظˆط¬ط¯ ط£ظٹ control ظپظ‰ ط§ظ„ظ€ Right Panel ط¸ط§ظ‡ط± ط¨ط¯ظˆظ† طھط£ط«ظٹط± ط¨طµط±ظٹ ظپط¹ظ„ظٹ (ظپط­طµ ظٹط¯ظˆظٹ ظ…ظ‚ط§ط¨ظ„ `getLayerCapabilities()`).
- [ ] طھط­ط¯ظٹط« ط§ظ„ظ‚ط³ظ… ط§ظ„ظ…ظ‚ط§ط¨ظ„ ظپظ‰ `LAYER_CONTROLS.md` (ظ…ط°ظƒظˆط± ظپظ‰ ط¢ط®ط± ظƒظ„ Phase ط£ط¹ظ„ط§ظ‡) â€” ط§ظ„طھظˆط«ظٹظ‚ ط¬ط²ط، ظ…ظ† طھط¹ط±ظٹظپ "طھظ…ظ‘طھ ط§ظ„ظ…ظ‡ظ…ط©"طŒ ظ…ط´ ط®ط·ظˆط© ظ„ط§ط­ظ‚ط© ظ…ظ†ظپطµظ„ط©.

---

## 7. طھط±طھظٹط¨ طھظ†ظپظٹط° ظ…ظ‚طھط±ط­ (ظ„ظ„ظ…ط·ظˆظ‘ط± ط§ظ„ظˆط§ط­ط¯طŒ طھط³ظ„ط³ظ„ظٹ)

ظ„ظˆ ط§ظ„ط´ط؛ظ„ ط³ظٹظƒظˆظ† ط¨ظ…ط·ظˆظ‘ط±/Agent ظˆط§ط­ط¯ ط¨ط¯ظˆظ† ظ…ظˆط§ط²ط§ط© ط­ظ‚ظٹظ‚ظٹط©طŒ ط§ظ„طھط±طھظٹط¨ ط§ظ„ط£ظƒط«ط± ط£ظ…ط§ظ†ظ‹ط§ (ظٹظ‚ظ„ظ„ ط¥ط¹ط§ط¯ط© ط§ظ„ط¹ظ…ظ„):

```
P0-1 â†’ P0-2 â†’ P0-3
â†’ P1-1 â†’ P1-2 â†’ P1-3 â†’ P1-4 â†’ P1-5 â†’ P1-6
â†’ P2-1 â†’ P2-2 â†’ P2-3 â†’ P2-4 â†’ P2-5
â†’ P3-1 â†’ P3-2 â†’ P3-3 â†’ P3-4
â†’ P2-6   (ط¯ظ„ظˆظ‚طھظٹ ط¨ط³طŒ ظ„ط£ظ†ظ‡ط§ ظƒط§ظ†طھ ظ…ط¹ظ„ظ‘ظ‚ط© ط¹ظ„ظ‰ P3-1)
â†’ P4-1 â†’ P4-2 â†’ P4-3
â†’ P5-1 â€¦ P5-10
â†’ (Phase 6 ظ„ظˆ طھظ‚ط±ط± ط§ظ„ظ…طھط§ط¨ط¹ط©)
```

ظ‡ط°ط§ ط§ظ„طھط±طھظٹط¨ ط§ظ„طھط³ظ„ط³ظ„ظٹ ظ…ط®طھظ„ظپ ط¨طھط±طھظٹط¨ ط§ظ„ط¸ظ‡ظˆط± ظپظˆظ‚ ظ„ط£ظ†ظ‡ ط¨ظٹط­ظ„ ط§ظ„طھط¨ط¹ظٹط© ط§ظ„ظ…طھظ‚ط§ط·ط¹ط© (P2-6 ظ…ط­طھط§ط¬ط© P3-1) ط¨ط£ظ‚ظ„ ط¥ط¹ط§ط¯ط© ط¹ظ…ظ„ ظ…ظ…ظƒظ†ط©.
`

### DESIGN-framer.md

`markdown
---

version: alpha
name: Framer-design-analysis
description: "A confident dark-canvas builder marketing site that treats the page like a working artboard â€” pure black surfaces, white display type set in GT Walsheim Medium with aggressive negative tracking, and a single confident blue (#0099ff) reserved for hyperlinks and selection states. The page rhythm is broken by oversized vibrant gradient atmosphere panels â€” magenta, violet, orange spotlights â€” that act as living showcase tiles, not decoration. Every CTA is a white pill on dark; every card is a translucent or charcoal surface; every section title pulls letter-spacing tight enough to feel like a poster."

colors:
  primary: "#ffffff"
  on-primary: "#000000"
  accent-blue: "#0099ff"
  ink: "#ffffff"
  ink-muted: "#999999"
  canvas: "#090909"
  surface-1: "#141414"
  surface-2: "#1c1c1c"
  hairline: "#262626"
  hairline-soft: "#1a1a1a"
  inverse-canvas: "#ffffff"
  inverse-ink: "#000000"
  gradient-magenta: "#d44df0"
  gradient-violet: "#6a4cf5"
  gradient-orange: "#ff7a3d"
  gradient-coral: "#ff5577"
  semantic-success: "#22c55e"

typography:
  display-xxl:
    fontFamily: GT Walsheim Framer Medium
    fontSize: 110px
    fontWeight: 500
    lineHeight: 0.85
    letterSpacing: -5.5px
  display-xl:
    fontFamily: GT Walsheim Medium
    fontSize: 85px
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: -4.25px
    fontFeature: ss02
  display-lg:
    fontFamily: GT Walsheim Medium
    fontSize: 62px
    fontWeight: 500
    lineHeight: 1.00
    letterSpacing: -3.1px
    fontFeature: ss02
  display-md:
    fontFamily: GT Walsheim Medium
    fontSize: 32px
    fontWeight: 500
    lineHeight: 1.13
    letterSpacing: -1.0px
  headline:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.20
    letterSpacing: -0.8px
    fontFeature: cv05
  subhead:
    fontFamily: Inter Variable
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1.30
    letterSpacing: -0.01px
    fontFeature: cv11
  body-lg:
    fontFamily: Inter Variable
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.30
    letterSpacing: -0.18px
    fontFeature: cv11
  body:
    fontFamily: Inter Variable
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.30
    letterSpacing: -0.15px
    fontFeature: cv11
  body-sm:
    fontFamily: Inter Variable
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.40
    letterSpacing: -0.14px
    fontFeature: cv11
  caption:
    fontFamily: Inter Variable
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.20
    letterSpacing: -0.13px
    fontFeature: cv11
  micro:
    fontFamily: Inter Variable
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.20
    letterSpacing: -0.12px
    fontFeature: cv11
  button:
    fontFamily: Inter Variable
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.0
    letterSpacing: -0.14px
    fontFeature: cv11

rounded:
  xs: 4px
  sm: 6px
  md: 10px
  lg: 15px
  xl: 20px
  xxl: 30px
  pill: 100px
  full: 9999px

spacing:
  hair: 1px
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 15px
  lg: 20px
  xl: 30px
  xxl: 40px
  section: 96px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 10px 15px
  button-primary-pressed:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
  button-secondary:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 10px 15px
  button-translucent:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.xxl}"
    padding: 8px 14px
  button-icon-circular:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    size: 40px
  pricing-tab-default:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 8px 14px
  pricing-tab-selected:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 8px 14px
  text-input:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 10px 14px
  text-input-focused:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 10px 14px
  pricing-card:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: 24px
  pricing-card-featured:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: 24px
  template-card:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 12px
  gradient-spotlight-card:
    backgroundColor: "{colors.gradient-violet}"
    textColor: "{colors.ink}"
    typography: "{typography.subhead}"
    rounded: "{rounded.xl}"
    padding: 32px
  gradient-spotlight-card-magenta:
    backgroundColor: "{colors.gradient-magenta}"
    textColor: "{colors.ink}"
    typography: "{typography.subhead}"
    rounded: "{rounded.xl}"
    padding: 32px
  gradient-spotlight-card-orange:
    backgroundColor: "{colors.gradient-orange}"
    textColor: "{colors.ink}"
    typography: "{typography.subhead}"
    rounded: "{rounded.xl}"
    padding: 32px
  product-mockup-tile:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: 16px
  feature-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xs}"
  comparison-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xs}"
  top-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xs}"
    height: 56px
  faq-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 24px
  footer:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.xs}"
    padding: 64px 32px
---

## Overview

Framer's marketing canvas is a near-pure black artboard. The dominant surface is `{colors.canvas}` â€” almost pure black with a faint warmth â€” and on top of it sits oversized white display type set in **GT Walsheim Medium** with letter-spacing pulled to extreme negative values (-5.5px on the 110px display, -4.25px on the 85px hero). The page reads like a poster: one assertive statement per band, generous breathing room above and below.

The single accent is `{colors.accent-blue}` â€” used scarcely, mostly for hyperlinks, selection halos, and a subtle blue-tinted shadow ring on focused inputs. The brand chrome itself is monochrome: white pill buttons, charcoal cards, gray secondary text. What makes Framer distinctive is the rhythm break â€” every few sections the page drops in a **vibrant gradient atmosphere card**: a magenta-violet spotlight, a sunset-orange wash, a coral-pink panel. These aren't section backgrounds; they're individual cards arranged in a card grid, each one a small living poster that shows what Framer can produce.

Body type is **Inter Variable**, with Framer leaning hard into Inter's character variants (`cv01`, `cv05`, `cv09`, `cv11`, `ss03`, `ss07`, `dlig`) â€” the result is a body voice that feels custom-tuned, with single-storey "a", straight-leg "l", and tabular figures. There's no light mode on the marketing site; the brand IS dark.

**Key Characteristics:**

- Black-canvas marketing system: `{colors.canvas}` is the surface for hero, body, pricing, FAQ, and footer alike â€” no light interludes.
- Massive negative letter-spacing on display sizes (-5.5px / -4.25px / -3.1px) creates a poster-grade headline cadence.
- White pill (`{components.button-primary}`) is the only primary CTA shape across the site; secondary actions live as charcoal pills (`{components.button-secondary}`) or text links.
- Oversized **gradient spotlight cards** (violet, magenta, orange, coral) act as showcase tiles inside the dark grid; they are individual cards, not section backgrounds.
- Inter Variable with bespoke OpenType character variants (`cv01/05/09/11`, `ss03/ss07`, `dlig`) used everywhere body type appears â€” the typographic voice is unmistakable.
- Border radius scale runs from 4px utility chips up to 100px pills and full circles, with 15â€“20px the default for cards and 30px for atmospheric gradient cards.
- A single chromatic accent `{colors.accent-blue}` reserved for hyperlinks, focus, and selection â€” never decorative.

## Colors

> Source pages: framer.com (home), /ai/, /startups/, /marketplace/templates/nudge/, /gallery/a16z-speedrun-أ—-tonik, /pricing.

### Brand & Accent

- **Pure White** ({colors.primary}): The brand primary surface. Every primary CTA pill, every display headline, every body line on canvas.
- **Sky Blue** ({colors.accent-blue}): The single chromatic accent. Hyperlinks, focused-input rings, and a few selection states. Never used for backgrounds or as a brand fill.

### Surface

- **Canvas** ({colors.canvas}): Default page background â€” near-black with a faint warmth. Footer, pricing, hero, and FAQ all sit on it.
- **Surface 1** ({colors.surface-1}): One step above canvas â€” pricing cards, secondary buttons, mockup tiles.
- **Surface 2** ({colors.surface-2}): Two steps above â€” featured pricing card, hero pill backdrop, selected pricing tab.
- **Hairline** ({colors.hairline}): 1px borders on input groups, comparison-table dividers.
- **Hairline Soft** ({colors.hairline-soft}): Subtler dividers â€” between FAQ rows and footer column rules.
- **Inverse Canvas** ({colors.inverse-canvas}): Pure white â€” used as the surface of light-on-dark pill CTAs and a small set of light-mode template thumbnails embedded in the showcase grid.

### Text

- **Ink** ({colors.ink}): All headline and emphasized body type â€” pure white.
- **Ink Muted** ({colors.ink-muted}): Secondary type â€” gray (#999999) used for meta info, footer columns, comparison-row labels, deselected pricing tabs. Hierarchy on the dark canvas is carried by ink â†’ ink-muted contrast, not by weight changes.

### Semantic

- **Success Green** ({colors.semantic-success}): Pricing comparison-table checkmarks. Glyph fill, not surface.

### Brand Gradient (signature)

- **Gradient Magenta** ({colors.gradient-magenta}): Spotlight card variant.
- **Gradient Violet** ({colors.gradient-violet}): Spotlight card variant â€” most common.
- **Gradient Orange** ({colors.gradient-orange}): Spotlight card variant â€” sunset wash.
- **Gradient Coral** ({colors.gradient-coral}): Spotlight card variant â€” coral/pink.

These four sit as oversized atmospheric tiles inside otherwise monochrome card grids â€” a dark canvas with one or two glowing spotlight cards is a recurring page signature.

## Typography

### Font Family

- **GT Walsheim Framer Medium** / **GT Walsheim Medium** â€” Framer's display typeface. Geometric, slightly humanist, very confident at large sizes with extreme negative tracking. Fallbacks: `GT Walsheim Medium Placeholder` system font.
- **Inter Variable** â€” System body typeface. Used with extensive OpenType character variants: `cv01` (alternate "1"), `cv05` (alternate "g"), `cv09` (alternate "i" / "l"), `cv11` (alternate "0"), `ss03` / `ss07` stylistic sets, `dlig` discretionary ligatures, and `tnum` for numerics in tabular contexts. The result is a body voice that feels bespoke without commissioning a custom face.
- **Inter** â€” Used selectively for `{typography.headline}` (the 22px / 20px tier). The non-variable cut catches small tracking targets that the variable file rounds.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-xxl}` | 110px | 500 | 0.85 | -5.5px | Largest hero headline (home, AI page) |
| `{typography.display-xl}` | 85px | 500 | 0.95 | -4.25px | Section opener headlines |
| `{typography.display-lg}` | 62px | 500 | 1.00 | -3.1px | Sub-section openers |
| `{typography.display-md}` | 32px | 500 | 1.13 | -1.0px | Card titles, smaller display |
| `{typography.headline}` | 22px | 700 | 1.20 | -0.8px | Pricing tier headlines, FAQ category titles |
| `{typography.subhead}` | 24px | 400 | 1.30 | -0.01px | Lead body next to display headlines |
| `{typography.body-lg}` | 18px | 400 | 1.30 | -0.18px | Hero subhead, lead paragraphs |
| `{typography.body}` | 15px | 400 | 1.30 | -0.15px | Default body, card descriptions |
| `{typography.body-sm}` | 14px | 500 | 1.40 | -0.14px | Pricing comparison rows, dense data |
| `{typography.caption}` | 13px | 500 | 1.20 | -0.13px | Eyebrows, footer columns, meta |
| `{typography.micro}` | 12px | 400 | 1.20 | -0.12px | Disclaimer, footnote |
| `{typography.button}` | 14px | 500 | 1.0 | -0.14px | Pill buttons |

### Principles

- **Letter-spacing scales with size, hard.** Display-xxl pulls -5.5px (5% of size); body sticks to about -1% (-0.15px on 15px). The result: posters at the top, comfortable reading at body.
- **OpenType character variants are the brand voice.** Switching off `cv11`, `ss03`, etc. visibly changes the body voice â€” the brand depends on them.
- **Weight stays in a narrow band.** Display sits at 500, body at 400, body-sm/caption at 500. Hierarchy is carried by size + tracking, not by 700/900 ramps.
- **Tight line-heights everywhere.** Even body runs at 1.30 â€” Framer's editorial tone is denser than typical SaaS marketing.

### Note on Font Substitutes

If implementing without GT Walsheim Medium, suitable open-source substitutes include **Mona Sans**, **Geist**, or **Inter** at weight 600â€“700 with manually tightened tracking. Mona Sans's hairline weights at 100â€“300 are particularly close to Framer's cleaner section openers. Inter Variable is open-source â€” keep it as-is and preserve the documented OpenType variants.

## Layout

### Spacing System

- **Base unit**: 5px (Framer uses non-standard 5/10/15/20/30 increments rather than the more common 4/8/16/24).
- **Tokens (front matter)**: `{spacing.hair}` 1px آ· `{spacing.xxs}` 4px آ· `{spacing.xs}` 8px آ· `{spacing.sm}` 12px آ· `{spacing.md}` 15px آ· `{spacing.lg}` 20px آ· `{spacing.xl}` 30px آ· `{spacing.xxl}` 40px آ· `{spacing.section}` 96px.
- Card interior padding: `{spacing.lg}` 20px on pricing cards; `{spacing.xl}` 30px on gradient spotlight cards.
- Pill button padding: 10px vertical آ· 15px horizontal â€” `{components.button-primary}`.
- Section padding (vertical): roughly `{spacing.section}` 96px on home; tighter (~64px) on pricing comparison.

### Grid & Container

- Max content width sits around the 1199px breakpoint, with side gutters that scale toward `{spacing.xl}` on desktop.
- Card grids on the home gallery use 2-up at desktop, collapsing to 1-up below 810px.
- Pricing tier grid is 4-up across the documented breakpoints; comparison table beneath it uses fixed-width left column with horizontally scrolling tier columns at narrow widths.

### Whitespace Philosophy

The dark canvas IS the whitespace. Where lighter brands lean on white air to separate sections, Framer leans on long stretches of black with a single oversized statement floating in the middle. Sections separate by mode change: a band of charcoal cards, then a band of black with a gradient spotlight, then back to charcoal â€” like cuts in a dark film.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 (flat) | No shadow, no border | Default for canvas-mounted display type, FAQ rows, footer |
| 1 (charcoal) | `{colors.surface-1}` lift on canvas | Pricing cards, mockup tiles, secondary buttons |
| 2 (light-edge) | `rgba(255,255,255,0.10)` 0.5px top edge + `rgba(0,0,0,0.25)` 0px 10px 30px drop | Floating product cards, modal cards |
| 3 (selected) | `rgba(0,153,255,0.15)` 0px 0px 0px 1px ring | Focused inputs, selected option |

Four shadow signatures recur across the homepage: a 1px subtle drop, a translucent blue ring, a thick near-black 2px outline (used as the active-element marker on sub-nav), and the layered light-edge + drop-shadow used for floating cards.

### Decorative Depth

- **Gradient spotlight cards** are the dominant depth device â€” color saturation against black canvas substitutes for shadow-driven elevation.
- **Layered product mockups** (browser frames containing live Framer-built sites) sit inside `{colors.surface-1}` cards with the level-2 light-edge treatment.
- **Subtle blue ring (focus / selected)** is the only chromatic depth signal â€” used to mark the active state of input groups and pricing tier toggles without changing the underlying surface.

## Shapes

### Border Radius Scale

Framer's extracted radius set is unusually granular (1px, 4px, 5px, 6px, 8px, 10px, 12px, 15px, 20px, 30px, 40px, 100px). The named scale below picks the levels the marketing surface actually consumes.

| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | 4px | Small chip / utility radius |
| `{rounded.sm}` | 6px | Inline tag, badge |
| `{rounded.md}` | 10px | Form input, list item |
| `{rounded.lg}` | 15px | Template card thumbnails |
| `{rounded.xl}` | 20px | Pricing cards, mockup tiles |
| `{rounded.xxl}` | 30px | Gradient spotlight cards, oversized panels |
| `{rounded.pill}` | 100px | All primary text CTAs |
| `{rounded.full}` | 9999px | Circular icon buttons, avatar circles |

### Photography & Illustration Geometry

- Embedded site mockups (browser-chromed previews of Framer-built sites) sit in `{rounded.xl}` 20px tiles with `{spacing.md}` 15px interior padding.
- Gradient spotlight cards use `{rounded.xxl}` 30px corners â€” softer than the 20px content cards by design, to make them feel like atmospheric panels rather than tighter UI.
- Icon glyphs and sub-nav glyphs render in `{rounded.full}` circles at 32â€“40px sizes.

## Components

### Buttons

**`button-primary`** â€” White pill on dark canvas. The primary CTA across home, pricing, AI, and gallery pages.

- Background `{colors.primary}`, text `{colors.on-primary}`, type `{typography.button}`, padding 10px 15px, rounded `{rounded.pill}`.
- Pressed state lives in `button-primary-pressed` (the live site uses a transform-scale shrink rather than a darkened fill).

**`button-secondary`** â€” Charcoal pill. Used for secondary navigation actions ("Sign in", "Talk to sales") and as the visual counterpart to the primary pill.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.button}`, padding 10px 15px, rounded `{rounded.pill}`.

**`button-translucent`** â€” Translucent / lifted secondary used on top of busy backgrounds (gallery hero, gradient cards).

- Background `{colors.surface-2}`, text `{colors.ink}`, type `{typography.button}`, rounded `{rounded.xxl}`, padding 8px 14px.

**`button-icon-circular`** â€” 40px circle for inline icon actions (carousel arrows, social links).

- Background `{colors.surface-1}`, text `{colors.ink}`, rounded `{rounded.full}`, size 40px.

### Pricing Tabs

**`pricing-tab-default`** + **`pricing-tab-selected`** â€” The pill-toggle that switches between Basic / Pro / Business / Enterprise on `/pricing`.

- Default: `{colors.canvas}` background, `{colors.ink-muted}` text, rounded `{rounded.pill}`.
- Selected: `{colors.surface-2}` background, `{colors.ink}` text â€” selected = lift, not color. Surface depth communicates "active" without needing a chromatic fill.

### Inputs & Forms

**`text-input`** + **`text-input-focused`** â€” Form fields on `/pricing` (seat-count, currency switcher) and the in-product preview surfaces.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.md}`, padding 10px 14px.
- Focused state retains the same surface; the focus ring is the level-3 blue-tinted shadow `rgba(0,153,255,0.15)` 0 0 0 1px.

### Cards & Containers

**`pricing-card`** â€” Each tier on `/pricing`.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.xl}`, padding 24px.

**`pricing-card-featured`** â€” The Pro tier (visually emphasized).

- Background `{colors.surface-2}`, otherwise identical structure. The lift is one surface step up â€” no chromatic outline.

**`template-card`** â€” Thumbnail tile in the home "Built with Framer" gallery and `/marketplace`.

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body-sm}`, rounded `{rounded.lg}`, padding 12px.

**`product-mockup-tile`** â€” Larger tile that frames a live product UI mock (Framer canvas, Workshop video, AI translate panel).

- Background `{colors.surface-1}`, text `{colors.ink}`, type `{typography.body-sm}`, rounded `{rounded.xl}`, padding 16px.

### Gradient Spotlight Cards (signature)

The defining decorative surface of Framer's marketing â€” oversized atmospheric tiles dropped into otherwise monochrome card grids. Variants:

**`gradient-spotlight-card`** â€” violet ground (most common).

- Background `{colors.gradient-violet}`, text `{colors.ink}`, type `{typography.subhead}`, rounded `{rounded.xl}`, padding 32px. (The on-site card often pushes to `{rounded.xxl}` 30px when it spans a wider tile.)

**`gradient-spotlight-card-magenta`** â€” magenta-pink ground.

- Background `{colors.gradient-magenta}`, otherwise identical.

**`gradient-spotlight-card-orange`** â€” sunset-orange wash.

- Background `{colors.gradient-orange}`, otherwise identical.

(Coral pink follows the same shape with `{colors.gradient-coral}`.)

### Comparison & FAQ

**`feature-row`** + **`comparison-row`** â€” Single rows inside the pricing comparison table.

- `feature-row`: `{colors.canvas}` background, `{colors.ink}` text. Header rows.
- `comparison-row`: `{colors.canvas}` background, `{colors.ink-muted}` text. Data rows with `{typography.body-sm}` and 1px `{colors.hairline-soft}` underlines.

**`faq-row`** â€” Each accordion line in the pricing-page FAQ.

- Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.body}`, rounded `{rounded.md}`, padding 24px.

### Navigation

**`top-nav`** â€” Sticky bar on `{colors.canvas}` with the Framer wordmark left, primary nav links centered, and a `button-secondary` ("Sign in") + `button-primary` ("Get started for free") pair right.

- Background `{colors.canvas}`, text `{colors.ink}`, type `{typography.body-sm}`, height 56px.
- Mobile: collapses primary links into a hamburger; the two pill CTAs collapse into a single primary pill on the bar.

### Footer

**`footer`** â€” Dense link grid on `{colors.canvas}` with the Framer wordmark left and 5â€“6 columns of caption-sized links.

- Background `{colors.canvas}`, text `{colors.ink-muted}`, type `{typography.caption}`, padding 64px 32px.

## Do's and Don'ts

### Do

- Reserve `{colors.primary}` (white) and `{colors.canvas}` (near-black) as the system's two anchor surfaces. Every band of the page chooses one or the other.
- Push display-size letter-spacing aggressively negative â€” `{typography.display-xxl}` at -5.5px is the brand signature, not a stylistic accident.
- Use `{colors.accent-blue}` only for hyperlinks, focus rings, and selected indicators. Never as a background or button fill.
- Drop one or two `gradient-spotlight-card` variants into a card grid; they are the brand's atmosphere device. Don't overdo it â€” three or more in the same viewport reads as a moodboard, not a system.
- Compose every CTA as a pill (`{rounded.pill}`); secondary actions live as charcoal pills, never as bordered ghost buttons.
- Keep body type Inter Variable with character variants `cv01`, `cv05`, `cv09`, `cv11`, `ss03`, `ss07` enabled â€” the brand voice depends on them.
- Use surface lift (canvas â†’ surface-1 â†’ surface-2) to mark hierarchy on dark, not opacity changes on white type.

### Don't

- Don't ship a light-mode marketing page. Framer's identity is dark.
- Don't introduce mid-tone gray text outside `{colors.ink-muted}`. The hierarchy is binary: `ink` or `ink-muted`.
- Don't use `{colors.accent-blue}` as a brand fill (e.g., a blue CTA pill). The blue is a signal color, not a surface.
- Don't square off CTAs. Pill (`{rounded.pill}`) or full circle is the brand vocabulary.
- Don't reduce the negative letter-spacing on display sizes "for accessibility". The compression is intrinsic to the brand voice; reduce the SIZE if needed, but keep the percentage.
- Don't apply gradient backgrounds to whole sections. Gradients are CARDS, not section grounds.
- Don't combine more than one chromatic accent. The palette is monochrome plus one blue plus the gradient family â€” not "blue, green, and red".

## Responsive Behavior

### Breakpoints

| Name | Width | Key Changes |
|---|---|---|
| Desktop | 1199px | Default desktop layout |
| Tablet | 810px | Card grids collapse 4-up â†’ 2-up; nav becomes hamburger |
| Mobile-Lg | 809px | Pricing comparison table becomes per-tier accordion |
| Mobile-XS | 98px | Smallest documented breakpoint â€” single-column everything |

### Touch Targets

- Pill buttons (`button-primary`, `button-secondary`) maintain a minimum 44px tap height across all viewports â€” combine `{typography.button}` 14px line-height with the documented 10px vertical padding.
- Circular icon buttons (`button-icon-circular`) are 40px on desktop and grow to 44px on touch viewports.
- Pricing-tab pills hold â‰¥40px tap height; below 810px they may collapse into a horizontal-scroll row instead of stacking.

### Collapsing Strategy

- **Nav**: horizontal nav with a centered link group + right-anchored pill pair collapses to a hamburger overlay below 810px. The `button-primary` stays visible on the bar.
- **Card grids**: the gallery and template-card grids go 2-up on desktop â†’ 1-up on mobile. Gradient spotlight cards retain `{rounded.xxl}` corners at every viewport â€” they don't bleed.
- **Pricing comparison table**: collapses into per-tier accordions below 810px to avoid horizontal scroll.
- **Display type**: `{typography.display-xxl}` 110px scales down toward `{typography.display-lg}` 62px on tablet and `{typography.display-md}` 32px on mobile, preserving the percentage-negative letter-spacing.

### Image Behavior

- Embedded product mockups (browser frames containing live Framer-built sites) maintain their aspect ratio and never crop.
- Gradient spotlight cards keep their gradient orientations across breakpoints â€” the gradient direction is part of the brand spec.

## Iteration Guide

1. Focus on ONE component at a time and reference it by its `components:` token name (e.g., `{components.button-primary}`, `{components.gradient-spotlight-card}`).
2. When introducing a new section on the dark canvas, decide first which surface lift it lives on â€” `{colors.canvas}` for hero/FAQ, `{colors.surface-1}` for cards, `{colors.surface-2}` for featured cards. The depth choice is the most consequential decision.
3. Default body to `{typography.body}` with all the documented OpenType variants; reach for `{typography.subhead}` only inside spotlight cards.
4. Run `npx @google/design.md lint DESIGN.md` after edits â€” `broken-ref`, `contrast-ratio`, and `orphaned-tokens` warnings flag issues automatically.
5. Add new variants as separate component entries (`-pressed`, `-featured`, `-selected`) â€” do not bury them in prose.
6. Treat `{colors.accent-blue}` as a single-shot signal color: hyperlinks, focus, and selection â€” that's it. If you find yourself reaching for a second blue, the brand is drifting.
7. Gradient spotlight cards are scarce by design. One or two per long page is the spec; three is a moodboard.

## Known Gaps

- The exact gradient stops for the spotlight cards are derived from screenshot pixels rather than from CSS variables â€” the production gradients are likely defined as `linear-gradient` strings on individual elements rather than as design tokens. Treat the documented `{colors.gradient-*}` hex values as base anchors, not as exact gradient specs.
- Form-field validation / error styling is not visible on the inspected pages because no error states render in the static screenshots.
- Dark mode is the only mode â€” no light-mode adaptation is documented because the marketing site does not ship one.
- The marketplace template detail page returned sparser CSS variable data than the other pages; surface tokens for that page were inferred from the matching home / gallery treatment rather than extracted directly.
`

### FUNCTIONAL_TREE.md

`markdown

# FUNCTIONAL_TREE.md â€” Mockup Studio
>
> ط´ط¬ط±ط© ظƒظ„ ظˆط¸ظٹظپط© ظˆظƒظ„ interaction ظپظٹ ط§ظ„طھط·ط¨ظٹظ‚.
> ط§ظ„ظ€ AI ظ„ط§ط²ظ… ظٹظ‚ط±ط£ ط§ظ„ظ…ظ„ظپ ط¯ظ‡ ظ‚ط¨ظ„ ط£ظٹ طھط¹ط¯ظٹظ„ ط£ظˆ ط¥ط¶ط§ظپط©.
> Format: **Event â†’ Function(s) Called â†’ State Changed â†’ Re-render Triggered**

---

## ًںڈ—ï¸ڈ APP STRUCTURE

```
.app
â”œâ”€â”€ .sidebar.sidebar-left          â†گ Left Panel (Layers + Drafts)
â”‚   â”œâ”€â”€ .brand                     â†گ Logo (static)
â”‚   â”œâ”€â”€ .pages-section             â†گ Pages (placeholder â€” no logic yet)
â”‚   â”œâ”€â”€ #layerList                 â†گ Layers Tree
â”‚   â””â”€â”€ #draftsTree                â†گ Drafts & Folders Tree
â”‚
â”œâ”€â”€ .workspace                     â†گ Canvas Area
â”‚   â”œâ”€â”€ #viewport                  â†گ Scrollable container
â”‚   â”‚   â””â”€â”€ #canvas                â†گ The actual mockup canvas
â”‚   â”‚       â”œâ”€â”€ .bg-stage          â†گ Background layer (always z=0)
â”‚   â”‚       â”œâ”€â”€ .layer-stage أ—N    â†گ Each content layer
â”‚   â”‚       â”œâ”€â”€ .shadow-scene-el   â†گ Scene FX overlay
â”‚   â”‚       â”œâ”€â”€ .vfx-layer         â†گ VFX overlay
â”‚   â”‚       â”œâ”€â”€ #emptyHint         â†گ Empty state hint
â”‚   â”‚       â””â”€â”€ .context-menu      â†گ Right-click menu (appended here)
â”‚   â”œâ”€â”€ .bottom-toolbar            â†گ Tool selector (Select/Text/Shape/Frame)
â”‚   â”œâ”€â”€ .zoom-controls             â†گ Zoom In/Out/Reset/Fit
â”‚   â”œâ”€â”€ .fab-export                â†گ Export PNG button
â”‚   â”œâ”€â”€ .fab-export--ghost         â†گ Export Video button
â”‚   â””â”€â”€ .hint-bar                  â†گ Keyboard shortcuts hint strip
â”‚
â””â”€â”€ .sidebar.sidebar-right         â†گ Right Panel (Properties)
    â”œâ”€â”€ #panelNoSelection          â†گ Shown when nothing selected
    â”œâ”€â”€ #panelCropMode             â†گ Shown during crop mode
    â””â”€â”€ #panelLayerControls        â†گ Shown when layer selected
        â”œâ”€â”€ Transform section
        â”œâ”€â”€ Appearance section
        â”œâ”€â”€ Image Controls section
        â”œâ”€â”€ Fill & Stroke section
        â”œâ”€â”€ Effects section
        â””â”€â”€ Typography section
```

---

## 1. LEFT SIDEBAR â€” LAYERS PANEL (`#layerList`)

### 1.1 Click on Layer Item

```
User clicks layer item
â†’ selectLayer(id)
â†’ state.selectedIds = [id]
â†’ state.primaryId = id
â†’ renderLayerList()        â†گ adds .active class
â†’ renderLayerControls()    â†گ right panel updates
â†’ updateCanvasSelection()  â†گ outline appears on canvas
```

### 1.2 Shift+Click on Layer Item (Multi-select)

```
User Shift+clicks layer item
â†’ toggleLayerSelection(id)
â†’ state.selectedIds.push(id) OR splice(idx,1)
â†’ renderLayerList()
â†’ updateCanvasSelection()  â†گ multiple outlines
â†’ renderLayerControls()    â†گ shows multi-select summary
```

### 1.3 Double-Click on Layer Item (Rename)

```
User double-clicks layer item
â†’ renameLayer(id)
â†’ replaces .layer-name span with <input> (inline)
â†’ input.focus() + input.select()
  [User types new name]
  [Enter / blur]
â†’ layer.name = input.value.trim() || layer.name
â†’ saveHistorySnapshot()
â†’ renderLayerList()
```

### 1.4 Right-Click on Layer Item (Context Menu)

```
User right-clicks layer item
â†’ e.preventDefault()             â†گ kills browser menu
â†’ selectLayer(id) if not selected
â†’ showContextMenu(e.clientX, e.clientY, id)
â†’ creates .context-menu div with 14 items
â†’ appended to #canvas
â†’ positioned at cursor (clamped to viewport edges)

Context Menu Items â†’ Actions:
â”œâ”€â”€ Rename           â†’ renameLayer(id)
â”œâ”€â”€ Duplicate        â†’ duplicateLayer(id) â†’ saveHistorySnapshot() â†’ renderAll()
â”œâ”€â”€ Lock/Unlock      â†’ toggleLayerLock(id) â†’ saveHistorySnapshot() â†’ renderAll()
â”œâ”€â”€ Hide/Show        â†’ toggleLayerVisibility(id) â†’ saveHistorySnapshot() â†’ renderAll()
â”œâ”€â”€ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
â”œâ”€â”€ Bring to Front   â†’ moveLayerToFront(id) â†’ saveHistorySnapshot() â†’ renderCanvas()
â”œâ”€â”€ Bring Forward    â†’ moveLayerZ(id, +1) â†’ saveHistorySnapshot() â†’ renderCanvas()
â”œâ”€â”€ Send Backward    â†’ moveLayerZ(id, -1) â†’ saveHistorySnapshot() â†’ renderCanvas()
â”œâ”€â”€ Send to Back     â†’ moveLayerToBack(id) â†’ saveHistorySnapshot() â†’ renderCanvas()
â”œâ”€â”€ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
â”œâ”€â”€ Group            â†’ createGroupFromSelection() â†’ saveHistorySnapshot() â†’ renderAll()
â”œâ”€â”€ Ungroup          â†’ ungroupLayer(id) â†’ saveHistorySnapshot() â†’ renderAll()
â”œâ”€â”€ Frame Selection  â†’ frameSelection() â†’ saveHistorySnapshot() â†’ renderAll()
â”œâ”€â”€ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
â””â”€â”€ Delete           â†’ deleteLayer(id) â†’ saveHistorySnapshot() â†’ renderAll()

Menu dismiss:
â†’ document click anywhere â†’ menu.remove()
â†’ Escape key â†’ menu.remove()
```

### 1.5 Drag & Drop Layer Reorder

```
âڑ ï¸ڈ NOT IMPLEMENTED â€” PLANNED BEHAVIOR:

User mousedown on layer item â†’ starts drag
â†’ layer item gets .dragging class
â†’ ghost element follows cursor
â†’ other items show drop indicator line
User mouseup on target position
â†’ reorderLayers(fromId, toId)
â†’ recalculate z-index for all layers
â†’ saveHistorySnapshot()
â†’ renderLayerList()
â†’ renderCanvas()
```

### 1.6 Visibility Toggle (Eye Icon)

```
User clicks ًں‘پ icon on layer item
â†’ toggleLayerVisibility(id)
â†’ layer.hidden = !layer.hidden
â†’ saveHistorySnapshot()
â†’ renderAll()
```

### 1.7 Lock Toggle (Lock Icon)

```
User clicks ًں”’ icon on layer item
â†’ toggleLayerLock(id)
â†’ layer.locked = !layer.locked
â†’ saveHistorySnapshot()
â†’ renderAll()
```

---

## 2. LEFT SIDEBAR â€” DRAFTS TREE (`#draftsTree`)

### 2.1 Click Draft Item

```
User clicks draft item
â†’ loadDraft(draftId)
â†’ GET /mockup-studio/api/drafts/:id
â†’ _applyCanvasState(data.state)
â†’ renderAll()
â†’ draft item gets .active class
```

### 2.2 Save Current as Draft

```
User clicks "Save Draft" (+ icon)
â†’ saveCurrentAsDraft()
â†’ _captureThumbnail() â†’ html-to-image â†’ base64 (240px wide)
â†’ POST /mockup-studio/api/folders/:folderId/drafts
   body: { name, state: serializeState(), thumbnail }
â†’ refreshDraftsTree()
```

### 2.3 Delete Draft (Right-click > Delete)

```
â†’ DELETE /mockup-studio/api/drafts/:draftId
â†’ refreshDraftsTree()
```

### 2.4 Rename Draft (Right-click > Rename OR double-click)

```
â†’ PATCH /mockup-studio/api/drafts/:draftId
   body: { name: newName }
â†’ refreshDraftsTree()
```

### 2.5 Create Folder

```
User clicks "New Folder" icon
â†’ createFolder()
â†’ POST /mockup-studio/api/folders
   body: { name: 'New Folder' }
â†’ immediately triggers rename inline input
â†’ refreshDraftsTree()
```

### 2.6 Move Draft to Folder

```
User selects folder in picker
â†’ PATCH /mockup-studio/api/drafts/:id
   body: { folder_id: newFolderId }
â†’ refreshDraftsTree()
```

---

## 3. CANVAS AREA

### 3.1 Click Empty Canvas (no layer hit)

```
User clicks on #canvas background
â†’ deselect()
â†’ state.selectedIds = []
â†’ state.primaryId = null
â†’ renderLayerList()        â†گ removes .active
â†’ renderLayerControls()    â†گ shows #panelNoSelection
â†’ updateCanvasSelection()  â†گ removes all outlines
```

### 3.2 Click on Layer (on canvas)

```
User clicks .layer-stage
â†’ selectLayer(id)          â†گ (see 1.1)
â†’ bringFocusToLayer(id)    â†گ does NOT change z-order, just ensures pointer-events
```

### 3.3 Drag Layer (Move)

```
User mousedown on .layer-stage (not locked, not handle)
â†’ state.dragging = true
â†’ capture: { startX, startY, origX, origY }
  [mousemove]
â†’ dx = e.clientX - startX (adjusted for zoom)
â†’ dy = e.clientY - startY (adjusted for zoom)
â†’ layer.x = origX + dx
â†’ layer.y = origY + dy
â†’ requestAnimationFrame â†’ applyLayerTransform(id) â†گ CSS transform only (no re-render)
  [mouseup]
â†’ state.dragging = false
â†’ saveHistorySnapshot()
â†’ renderLayerControls()    â†گ updates X/Y inputs in panel
```

### 3.4 Resize Layer (Handles)

```
User mousedown on .handle.h-[direction]
â†’ state.resizing = true
â†’ capture: { startX, startY, origRect }
  [mousemove]
â†’ calculate new width/height/x/y based on handle direction
â†’ clamp: width >= 20, height >= 20
â†’ layer.width, layer.height, layer.x, layer.y update
â†’ requestAnimationFrame â†’ applyLayerTransform(id)
  [mouseup]
â†’ state.resizing = false
â†’ saveHistorySnapshot()
â†’ renderLayerControls()
```

### 3.5 Crop Mode â€” Drag Crop Handle

```
[Must be in state.cropMode === true]
User mousedown on .crop-handle.h-[n/e/s/w]
â†’ state.cropping = true
  [mousemove]
â†’ calculate new crop.top / crop.right / crop.bottom / crop.left
  (as percentage of original layer dimensions)
â†’ layer.crop[side] = clamp(value, 0, 95)
â†’ applyLayerVisuals(id) â†گ updates clip-path inline
â†’ updateCropSliders()   â†گ syncs the 4 sliders in panel
  [mouseup]
â†’ state.cropping = false
â†’ saveHistorySnapshot()
```

### 3.6 Double-Click Layer (Enter Text Edit)

```
User double-clicks .layer-stage where layer.textLayer === true
â†’ _enterTextEdit(id)
â†’ creates contenteditable div overlay, positioned/sized to match layer
â†’ div gets same font styles as the layer
â†’ div.focus()
  [User types]
â†’ layer.text updates live on input event
â†’ re-renders layer-content
  [Click outside OR Escape]
â†’ _exitTextEdit()
â†’ removes overlay
â†’ saveHistorySnapshot()
â†’ renderAll()
```

### 3.7 Drop File on Canvas

```
User drags image/video file from desktop â†’ drops on #viewport
â†’ e.preventDefault()
â†’ file = e.dataTransfer.files[0]
â†’ if video: isVideoSrc() â†’ creates layer with video src
â†’ if image: FileReader.readAsDataURL â†’ creates layer with image src
â†’ new layer: { x: drop position, width: 400, height: 300, frame: 'none' }
â†’ addLayer(layerData)
â†’ saveHistorySnapshot()
â†’ renderAll()
```

### 3.8 Right-Click on Canvas (not on layer)

```
â†’ e.preventDefault()
â†’ shows canvas-level context menu (Add Layer, Paste if clipboard, etc.)
   âڑ ï¸ڈ Currently: same layer context menu only if layer was hit
```

---

## 4. BOTTOM TOOLBAR (Tool Selector)

### 4.1 Tool: Select (V)

```
User clicks Select tool button OR presses V
â†’ state.activeTool = 'select'
â†’ tool button gets .active class
â†’ canvas cursor = 'default'
â†’ click on canvas â†’ selectLayer() behavior (section 3.2)
```

### 4.2 Tool: Text (T)

```
User clicks Text tool OR presses T
â†’ state.activeTool = 'text'
â†’ tool button gets .active class
â†’ canvas cursor = 'crosshair' (text cursor)
  [User clicks on canvas]
â†’ creates new text layer at click position
â†’ layer = { textLayer:true, text:'Text', x, y, width:200, height:50, ... }
â†’ addLayer(layer)
â†’ saveHistorySnapshot()
â†’ renderAll()
â†’ immediately enters _enterTextEdit(newLayer.id)
â†’ state.activeTool = 'select'   â†گ auto-revert
```

### 4.3 Tool: Shape (R)

```
User clicks Shape tool OR presses R
â†’ state.activeTool = 'shape'
â†’ shows shape picker popup (rectangle/circle/line/triangle)
  [User clicks shape type]
â†’ state.pendingShape = shapeType
â†’ canvas cursor = 'crosshair'
  [User clicks on canvas]
â†’ creates new shape layer at click position
â†’ layer = { shapeType, fillColor:'#5856D6', width:200, height:200, ... }
â†’ addLayer(layer)
â†’ saveHistorySnapshot()
â†’ renderAll()
â†’ state.activeTool = 'select'   â†گ auto-revert
```

### 4.4 Tool: Frame (F)

```
User clicks Frame tool OR presses F
â†’ state.activeTool = 'frame'
  [User clicks on canvas]
â†’ creates new frame layer (frame:'browser' default)
â†’ layer = { frame:'browser', width:800, height:500, x, y, ... }
â†’ addLayer(layer)
â†’ saveHistorySnapshot()
â†’ renderAll()
â†’ state.activeTool = 'select'   â†گ auto-revert
```

---

## 5. ZOOM CONTROLS

### 5.1 Zoom In Button (+)

```
User clicks + button
â†’ setZoom(state.zoom * 1.25)
â†’ clamp(zoom, 0.05, 4)
â†’ state.zoom = newZoom
â†’ renderCanvas()  â†گ updates #canvas transform scale
â†’ zoomChip.textContent = Math.round(zoom*100) + '%'
```

### 5.2 Zoom Out Button (âˆ’)

```
User clicks âˆ’ button
â†’ setZoom(state.zoom / 1.25)
â†’ (same as above)
```

### 5.3 Zoom 100% Button

```
User clicks 100% chip
â†’ setZoom(1)
```

### 5.4 Fit Button

```
User clicks Fit button
â†’ fitZoom()
â†’ calculates: zoom = min(viewportW/canvasW, viewportH/canvasH) * 0.9
â†’ setZoom(fittedZoom)
```

### 5.5 Scroll-wheel Zoom âڑ ï¸ڈ NOT IMPLEMENTED

```
PLANNED:
User scrolls wheel on #viewport
â†’ e.preventDefault()
â†’ delta = e.deltaY * -0.001
â†’ setZoom(state.zoom + delta)
```

---

## 6. RIGHT SIDEBAR â€” TRANSFORM SECTION

### 6.1 X / Y Position Inputs (`#lc_x`, `#lc_y`)

```
User changes X input value [blur/Enter]
â†’ layer.x = parseFloat(input.value) || 0
â†’ saveHistorySnapshot()
â†’ applyLayerTransform(id)
â†’ renderCanvas() partial
```

### 6.2 Width / Height Inputs (`#lc_w`, `#lc_h`)

```
User changes W or H input [blur/Enter]
â†’ layer.width = Math.max(20, parseFloat(value))
â†’ layer.height = Math.max(20, parseFloat(value))
â†’ saveHistorySnapshot()
â†’ applyLayerTransform(id)
```

### 6.3 Rotate Slider (`#lc_r`)

```
User drags rotate slider
â†’ layer.rotate = slider.value (âˆ’180 â†’ +180)
â†’ snap to 0 if |value| < 2
â†’ applyLayerTransform(id)  â†گ live (no saveHistory during drag)
  [mouseup on slider]
â†’ saveHistorySnapshot()
â†’ renderLayerControls()

User clicks rotate value chip
â†’ layer.rotate = 0
â†’ saveHistorySnapshot()
â†’ renderAll()
```

### 6.4 Scale Slider (`#lc_sc`)

```
User drags scale slider (10â€“400%)
â†’ layer.scale = slider.value / 100
â†’ snap to 1.0 if |value âˆ’ 100| < 3
â†’ applyLayerTransform(id)
  [mouseup]
â†’ saveHistorySnapshot()

User clicks scale reset chip
â†’ layer.scale = 1
â†’ saveHistorySnapshot()
â†’ renderAll()
```

---

## 7. RIGHT SIDEBAR â€” APPEARANCE SECTION

### 7.1 Opacity Slider (`#lc_op`)

```
User drags opacity (0â€“100)
â†’ layer.opacity = value / 100
â†’ layerEl.style.opacity = layer.opacity
  [mouseup]
â†’ saveHistorySnapshot()
```

### 7.2 Corner Radius Slider (`#lc_rr`)

```
User drags radius (0â€“100)
â†’ layer.radius = value
â†’ applyLayerVisuals(id)   â†گ updates border-radius on .layer-content
  [mouseup]
â†’ saveHistorySnapshot()
```

### 7.3 Shadow Preset Buttons

```
User clicks shadow button (none/sm/md/lg/xl)
â†’ layer.shadow = value
â†’ applyLayerVisuals(id)   â†گ updates box-shadow CSS variable
â†’ saveHistorySnapshot()
â†’ renderLayerControls()   â†گ highlights active button
```

### 7.4 Style Preset Cards (glass/inset/outline/etc.)

```
User clicks style card
â†’ layer.stylePreset = value
â†’ applyLayerVisuals(id)   â†گ applies backdrop-filter + background preset
â†’ saveHistorySnapshot()
â†’ renderLayerControls()   â†گ highlights active card
```

### 7.5 Border Style Buttons (Solid/Dashed/Dotted) âڑ ï¸ڈ INCOMPLETE

```
User clicks border style
â†’ layer.borderStyle = 'solid' | 'dashed' | 'dotted'   â†گ property saved
â†’ applyLayerVisuals(id)
âڑ ï¸ڈ BUG: applyLayerVisuals doesn't currently use layer.borderStyle
   (always renders solid regardless)
```

---

## 8. RIGHT SIDEBAR â€” FILL & STROKE SECTION

### 8.1 Fill Color Swatch

```
User clicks color swatch
â†’ triggers hidden <input type="color"> click
  [User picks color in native picker]
â†’ layer.fillColor = '#RRGGBB'
â†’ applyLayerVisuals(id)
â†’ updates hex input display
  [picker closes]
â†’ saveHistorySnapshot()
```

### 8.2 Fill Hex Input

```
User types hex value [blur/Enter]
â†’ validate: /^#[0-9A-Fa-f]{6}$/
â†’ if valid: layer.fillColor = value
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 8.3 Fill Opacity Input

```
User changes value (0â€“100) [blur/Enter]
â†’ layer.fillOpacity = clamp(value, 0, 100)
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 8.4 Fill Visible Toggle (Eye icon)

```
User clicks eye icon
â†’ layer.fillVisible = !layer.fillVisible
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
â†’ icon toggles: ًں‘پ / ًںڑ«
```

### 8.5 Stroke Width Slider

```
User drags (0â€“20px)
â†’ layer.borderWidth = value
â†’ applyLayerVisuals(id)
  [mouseup]
â†’ saveHistorySnapshot()
```

### 8.6 Stroke Color Swatch + Hex

```
Same flow as 8.1 / 8.2 but updates layer.borderColor
```

---

## 9. RIGHT SIDEBAR â€” EFFECTS SECTION

### 9.1 Add Effect Button

```
User clicks "+ Add Effect"
â†’ layer.effects.push({ type:'drop-shadow', enabled:true,
    offsetX:4, offsetY:4, blur:12, color:'rgba(0,0,0,0.4)' })
â†’ saveHistorySnapshot()
â†’ renderLayerControls()   â†گ shows new effect row
â†’ applyLayerVisuals(id)
```

### 9.2 Effect Enable/Disable Toggle

```
User clicks toggle on effect row
â†’ effect.enabled = !effect.enabled
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 9.3 Effect Delete

```
User clicks ًں—‘ on effect row
â†’ layer.effects.splice(index, 1)
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
â†’ renderLayerControls()
```

### 9.4 Effect Params Edit â‌Œ NOT IMPLEMENTED

```
PLANNED (currently missing UI):
User changes offsetX / offsetY / blur / color of an effect
â†’ effect.offsetX = value
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

---

## 10. RIGHT SIDEBAR â€” IMAGE CONTROLS

### 10.1 Image Picker Grid (click thumbnail)

```
User clicks image thumbnail in picker
â†’ layer.image = imageUrl
â†’ layer.video = null
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
â†’ renderLayerControls()
```

### 10.2 Upload Image Button

```
User clicks "Upload" â†’ file picker opens
â†’ handleImageUpload(file, layerId)
â†’ FileReader.readAsDataURL
â†’ layer.image = dataURL
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 10.3 URL Input

```
User types URL [Enter/blur]
â†’ validate: starts with http/https OR data:
â†’ if video URL: layer.video = url; layer.image = null
â†’ else: layer.image = url
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 10.4 Frame Type Switcher

```
User clicks frame button (browser/phone/laptop/tablet/none)
â†’ layer.frame = value
â†’ saveHistorySnapshot()
â†’ renderCanvas()   â†گ re-renders layer HTML with new frame wrapper
â†’ renderLayerControls()
```

### 10.5 Crop Mode Button (âœ‚)

```
User clicks âœ‚ button
â†’ enterCropMode(layerId)
â†’ state.cropMode = true
â†’ state.cropLayerId = id
â†’ state.cropSnapshot = deepClone(layer.crop)
â†’ renderLayerControls()   â†گ shows crop-only panel
â†’ attachCropHandles(id)   â†گ adds N/E/S/W handle divs to layer-stage
```

### 10.6 Magic BG Remove Button (âœ¨)

```
User clicks âœ¨ button
â†’ button.disabled = true + loading text
â†’ loads @imgly/background-removal library (CDN)
â†’ removeBackground(imageBlob)
   â†گ calls /static-ai/ endpoint (needs backend)
â†’ result blob â†’ layer.image = URL.createObjectURL(blob)
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
â†’ button re-enabled
âڑ ï¸ڈ FAILS without backend serving /static-ai/ WASM files
```

---

## 11. RIGHT SIDEBAR â€” CROP PANEL (state.cropMode === true)

### 11.1 Crop Sliders (Top/Right/Bottom/Left)

```
User drags slider (0â€“95%)
â†’ layer.crop[side] = value
â†’ applyLayerVisuals(id)   â†گ updates clip-path + crop overlay
â†’ updates other sliders (cross-constrain: top+bottom < 95)
  [mouseup]
â†’ saveHistorySnapshot()
```

### 11.2 Done Button

```
User clicks "Done"
â†’ exitCropMode({ commit: true })
â†’ state.cropMode = false
â†’ state.cropLayerId = null
â†’ removes crop handles from DOM
â†’ saveHistorySnapshot()
â†’ renderLayerControls()   â†گ shows normal panel again
```

### 11.3 Cancel Button

```
User clicks "Cancel"
â†’ exitCropMode({ commit: false })
â†’ layer.crop = state.cropSnapshot   â†گ restores original
â†’ state.cropMode = false
â†’ removes crop handles
â†’ applyLayerVisuals(id)   â†گ reverts visual
â†’ renderLayerControls()
```

---

## 12. RIGHT SIDEBAR â€” CANVAS SECTION (no layer selected)

### 12.1 Canvas Preset Selector

```
User changes preset dropdown
â†’ { width, height } = PRESETS[value]
â†’ state.canvas.width = width
â†’ state.canvas.height = height
â†’ saveHistorySnapshot()
â†’ renderCanvas()
â†’ fitZoom() if state.fitToWindow
```

### 12.2 Canvas W / H Inputs

```
User changes width/height [blur/Enter]
â†’ state.canvas.width = Math.max(100, parseInt(value))
â†’ state.canvas.height = Math.max(100, parseInt(value))
â†’ saveHistorySnapshot()
â†’ renderCanvas()
```

### 12.3 Background Gradient Swatch

```
User clicks gradient swatch card
â†’ state.bgGradient = gradient CSS string
â†’ state.bgLayer = null   â†گ clears image bg
â†’ saveHistorySnapshot()
â†’ renderCanvas()
```

### 12.4 Background Solid Color

```
User picks solid color
â†’ state.bgSolid = '#RRGGBB'
â†’ state.bgGradient = null
â†’ saveHistorySnapshot()
â†’ renderCanvas()
```

### 12.5 Background Image Picker

```
User clicks image in BG picker grid
â†’ state.bgLayer = { image: url, imageBox: null, ... }
â†’ state.bgGradient = null
â†’ saveHistorySnapshot()
â†’ renderCanvas()
â†’ renderBgControls()
```

### 12.6 BG Blur Slider

```
User drags blur (0â€“40px)
â†’ state.bgBlur = value
â†’ bgEl.style.filter = `blur(${value}px)`
  [mouseup]
â†’ saveHistorySnapshot()
```

### 12.7 BG Noise Slider

```
User drags noise (0â€“100%)
â†’ state.bgNoise = value / 100
â†’ updates SVG feTurbulence opacity
  [mouseup]
â†’ saveHistorySnapshot()
```

### 12.8 Shadow Scene Selector (none/shadow/shapes)

```
User clicks scene option
â†’ state.shadowScene = value
â†’ _sceneDataUrl(value)   â†گ generates SVG/canvas scene image
â†’ #shadowSceneEl.style.backgroundImage = sceneDataUrl
â†’ saveHistorySnapshot()
â†’ renderCanvas()
```

### 12.9 Scene Strength Slider

```
User drags strength (0â€“100%)
â†’ state.shadowSceneStrength = value / 100
â†’ #shadowSceneEl.style.opacity = value / 100
  [mouseup]
â†’ saveHistorySnapshot()
```

### 12.10 VFX Selector (none/vignette/grain/chromatic/tilt_shift)

```
User clicks VFX button
â†’ state.vfx = value
â†’ renderVfxLayer()   â†گ creates/updates #vfxLayer with correct CSS/SVG
â†’ saveHistorySnapshot()
```

---

## 13. RIGHT SIDEBAR â€” TYPOGRAPHY SECTION

### 13.1 Font Family Dropdown

```
User selects font
â†’ layer.fontFamily = value
â†’ loadGoogleFont(value) if not already loaded
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 13.2 Font Weight Dropdown

```
User selects weight (100/200/.../900)
â†’ layer.fontWeight = value
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 13.3 Font Size Input

```
User changes size [blur/Enter]
â†’ layer.fontSize = Math.max(6, parseInt(value))
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 13.4 Line Height Input

```
User changes value [blur/Enter]
â†’ layer.lineHeight = parseFloat(value) || 1.4
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 13.5 Letter Spacing Input

```
User changes value [blur/Enter]
â†’ layer.letterSpacing = parseFloat(value) || 0
â†’ applyLayerVisuals(id) â†گ letter-spacing in em
â†’ saveHistorySnapshot()
```

### 13.6 Text Align Buttons (L / C / R)

```
User clicks align button
â†’ layer.textAlign = 'left'|'center'|'right'
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
â†’ buttons re-render (.active)
```

### 13.7 Vertical Align Buttons (Top / Mid / Bot)

```
User clicks vertical align
â†’ layer.verticalAlign = 'top'|'middle'|'bottom'
â†’ applyLayerVisuals(id)
â†’ saveHistorySnapshot()
```

### 13.8 Edit Text Button

```
User clicks "Edit Text" button in panel
â†’ _enterTextEdit(id)   â†گ same as double-click on canvas (section 3.6)
```

---

## 14. EXPORT BUTTONS

### 14.1 Export PNG (FAB button)

```
User clicks "Export PNG" button
â†’ button.disabled = true + 'Exportingâ€¦'
â†’ withFullSizeCanvas(async () => {
    state.cropMode = false temporarily
    updateCanvasSelection()   â†گ hides selection handles
    await html-to-image toCanvas(#canvas, { pixelRatio:1 })
    canvas.toBlob('image/png')
    â†’ creates <a> + URL.createObjectURL + .click()
    â†’ filename: mockup-{W}x{H}-{timestamp}.png
  })
â†’ updateCanvasSelection()   â†گ restores handles
â†’ button re-enabled
```

### 14.2 Export Video (ghost button)

```
User clicks "Export Video"
â†’ button.disabled = true + 'Recordingâ€¦'
â†’ withFullSizeCanvas(async () => {
    #canvas.captureStream(20fps) â†’ MediaRecorder
    100 frames recorded (5 seconds @ 20fps)
    â†’ Blob chunks collected â†’ new Blob(['video/webm'])
    â†’ download as mockup-{timestamp}.webm
  })
â†’ button re-enabled
```

---

## 15. KEYBOARD SHORTCUTS (global `keydown` handler)

```
Key handler checks:
1. Is focus inside an <input> or contenteditable? â†’ skip most shortcuts
2. Is state.cropMode active? â†’ only Escape works (cancel crop)

Shortcut â†’ Function:
V                â†’ setActiveTool('select')
T                â†’ setActiveTool('text')
R                â†’ setActiveTool('shape')
F                â†’ setActiveTool('frame')
Escape           â†’ deselect() OR exitCropMode({commit:false})
Delete/Backspace â†’ deleteLayer(state.primaryId) + all selectedIds
ArrowUp          â†’ nudge selected layer y -= 1 (or 10 with Shift)
ArrowDown        â†’ nudge y += 1 (or 10)
ArrowLeft        â†’ nudge x -= 1 (or 10)
ArrowRight       â†’ nudge x += 1 (or 10)
Ctrl+Z           â†’ undo()
Ctrl+Shift+Z     â†’ redo()
Ctrl+Y           â†’ redo()
Ctrl+D           â†’ duplicateLayer(primaryId)
Ctrl+C           â†’ copyLayers(selectedIds) â†’ state.clipboard
Ctrl+V           â†’ pasteLayers() â†’ offset +20,+20
Ctrl+G           â†’ createGroupFromSelection()
Ctrl+Shift+G     â†’ ungroupLayer(primaryId)
Ctrl+Alt+G       â†’ frameSelection()
Ctrl+R           â†’ renameLayer(primaryId)
]                â†’ moveLayerZ(primaryId, +1)
[                â†’ moveLayerZ(primaryId, -1)
Ctrl+]           â†’ moveLayerToFront(primaryId)
Ctrl+[           â†’ moveLayerToBack(primaryId)
Ctrl+Shift+L     â†’ toggleLayerLock(primaryId)
Ctrl+Shift+H     â†’ toggleLayerVisibility(primaryId)
```

---

## 16. STATE OBJECT (Single Source of Truth)

```javascript
state = {
  // Canvas
  canvas: { width:1600, height:1200 },
  zoom: 1,
  fitToWindow: false,

  // Background
  bgGradient: null,           // CSS gradient string
  bgSolid: null,              // '#RRGGBB'
  bgLayer: {                  // image/video background
    image: null,
    video: null,
    x:0, y:0,
    width: canvas.width,
    height: canvas.height,
    blur: 0,
    imageBox: null            // { x,y,w,h } for crop offset
  },
  bgBlur: 0,
  bgNoise: 0,

  // FX
  shadowScene: 'none',        // 'none'|'shadow'|'shapes'
  shadowSceneStrength: 0.6,
  shadowScenePos: 'underlay', // 'underlay'|'overlay'
  vfx: 'none',                // 'none'|'vignette'|'grain'|'chromatic'|'tilt_shift'

  // Layers
  layers: [ /* Layer[] */ ],

  // Selection
  selectedIds: [],
  primaryId: null,

  // Tools
  activeTool: 'select',       // 'select'|'text'|'shape'|'frame'
  pendingShape: 'rectangle',

  // Clipboard
  clipboard: [],

  // Crop
  cropMode: false,
  cropLayerId: null,
  cropSnapshot: null,

  // History
  history: {
    past: [],                 // max 50 snapshots
    future: []
  },

  // Drag/resize flags
  dragging: false,
  resizing: false,
  cropping: false
}
```

---

## 17. CORE RENDER PIPELINE

```
renderAll()
â”œâ”€â”€ renderCanvas()
â”‚   â”œâ”€â”€ #canvas: size, background (gradient/solid/image/video)
â”‚   â”œâ”€â”€ bgBlur overlay
â”‚   â”œâ”€â”€ bgNoise overlay
â”‚   â”œâ”€â”€ shadowScene overlay
â”‚   â”œâ”€â”€ vfxLayer overlay
â”‚   â”œâ”€â”€ for each layer (sorted by z):
â”‚   â”‚   â””â”€â”€ renderLayerEl(layer)
â”‚   â”‚       â”œâ”€â”€ creates/reuses .layer-stage div
â”‚   â”‚       â”œâ”€â”€ applyLayerTransform(id)    â†گ position, size, rotate, scale
â”‚   â”‚       â””â”€â”€ applyLayerVisuals(id)      â†گ frame HTML, image, effects, styles
â”‚   â”œâ”€â”€ updateCanvasSelection()             â†گ outlines on selected layers
â”‚   â””â”€â”€ #emptyHint visibility
â”œâ”€â”€ renderLayerList()
â”‚   â”œâ”€â”€ sorted by z (highest first)
â”‚   â”œâ”€â”€ each layer â†’ .layer-item
â”‚   â”‚   â”œâ”€â”€ thumb, icon, name
â”‚   â”‚   â”œâ”€â”€ hidden/locked badges
â”‚   â”‚   â””â”€â”€ event listeners (click/dblclick/rightclick)
â”‚   â””â”€â”€ group nesting indentation
â””â”€â”€ renderLayerControls()
    â”œâ”€â”€ if cropMode â†’ showCropPanel()
    â”œâ”€â”€ if no selection â†’ #panelNoSelection
    â”œâ”€â”€ if text layer â†’ typography controls
    â”œâ”€â”€ if shape layer â†’ fill/stroke controls
    â””â”€â”€ if image layer â†’ image controls + crop button
```

---

## 18. DATA FLOW RULES (ظ…ط´ ظٹظ†ظپط¹ طھظ†ظƒط³ط±)

```
RULE 1: State is ALWAYS updated first, then DOM reflects state.
        NEVER update DOM directly without updating state.

RULE 2: Every state mutation that the user should be able to undo
        MUST call saveHistorySnapshot() AFTER the mutation.

RULE 3: applyLayerTransform(id) â†’ CSS transform only (fast, no re-render).
        applyLayerVisuals(id) â†’ inner HTML / styles (moderate cost).
        renderCanvas() â†’ full DOM reconciliation (expensive, use sparingly).

RULE 4: Drag/resize events use RAF + applyLayerTransform, NOT renderCanvas().
        saveHistorySnapshot() is called only on mouseup, NOT during drag.

RULE 5: The bg layer (frame:'bg') is ALWAYS z=0 and CANNOT be reordered above other layers.

RULE 6: Locked layers reject: drag, resize, keyboard nudge, delete.
        Locked layers ALLOW: select, property read, visibility toggle.

RULE 7: Crop mode disables ALL other interactions until Done or Cancel.
```

`

### LAYER_CONTROLS.md

`markdown

# LAYER_CONTROLS.md â€” ط¯ظ„ظٹظ„ ط§ظ„طھط­ظƒظ… ط¨ط§ظ„ظ€ Layers ظˆط§ظ„ظ€ Canvas

---

## Architecture Overview

### State Schema (v2)

- `state.schema_version` â€” `2` (ظٹطھظ… ط§ظ„طھط±ظ‚ظٹط© طھظ„ظ‚ط§ط¦ظٹط§ظ‹ ظ…ظ† v1)
- `state.frames[]` â€” Array of frames (artboards)طŒ ظƒظ„ frame ظ„ظٹظ‡ط§ bgGradient/bgLayer/bgNoise/bgBlur/shadowScene/vfx
- `state.layers[]` â€” ظƒظ„ ط§ظ„ظ€ layersطŒ ط¨طھطھط³ط§ظپظ„طھط± ط¨ظ€ `frameId` ظ„طھط­ط¯ظٹط¯_FRAME ط¨طھط§ط¹ظ‡ط§
- `state.viewport` â€” `{ panX, panY, zoom }` ظ„ظ„طھظ†ظ‚ظ„ ظپظٹ ط§ظ„ظ€ infinite canvas
- `state.selectedId` â€” primary selection (ط¨طھطھط³ظ†ظƒ ظ…ط¹ `selectedIds[0]`)
- `state.selectedIds` â€” multi-selection array
- `state.selectedFrameId` â€” ط§ظ„ظ€ frame ط§ظ„ظ†ط´ط· ط­ط§ظ„ظٹط§ظ‹

### Helper Functions

| ط§ظ„ط¯ط§ظ„ط© | ط§ظ„ظˆط¸ظٹظپط© |
|--------|---------|
| `selectLayer(id, isMulti, isRange)` | ط¨طھط­ط¯ط¯ layer ظˆط§ط­ط¯طŒ ط£ظˆ ط¨طھط¶ظٹظپ ظ„ظ„طھط­ط¯ظٹط¯ ط§ظ„ظ…طھط¹ط¯ط¯ (`isMulti`)طŒ ط£ظˆ ط¨ط­ط¯ظٹط¯ ظ†ط·ط§ظ‚ (`isRange`) |
| `addSelectLayer(id)` | ط¨طھط¶ظٹظپ layer ظ„ظ„طھط­ط¯ظٹط¯ ط§ظ„ظ…طھط¹ط¯ط¯ |
| `clearSelection()` | ط¨طھظ…ط³ط­ ظƒظ„ ط§ظ„طھط­ط¯ظٹط¯ |
| `getSelectedIds()` | ط¨ظٹط±ط¬ط¹ array ط¨ظƒظ„ ط§ظ„ظ€ IDs ط§ظ„ظ…ط­ط¯ط¯ط© (ط¨ظٹط¯ظ…ط¬ `selectedId` + `selectedIds`) |
| `getTransformTargets(ids)` | ط¨ظٹط­ظˆظ„ ط£ظٹ طھط­ط¯ظٹط¯ (ط­طھظ‰ ظ„ظˆ ظپظٹظ‡ Groups) ظ„ظ‚ط§ط¦ظ…ط© ط§ظ„ظ€ leaf layers ط§ظ„ط­ظ‚ظٹظ‚ظٹط© |
| `getLayerBounds(layer)` | ط¨ظٹط­ط³ط¨ AABB ظ…ط¯ظˆط± ظ„ظ€ layer ظˆط§ط­ط¯ (ط¨ظٹطھط¹ط§ظ…ظ„ ظ…ط¹ Groups ط¨ط§ظ„ظ€ recursion) |
| `getSelectionBounds(ids)` | ط¨ظٹط­ط³ط¨ AABB ظ…ط¯ظˆط± ظ„ظƒظ„ ط§ظ„ظ€ IDs ط§ظ„ظ…ط­ط¯ط¯ط© |
| `getLayerCapabilities(layer)` | SSOT ظ„ظ„طھط­ظƒظ… ط§ظ„ظ…طھط§ط­ ظ„ظƒظ„ ظ†ظˆط¹ layer |
| `currentFrame()` | ط¨ظٹط±ط¬ط¹ ط§ظ„ظ€ frame ط§ظ„ظ†ط´ط· ط£ظˆ fallback ط¢ظ…ظ† ظ„ظˆ ظ…ظپظٹط´ frames |

---

## ط£ظ†ظˆط§ط¹ ط§ظ„ظ€ Layers

### 1. Image/Frame Layer

**ط§ظ„ط¥ظ†ط´ط§ط،:** ط£ط¯ط§ط© Frame (F) ط£ظˆ ط³ط­ط¨ ظ…ظ„ظپ ط¹ظ„ظ‰ ط§ظ„ظ€ canvas
**ط§ظ„طھظ…ظٹظٹط²:** `textLayer: false` ظˆ `shapeType: null`
**ط§ظ„ط§ط³طھط®ط¯ط§ظ…:** ط¹ط±ط¶ طµظˆط± ظˆظپظٹط¯ظٹظˆ ط¯ط§ط®ظ„ frame (browser/phone/laptop/tablet/none)

### 2. Text Layer

**ط§ظ„ط¥ظ†ط´ط§ط،:** ط£ط¯ط§ط© Text (T)
**ط§ظ„طھظ…ظٹظٹط²:** `textLayer: true`
**ط§ظ„ط§ط³طھط®ط¯ط§ظ…:** ظ†طµظˆطµ ظ…ط¹ طھط­ظƒظ… ظƒط§ظ…ظ„ ظپظٹ ط§ظ„ط®ط· ظˆط§ظ„ط­ط¬ظ… ظˆط§ظ„ظ„ظˆظ† ظˆط§ظ„ظ…ط­ط§ط°ط§ط©
**ط§ظ„طھط¹ط¯ظٹظ„:** Double-click ط¹ظ„ظ‰ ط§ظ„ظ€ layer ظٹط¯ط®ظ„ ظˆط¶ط¹ ط§ظ„ظƒطھط§ط¨ط© ط§ظ„ظ…ط¨ط§ط´ط± (WYSIWYG)

### 3. Shape Layer

**ط§ظ„ط¥ظ†ط´ط§ط،:** ط£ط¯ط§ط© Shape (R)
**ط§ظ„طھظ…ظٹظٹط²:** `shapeType` = rectangle / circle / line / triangle
**ط§ظ„ط§ط³طھط®ط¯ط§ظ…:** ط£ط´ظƒط§ظ„ ظ‡ظ†ط¯ط³ظٹط© ط¨ط£ظ„ظˆط§ظ† ظ…ط®طµطµط©

### 4. Group Layer

**ط§ظ„ط¥ظ†ط´ط§ط،:** Ctrl+G ظ…ط¹ طھط­ط¯ظٹط¯ ط¹ط¯ط© layers
**ط§ظ„طھظ…ظٹظٹط²:** `isGroup: true`
**ط§ظ„ط§ط³طھط®ط¯ط§ظ…:** طھظ†ط¸ظٹظ… ط§ظ„ظ€ layers ظپظٹ ظ…ط¬ظ…ظˆط¹ط§طھ (container ظ…ظ†ط·ظ‚ظٹ ظپظ‚ط·)
**ط§ظ„ط®ط²مƒ¼مƒ³:** ظ…ظپظٹط´ geometry ظ…ط®ط²ظ‘ظ† â€” ط§ظ„ظ€ bounds ط¨طھط­ط³ط¨ live ظ…ظ† ط§ظ„ط£ط·ظپط§ظ„ ط¹ط¨ط± `getLayerBounds(group)` â†’ `getSelectionBounds(children)`
**ط§ظ„طھط­ظƒظ…:** panel ط¨ط³ظٹط· (ط§ط³ظ… + Ungroup + ط¹ط¯ط¯ ط§ظ„ط£ط·ظپط§ظ„) â€” ظ…ظپظٹط´ Transform/Appearance/Effects

### 5. Background Layer (ط®ط§طµ)

**ط§ظ„طھط­ط¯ظٹط¯:** `state.selectedId === 'BG'`
**ط§ظ„ط®ط²مƒ¼مƒ³:** `state.bgLayer` (ظ…ط´ ظپظٹ `state.layers`)
**ط§ظ„ط§ط³طھط®ط¯ط§ظ…:** طµظˆط±ط© ط®ظ„ظپظٹط© ظ…ط«ط¨طھط© ط¹ظ†ط¯ (0,0) ط¨ط­ط¬ظ… ط§ظ„ظ€ canvas ظƒظ„ظ‡

---

## ط§ظ„طھط­ظƒظ… ظپظٹ ظƒظ„ Layer Type

### Property Applicability Matrix (per shapeType)

| ط§ظ„ط®ط§طµظٹط© | Image | Text | rectangle | circle | triangle | line | Group | BG |
|---------|:-----------:|:----:|:---------:|:------:|:--------:|:----:|:-----:|:--:|
| **TRANSFORM** |||||||||
| X / Y position | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Width / Height | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Lock aspect ratio | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Rotate (-180 to 180) | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Scale (10% to 300%) | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| **APPEARANCE** |||||||||
| Opacity (0-100%) | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | âœ… |
| Corner radius (master) | âœ… | âœ… | âœ… | â‌Œ | âœ… (vertex) | â‌Œ | â‌Œ | â‌Œ |
| Per-corner radius (TL/TR/BL/BR) | âœ… | âœ… | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| Drop shadow (sm/md/lg/xl) | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Style preset (glass/outlined...) | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| **FILL & STROKE** |||||||||
| Fill color | â‌Œ | âœ… (bg box) | âœ… | âœ… | âœ… | â‌Œ | â‌Œ | â‌Œ |
| Stroke width (0-40px) | âœ… | â‌Œ | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Stroke color | âœ… | â‌Œ | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| **CONTENT** |||||||||
| Image picker / Upload / URL | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| Device Skin (browser/phone...) | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| **TYPOGRAPHY** |||||||||
| Font family / weight / size | â‌Œ | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| Line height / Letter spacing | â‌Œ | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| Text align (L/C/R/J) | â‌Œ | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| Text color | â‌Œ | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| **EFFECTS** |||||||||
| Drop shadow / Inner shadow | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Blur (0-40px) | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| **INTERACTIONS** |||||||||
| Drag on canvas | âœ… | âœ… | âœ… | âœ… | âœ… | âœ… | â‌Œ | â‌Œ |
| Resize handles | 8-point | 8-point | 8-point | 8-point | 8-point | **2 endpoints** | â‌Œ | â‌Œ |
| Crop mode | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |
| Inline text editing | â‌Œ | âœ… | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ | â‌Œ |

> **ظ…ظ„ط§ط­ط¸ط§طھ:**
>
> - **Circle:** ظ…ظپظٹظ‡ظˆط´ corner radius (ط§ظ„ط¯ط§ط¦ط±ط© ظ…ط§ظ„ظ‡ط§ط´ ط²ظˆط§ظٹط§)
> - **Triangle:** corner radius ظˆط§ط­ط¯ (vertex) ط¨ظٹطھط·ط¨ظ‚ ط¹ظ„ظ‰ ط§ظ„ط±ط¤ظˆط³ ط§ظ„ط«ظ„ط§ط«ط©
> - **Line:** ظ…ظپظٹظ‡ظˆط´ fill â€” ط¨ط³ stroke (width + color) + 2 endpoint handles
> - **Crop mode:** ط®ط§طµ ط¨ظ€ Image layer ط¨ط³ â€” ط¨ط§ظ‚ظٹ ط§ظ„ط£ظ†ظˆط§ط¹ ظ…ط´ ط¨طھطھظ‚طµ
> - **Text Fill:** ط¯ظ‡ ط®ظ„ظپظٹط© طµظ†ط¯ظˆظ‚ ط§ظ„ظ†طµ (background box)طŒ ظ…ط´ ظ„ظˆظ† ط§ظ„ط­ط±ظˆظپ
> - **Text Stroke:** ظ…ظڈط­ط°ظپ â€” ظ†ط§ط¯ط± ط§ظ„ط§ط³طھط®ط¯ط§ظ… ظˆظ…ظڈظƒظ„ظ‘ظپ ط¨طµط±ظٹظ‹ط§
> - **Group:** ظ…ظپظٹظ‡ظˆط´ transform/opacity/effects â€” ط¨ط³ container ظ…ظ†ط·ظ‚ظٹ. ط§ظ„ظ€ bounds ط¨طھط­ط³ط¨ live ظ…ظ† ط§ظ„ط£ط·ظپط§ظ„

---

## Right Panel Controls â€” ط§ظ„طھظپط§طµظٹظ„

### ط­ط§ظ„ط© â‘ : ظ„ط§ ظٹظˆط¬ط¯ Frame (Empty State)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  No frames yet         â”‚
â”‚  Press [F] to draw     â”‚
â”‚  a frame, or drop      â”‚
â”‚  an image on canvas    â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط­ط§ظ„ط© â‘،: Group ظ…ط­ط¯ط¯ (Group Properties)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  [Group name]          â”‚  â†گ editable inline rename
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  ًں”’                    â”‚  â†گ Lock/Unlock
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [Ungroup (N layers)]  â”‚  â†گ ظپظƒ طھط¬ظ…ظٹط¹ + ط¹ط¯ط¯ ط§ظ„ط£ط·ظپط§ظ„
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

> **ظ…ظ„ط§ط­ط¸ط©:** Group panel ط¨ط³ظٹط· â€” ظ…ظپظٹط´ Transform/Appearance/Effects. ط§ظ„ظ€ bounds ط¨طھط­ط³ط¨ live ظ…ظ† ط§ظ„ط£ط·ظپط§ظ„.

### ط­ط§ظ„ط© â‘¢: ظ„ط§ ظٹظˆط¬ط¯ Layer ظ…ط­ط¯ط¯ (Canvas Properties)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  CANVAS                â”‚
â”‚  W [1600]  H [1200]   â”‚  â†گ ط£ط¨ط¹ط§ط¯ ط§ظ„ظ€ frame ط§ظ„ط­ط§ظ„ظٹ
â”‚  Preset [Custom â–¾]     â”‚  â†گ Desktop/HD/Social/Square/Story/iPhone/QHD/4K
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  BACKGROUND            â”‚
â”‚  [-gradient grid]      â”‚  â†گ 12 طھط¯ط±ط¬ ط¬ط§ظ‡ط² (Noir, Cyber, Sunset, Ocean...)
â”‚  [image thumbnails]    â”‚  â†گ طµظˆط± ظ…ط±ظپظˆط¹ط© ظ…ظ† ط§ظ„ط³ظٹط±ظپط±
â”‚  [Upload]              â”‚  â†گ ط±ظپط¹ طµظˆط±ط© ط®ظ„ظپظٹط©
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  CANVAS FX             â”‚
â”‚  Scene: [None â–¾]       â”‚  â†گ Soft Shadow / Abstract Shapes
â”‚  VFX: [None â–¾]         â”‚  â†گ Vignette / Film Grain / Chromatic / Tilt-Shift
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط­ط§ظ„ط© â‘£: Layer ظ…ط­ط¯ط¯ ظˆط§ط­ط¯ (Layer Properties)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  [Layer name]          â”‚  â†گ editable inline rename
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  âٹ• ًں”² â¬› â—€ â›¶ ًں”’ ًں—‘ï¸ڈ  â”‚  â†گ Quick Actions
â”‚  dup center front back crop lock delete â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  TRANSFORM             â”‚
â”‚  X [___]  Y [___]      â”‚
â”‚  W [___]  H [___] [ًں”—] â”‚  â†گ aspect ratio lock
â”‚  â†» [-180 to 180]       â”‚  â†گ rotate slider
â”‚  âٹ‍ [10% to 300%]      â”‚  â†گ scale slider
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  APPEARANCE            â”‚
â”‚  Opacity [0-100%]      â”‚
â”‚  Radius  [0-400px]     â”‚
â”‚  â”ŒTLâ”گâ”ŒTRâ”گ              â”‚  â†گ per-corner radius
â”‚  â””BLâ”کâ””BRâ”ک              â”‚
â”‚  Shadow [none/sm/md/lg/xl] â”‚
â”‚  Style  [cards grid]   â”‚  â†گ default/glass_light/glass_dark/liquid_glass
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  FILL (shapes & text)  â”‚
â”‚  [â– ] color picker      â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  STROKE                â”‚
â”‚  Width [0-40px]        â”‚
â”‚  [â– ] color picker      â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  CONTENT (images)      â”‚
â”‚  [image grid picker]   â”‚
â”‚  [Upload] [URL input]  â”‚
â”‚  [âœ‚ Crop] [âœ¨ Remove BG]â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  DEVICE SKIN            â”‚
â”‚  [Browser][Phone]      â”‚
â”‚  [Laptop][Tablet][None]â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  EFFECTS               â”‚
â”‚  [+ Add Effect]        â”‚
â”‚  â—‹ Drop Shadow         â”‚
â”‚    X[4] Y[4] B[12]     â”‚
â”‚    [â–  color]           â”‚
â”‚  â—‹ Inner Shadow        â”‚
â”‚  â—‹ Blur [0-40px]       â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط­ط§ظ„ط© â‘¤: Text Layer ظ…ط­ط¯ط¯

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  TRANSFORM             â”‚  â†گ (ظ†ظپط³ ط§ظ„ظپظˆظ‚)
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  TYPOGRAPHY            â”‚
â”‚  Font [Inter â–¾]        â”‚  â†گ ظ…ظ† ظ…ظƒطھط¨ط© ط§ظ„ط³ظٹط±ظپط±
â”‚  Weight [Regular â–¾]    â”‚  â†گ 300-900
â”‚  Size [16]  LH [1.5]   â”‚
â”‚  LS [0]                â”‚  â†گ letter spacing
â”‚  [L][C][R][J]  align   â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  TEXT COLOR            â”‚
â”‚  [â– ] [#FFFFFF]         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  APPEARANCE            â”‚  â†گ (ظ†ظپط³ ط§ظ„ظپظˆظ‚)
â”‚  EFFECTS               â”‚  â†گ (ظ†ظپط³ ط§ظ„ظپظˆظ‚)
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط­ط§ظ„ط© â‘¥: Multi-Select (ط¹ط¯ط¯ layers > 1)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  MULTI-SELECT (N)      â”‚  â†گ ط¹ط¯ط¯ ط§ظ„ظ€ layers ط§ظ„ظ…ط­ط¯ط¯ط©
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  X [___]  Y [___]      â”‚  â†گ bounds ط¨طھط§ط¹ ظƒظ„ ط§ظ„ظ€ layers
â”‚  W [___]  H [___]      â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [Group]  [Ungroup]    â”‚  â†گ طھط¬ظ…ظٹط¹ / ظپظƒ طھط¬ظ…ظٹط¹
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  ALIGN                 â”‚
â”‚  [â«·][â«؟][â«¸]            â”‚  â†گ left / center-h / right
â”‚  [â« ][â«،][â«¢]            â”‚  â†گ top / center-v / bottom
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  DISTRIBUTE            â”‚
â”‚  [â«¶] [â«·]              â”‚  â†گ horizontal / vertical
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [Delete All]          â”‚  â†گ ط­ط°ظپ ظƒظ„ ط§ظ„ظ€ layers ط§ظ„ظ…ط­ط¯ط¯ط©
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط­ط§ظ„ط© â‘¦: Crop Mode

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  âœ‚ Crop Mode           â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Top    [0-95%]        â”‚
â”‚  Right  [0-95%]        â”‚
â”‚  Bottom [0-95%]        â”‚
â”‚  Left   [0-95%]        â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [Cancel]   [âœ“ Done]   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

---

## Canvas Logic â€” ظ…ظ†ط·ظ‚ ط§ظ„ظ€ Canvas

### ط§ظ„ظ€ State (v2)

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

- ط§ظ„ظ€ `state.frames` ط¨طھط¨ط¯ط£ ظپط§ط¶ظٹط© `[]`
- `selectedFrameId` ط¨ظٹط¨ط¯ط£ `null`
- `renderCanvas()` ط¨ظٹط®ظپظٹ ط§ظ„ظ€ canvas ظˆظٹط¹ط±ط¶ ط±ط³ط§ظ„ط© "No frames yet"
- ط£ظˆظ„ frame ط¨ظٹطھط®ظ„ظ‚ ط¨ط§ظ„ظ€ DRAW_FRAME tool (F) ظˆط¨طھطھط³ظ…ط§ "Frame 1" طھظ„ظ‚ط§ط¦ظٹط§ظ‹
- `_screenToWorkspace()` ط¨ظٹط­ظˆظ„ screen coords ظ„ظ€ workspace coords ط¹ط´ط§ظ† drag-to-create ظٹط´طھط؛ظ„ ط­طھظ‰ ظ„ظˆ ط§ظ„ظ€ canvas ظ…ط®ظپظٹ

### Migration (v1 â†’ v2)

- `upgradeStateToV2(old)` ط¨ظٹط­ظˆظ‘ظ„ drafts ط§ظ„ظ‚ط¯ظٹظ…ط© (single canvas) ظ„ظ€ v2 (viewport + frames)
- ط¨ظٹطھط£ظƒط¯ `state.schema_version < 2` ط¹ظ„ظ‰ load ظˆط¨ظٹط¹ظ…ظ„ upgrade طھظ„ظ‚ط§ط¦ظٹط§ظ‹
- ط¨ظٹط­ظˆظ‘ظ„ `canvas.width/height` ظ„ظ€ `frames[0].width/height`
- ط¨ظٹط­ظˆظ‘ظ„ ظƒظ„ ط§ظ„ظ€ layers ظˆطھط¶ظٹظپ `frameId: 'frame_1'`

### Group Geometry Cleanup

- `cleanupStaleGroupBounds(state)` ط¨ظٹط­ط°ظپ `x/y/width/height/rotate/scale` ظ…ظ† ط£ظٹ Group ظپظٹ ط§ظ„ظ€ drafts ط§ظ„ظ‚ط¯ظٹظ…ط©
- ط¨ظٹطھظ†ظپط° unconditionally ط¹ظ„ظ‰ load (idempotent)
- ط¨ط¹ط¯ ط§ظ„طھظ†ط¸ظٹظپطŒ ط§ظ„ظ€ bounds ط¨طھط­ط³ط¨ live ظ…ظ† ط§ظ„ط£ط·ظپط§ظ„ ط¹ط¨ط± `getLayerBounds(group)`

### Capability System

`getLayerCapabilities(layer)` ظ‡ظˆ SSOT ظ„ظ„طھط­ظƒظ… ط§ظ„ظ…طھط§ط­ ظ„ظƒظ„ ظ†ظˆط¹ layer:

```javascript
getLayerCapabilities(layer) â†’ {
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

> **ظ…ظ„ط§ط­ط¸ط© ظ„ظ„ظ€ Groups:** `getLayerBounds(group)` ط¨ظٹط­ط³ط¨ ط§ظ„ظ€ bounds live ظ…ظ† ط§ظ„ط£ط·ظپط§ظ„. ظ…ظپظٹط´ x/y/width/height ظ…ط®ط²ظ‘ظ†ط© ط¹ظ„ظ‰ ط§ظ„ظ€ Group.

### Infinite Canvas Rendering

`renderCanvas()` ط¨ظٹط­طھط³ط¨ workspace ط¨ظ†ط§ط،ظ‹ ط¹ظ„ظ‰ ظƒظ„ ط§ظ„ظ€ frames:

1. ط¨ظٹط­ط³ط¨ bounding box ظ„ظƒظ„ ط§ظ„ظ€ frames ظ…ط¹ padding (200px)
2. ط¨ظٹط­ط¯ط¯ `wsW أ— wsH` (workspace width/height)
3. ط¨ظٹط­ط³ط¨ `wsOffsetX/Y` ط¹ط´ط§ظ† ظƒظ„ frame ظٹط¸ظ‡ط± ظپظٹ ظ…ظƒط§ظ†ظ‡ ط§ظ„طµط­
4. ط¨ظٹط¹ط±ط¶ ظƒظ„ frame ظƒظ€ `div.frame-container` positioned absolutely
5. ظƒظ„ frame ظپظٹظ‡: bgGradient + bgLayer + bgNoise + bgBlur + shadowScene + vfx + layers
6. ط§ظ„ظ€ layers ط¨طھطھط³ط§ظپظ„طھط± ط¨ظ€ `frameId` â€” ظƒظ„ frame ط¨ط³ ط¨ظٹط¹ط±ط¶ ط§ظ„ظ€ layers ط¨طھط§ط¹طھظ‡

### Snapping During Drag

ط§ظ„ظ€ snap ط¨ظٹطھط­ظ‚ظ‚ ط£ط«ظ†ط§ط، ط³ط­ط¨ ط§ظ„ظ€ layer:

- **SNAP_THRESHOLD:** 6px
- **ط¨ظٹطھط´ظٹظƒ:** edges ظˆ centers ط¨طھط§ط¹ ظƒظ„ ط§ظ„ظ€ layers ط§ظ„طھط§ظ†ظٹط©
- **Canvas center snap:** ط¨ظٹطھط´ظٹظƒ center ط¨طھط§ط¹ ط§ظ„ظ€ frame ط§ظ„ط­ط§ظ„ظٹ
- **ظ…ظپظٹط´ visual guide lines:** ط§ظ„ظ€ snap ط¨ظٹط·ط¨ظ‘ظ‚ طµط§ظ…طھ ظ…ظ† ط؛ظٹط± ط®ط·ظˆط· ط¥ط±ط´ط§ط¯ظٹط© ظ…ط±ط¦ظٹط©

### Alignment & Distribution

#### Align (`alignSelectedLayers(alignment)`)

| ط§ظ„ط§طھط¬ط§ظ‡ | ط§ظ„ظˆط¸ظٹظپط© |
|---------|---------|
| `left` | ط¨ظٹط­ط· ظƒظ„ ط§ظ„ظ€ layers ط¹ظ„ظ‰ ط´ظ…ط§ظ„ ط§ظ„ظ€ bounds |
| `center-h` | ط¨ظٹط­ط· ظƒظ„ ط§ظ„ظ€ layers ظپظٹ ط§ظ„ظ†طµ ط£ظپظ‚ظٹط§ظ‹ |
| `right` | ط¨ظٹط­ط· ظƒظ„ ط§ظ„ظ€ layers ط¹ظ„ظ‰ ظٹظ…ظٹظ† ط§ظ„ظ€ bounds |
| `top` | ط¨ظٹط­ط· ظƒظ„ ط§ظ„ظ€ layers ظپظˆظ‚ ط§ظ„ظ€ bounds |
| `center-v` | ط¨ظٹط­ط· ظƒظ„ ط§ظ„ظ€ layers ظپظٹ ط§ظ„ظ†طµ ط¹ظ…ظˆط¯ظٹط§ظ‹ |
| `bottom` | ط¨ظٹط­ط· ظƒظ„ ط§ظ„ظ€ layers طھط­طھ ط§ظ„ظ€ bounds |

> **ظ…ظ„ط§ط­ط¸ط©:** ط¨ظٹط­طھط§ط¬ `ids.length >= 2`

#### Distribute (`distributeSelectedLayers(direction)`)

| ط§ظ„ط§طھط¬ط§ظ‡ | ط§ظ„ظˆط¸ظٹظپط© |
|---------|---------|
| `h` | ط¨ظٹظˆط²ظ‘ط¹ ط§ظ„ظ€ layers ط¨ط§ظ„طھط³ط§ظˆظٹ ط£ظپظ‚ظٹط§ظ‹ |
| `v` | ط¨ظٹظˆط²ظ‘ط¹ ط§ظ„ظ€ layers ط¨ط§ظ„طھط³ط§ظˆظٹ ط¹ظ…ظˆط¯ظٹط§ظ‹ |

> **ظ…ظ„ط§ط­ط¸ط©:** ط¨ظٹط­طھط§ط¬ `ids.length >= 3`

### Grouping

#### `groupSelectedLayers()`

1. ط¨ظٹط¬ظ…ط¹ ظƒظ„ ط§ظ„ظ€ IDs ط§ظ„ظ…ط­ط¯ط¯ط© (ظ…ط§ط¹ط¯ط§ BG)
2. ط¨ظٹهˆ›é€  group ID ط¬ط¯ظٹط¯
3. ط¨ظٹط£ظƒط¯ `parentId` ط¹ظ„ظ‰ ظƒظ„ child
4. ط¨ظٹهˆ›é€  Group layer ط¬ط¯ظٹط¯ ظ…ط¹ `isGroup: true` â€” **ظ…ظپظٹط´ x/y/width/height** (ط§ظ„ظ€ bounds ط¨طھط­ط³ط¨ live)

#### `ungroupSelectedLayers()`

1. ط¨ظٹclear `parentId` ظ…ظ† ظƒظ„ ط§ظ„ظ€ children
2. ط¨ظٹط­ط°ظپ ط§ظ„ظ€ Group layer
3. ط¨ظٹط­ط¯ط¯ ط§ظ„ظ€ children ط§ظ„ظ„ظٹ ط§طھظپط±ط¬طھ (ظ…ط´ ط¨ظٹطھظ…ط³ط­ ط§ظ„طھط­ط¯ظٹط¯)

#### `getLayerBounds(group)`

1. ط¨ظٹط¬ظ…ط¹ IDs ط§ظ„ظ€ children ظ…ظ† `state.layers` (ط¨ط§ظ„ظ€ `parentId`)
2. ط¨ظٹظ†ط§ط¯ظٹ `getSelectionBounds(childIds)` ط¹ط´ط§ظ† ظٹط­ط³ط¨ ط§ظ„ظ€ bounds live
3. ظ„ظˆ ط§ظ„ظ€ Group ظپط§ط¶ظٹطŒ ط¨ظٹط±ط¬ط¹ `null`

### Export

| ط§ظ„ظپط¹ظ„ | ط§ظ„ظ†طھظٹط¬ط© |
|-------|---------|
| **Export Current Frame** | ط¨ظٹexport ط§ظ„ظ€ frame ط§ظ„ط­ط§ظ„ظٹ ظƒظ€ PNG ط¹ط¨ط± `snapshotCanvasElement()` |
| **Export All Frames** | ط¨ظٹiterate ظƒظ„ ط§ظ„ظ€ framesطŒ ط¨ظٹط­ظˆظ„ `selectedFrameId` ظ„ظƒظ„ ظˆط§ط­ط¯طŒ ظˆط¨ظٹexport ظƒظ„ ظˆط§ط­ط¯ PNG ظ…ظ†ظپطµظ„ |
| **WebM Video** | ط¨ظٹطµظˆط± 100 frame @ 20fps ظپظٹ 5 ط«ط§ظ†ظٹط© WebM clip |

---

## Keyboard Shortcuts

### Tools

| ط§ظ„ظ…ظپطھط§ط­ | ط§ظ„ظپط¹ظ„ |
|---------|-------|
| `V` | ط£ط¯ط§ط© Select/Move |
| `F` | ط£ط¯ط§ط© Frame (ظ„ط±ط³ظ… frame ط¬ط¯ظٹط¯) |
| `R` | ط£ط¯ط§ط© Shape |
| `T` | ط£ط¯ط§ط© Text |

### Selection & Transform

| ط§ظ„ظ…ظپطھط§ط­ | ط§ظ„ظپط¹ظ„ |
|---------|-------|
| `Escape` | ط±ط¬ظˆط¹ ظ„ظ€ Select / ط¥ظ„ط؛ط§ط، طھط­ط¯ظٹط¯ / ط§ظ„ط®ط±ظˆط¬ ظ…ظ† Crop |
| `Delete` / `Backspace` | ط­ط°ظپ ط§ظ„ظ€ layer ط§ظ„ظ…ط­ط¯ط¯ |
| `Arrow keys` | طھط­ط±ظٹظƒ 1px |
| `Shift + Arrows` | طھط­ط±ظٹظƒ 10px |
| `Ctrl+D` | طھظƒط±ط§ط± ط§ظ„ظ€ layer |
| `Shift+Resize` | ظ‚ظپظ„ aspect ratio |
| `Alt+Resize` | resize ظ…ظ† ط§ظ„ظ†طµ (center) |
| `Alt+Drag` | طھظƒط±ط§ط± ط¹ظ„ظ‰ ط§ظ„ط³ط­ط¨ (+20px offset) |

### Edit

| ط§ظ„ظ…ظپطھط§ط­ | ط§ظ„ظپط¹ظ„ |
|---------|-------|
| `Ctrl+C` | ظ†ط³ط® ط§ظ„ظ€ layer ط§ظ„ظ…ط­ط¯ط¯ |
| `Ctrl+V` | ظ„طµظ‚ |
| `Ctrl+Z` | طھط±ط§ط¬ط¹ (Undo) |
| `Ctrl+Shift+Z` / `Ctrl+Y` | ط¥ط¹ط§ط¯ط© (Redo) |

### Layers & Organization

| ط§ظ„ظ…ظپطھط§ط­ | ط§ظ„ظپط¹ظ„ |
|---------|-------|
| `Ctrl+G` | طھط¬ظ…ظٹط¹ ط§ظ„ظ€ layers ط§ظ„ظ…ط­ط¯ط¯ط© |
| `Ctrl+Shift+G` | ظپظƒ ط§ظ„طھط¬ظ…ظٹط¹ |

### Navigation

| ط§ظ„ظ…ظپطھط§ط­ | ط§ظ„ظپط¹ظ„ |
|---------|-------|
| `Space+Drag` | طھظ…ط±ظٹط± ط§ظ„ظ€ viewport (hand tool ظ…ط¤ظ‚طھ) |
| `Ctrl+Scroll` | طھظƒط¨ظٹط±/طھطµط؛ظٹط± |
| `Ctrl+Shift+P` | ط¥ط¹ط¯ط§ط¯ط§طھ ط§ظ„ظ€ Canvas |

---

## On-Canvas Interactions

| ط§ظ„ظپط¹ظ„ | ط§ظ„ظ†طھظٹط¬ط© |
|-------|---------|
| **Drag layer** | طھط­ط±ظٹظƒ ط§ظ„ظ€ layer (ط¨ط§ط³طھط®ط¯ط§ظ… `applyLayerTransform()` â€” ظ…ظپظٹط´ `renderAll()` ط£ط«ظ†ط§ط، ط§ظ„ظ€ drag) |
| **Alt+Drag** | طھظƒط±ط§ط± ط§ظ„ظ€ layer (+20px offset) ط«ظ… ط³ط­ط¨ ط§ظ„ظ†ط³ط®ط© |
| **Resize** | 8 handles ط­ظˆظ„ ط§ظ„ظ€ layer (minimum: 40أ—30px) |
| **Shift+Resize** | ظ‚ظپظ„ aspect ratio ط£ط«ظ†ط§ط، ط§ظ„ظ€ resize |
| **Alt+Resize** | resize ظ…ظ† ط§ظ„ظ†طµ (center) |
| **Crop** | 4 handles ط¨ط±طھظ‚ط§ظ„ظٹط© â€” ط¨طھظ‚طµ ط§ظ„طµظˆط±ط© ظˆطھط­ظپط¸ظ‡ط§ |
| **Double-click text** | ظˆط¶ط¹ ط§ظ„ظƒطھط§ط¨ط© ط§ظ„ظ…ط¨ط§ط´ط± (textarea inline) |
| **Space+drag** | طھظ…ط±ظٹط± ط§ظ„ظ€ viewport (hand tool ظ…ط¤ظ‚طھ) |
| **File drop** | ط¥ط¶ط§ظپط© طµظˆط±ط© ظƒظ€ layer ط¬ط¯ظٹط¯ |
| **Drag-to-create** | ط±ط³ظ… frame/text/shape ط¨ط§ظ„ظ…ط§ظˆط³ |

---

## Layer List (Left Panel)

ط§ظ„ظ€ layer list ط¨طھط¹ط±ط¶ ط§ظ„ظ€ layers ط¨ط´ظƒظ„ ط´ط¬ط±ظٹ (tree) ظ…ط±طھط¨ ط­ط³ط¨ ط§ظ„ظ€ frame:

```
â–¸ Frame 1                    â†گ frame header (click ظ„طھط­ط¯ظٹط¯ ط§ظ„ظ€ frame)
  â–¾ Group A                  â†گ group (click ظ„طھط­ط¯ظٹط¯)
    image_layer              â†گ child layer
    text_layer               â†گ child layer
  rectangle_layer            â†گ layer ظپظٹ ط§ظ„ظ€ frame
â–¸ Frame 2
  circle_layer
```

### ظƒظ„ Layer Item ظپظٹظ‡

| ط§ظ„ط¹ظ†طµط± | ط§ظ„ظˆط¸ظٹظپط© |
|--------|---------|
| **Thumb** | طµظˆط±ط© ظ…طµط؛ط±ط© ط£ظˆ ظ„ظˆظ† ط§ظ„ظ€ layer |
| **Name** | ط§ط³ظ… ط§ظ„ظ€ layer (editable inline ط¨ط§ظ„ظ€ double-click) |
| **Dimensions** | `Wأ—H` ط¨طھط§ط¹ ط§ظ„ظ€ layer |
| **ًں‘پ button** | ط¥ط¸ظ‡ط§ط±/ط¥ط®ظپط§ط، (`hidden` property) |
| **ًں”’ button** | ظ‚ظپظ„/ظپطھط­ ط§ظ„ظ‚ظپظ„ (`locked` property) |
| **âœ• button** | ط­ط°ظپ ط§ظ„ظ€ layer |

### Interaction ظ…ط¹ ط§ظ„ظ€ Layer List

| ط§ظ„ظپط¹ظ„ | ط§ظ„ظ†طھظٹط¬ط© |
|-------|---------|
| **Click** | طھط­ط¯ظٹط¯ ط§ظ„ظ€ layer |
| **Ctrl+Click** | طھط­ط¯ظٹط¯ ظ…طھط¹ط¯ط¯ (ط¨ظٹط¶ظٹظپ ظ„ظ„ظ€ selection) |
| **Shift+Click** | طھط­ط¯ظٹط¯ ظ†ط·ط§ظ‚ |
| **Double-click** | طھط؛ظٹظٹط± ط§ظ„ط§ط³ظ… (inline rename) |
| **Right-click** | ظ‚ط§ط¦ظ…ط© ط³ظٹط§ظ‚ (12 ط£ظ…ط±) |
| **Drag & drop** | ط¥ط¹ط§ط¯ط© طھط±طھظٹط¨ (طھط؛ظٹظٹط± z-order) |

---

## Context Menu (Right-Click)

| ط§ظ„ط£ظ…ط± | ط§ظ„ط§ط®طھطµط§ط± | ط§ظ„ظپط¹ظ„ |
|-------|----------|-------|
| Group Selection | `Ctrl+G` | طھط¬ظ…ظٹط¹ ط§ظ„ظ…ط­ط¯ط¯ |
| Ungroup | `Ctrl+Shift+G` | ظپظƒ طھط¬ظ…ظٹط¹ |
| Frame Selection | `Ctrl+Alt+G` | ط¥ط·ط§ط± ط­ظˆظ„ ط§ظ„ظ…ط­ط¯ط¯ |
| Bring to Front | `Ctrl+]` | ظ†ظ‚ظ„ ظ„ظ„ط£ظ…ط§ظ… |
| Bring Forward | `]` | ظ†ظ‚ظ„ ظ„ظ„ط£ظ…ط§ظ… ط¨ط®ط·ظˆط© |
| Send to Back | `Ctrl+[` | ظ†ظ‚ظ„ ظ„ظ„ط®ظ„ظپ |
| Send Backward | `[` | ظ†ظ‚ظ„ ظ„ظ„ط®ظ„ظپ ط¨ط®ط·ظˆط© |
| Rename | `Ctrl+R` | طھط؛ظٹظٹط± ط§ظ„ط§ط³ظ… |
| Duplicate | `Ctrl+D` | طھظƒط±ط§ط± |
| Delete | `Delete` | ط­ط°ظپ |
| Lock/Unlock | `Ctrl+Shift+L` | ظ‚ظپظ„/ظپطھط­ |
| Hide/Show | `Ctrl+Shift+H` | ط¥ط®ظپط§ط،/ط¥ط¸ظ‡ط§ط± |

---

## Pipeline ط§ظ„ط±ط³ظ…

```
renderAll()                          â†گ ط§ظ„ط¯ط§ظ„ط© ط§ظ„ط±ط¦ظٹط³ظٹط© (طھط³طھط¯ط¹ظٹ ظƒظ„ ط­ط§ط¬ط©)
  â”œâ”€â”€ renderCanvas()                 â†گ ط¥ط¹ط§ط¯ط© ط¨ظ†ط§ط، ظƒظ„ DOM ط¨طھط§ط¹ ط§ظ„ظ€ canvas
  â”‚     â”œâ”€â”€ ط­ط³ط§ط¨ workspace bounds ط¨ظ†ط§ط،ظ‹ ط¹ظ„ظ‰ ظƒظ„ ط§ظ„ظ€ frames
  â”‚     â”œâ”€â”€ #canvasOuter â†’ ط£ط¨ط¹ط§ط¯ workspace أ— zoom
  â”‚     â”œâ”€â”€ #canvas â†’ transform: scale(zoom) + ط®ظ„ظپظٹط©
  â”‚     â””â”€â”€ ظ„ظƒظ„ frame:
  â”‚           â”œâ”€â”€ div.frame-container (positioned absolutely)
  â”‚           â”œâ”€â”€ BG layer (z=0, pointer-events: none)
  â”‚           â”œâ”€â”€ Noise overlay (z=1) â€” ظ„ظˆ bgNoise > 0
  â”‚           â”œâ”€â”€ Scene overlay (z=1 ط£ظˆ 999) â€” ظ„ظˆ shadowScene â‰  'none'
  â”‚           â”œâ”€â”€ VFX overlay (z=1000) â€” ظ„ظˆ vfx â‰  'none'
  â”‚           â””â”€â”€ ظƒظ„ layer ظپظٹ ط§ظ„ظ€ frame â†’ renderLayerEl()
  â”‚
  â”œâ”€â”€ renderLayerList()              â†گ ظ‚ط§ط¦ظ…ط© ط§ظ„ظ€ layers ظپظٹ ط§ظ„ظ€ left panel
  â”‚     â”œâ”€â”€ frame headers (â–¸ arrow)
  â”‚     â”œâ”€â”€ BG layer ظ„ظƒظ„ frame
  â”‚     â””â”€â”€ renderFrameLayers() â€” recursive tree
  â”‚
  â”œâ”€â”€ renderGradientGrid()           â†گ ط´ط¨ظƒط© ط§ظ„طھط¯ط±ط¬ط§طھ (dirty flag â€” DOM once)
  â”œâ”€â”€ renderBgImagePicker()          â†گ طµظˆط± ط§ظ„ط®ظ„ظپظٹط© (dirty flag â€” DOM once)
  â””â”€â”€ renderLayerControls()          â†گ ط§ظ„ظ€ right panel properties
        â”œâ”€â”€ empty state (No frames)
        â”œâ”€â”€ multi-select panel
        â”œâ”€â”€ canvas properties (no selection)
        â””â”€â”€ layer properties (single selection)
```

### Zoom

| ط§ظ„ظپط¹ظ„ | ط§ظ„ظ†طھظٹط¬ط© |
|-------|---------|
| `Ctrl + Scroll` | طھظƒط¨ظٹط±/طھطµط؛ظٹط± (0.9/1.1 per tick) |
| ط²ط± + | طھظƒط¨ظٹط± أ—1.25 |
| ط²ط± âˆ’ | طھطµط؛ظٹط± أ—1.25 |
| ط²ط± 100% | zoom = 1 |
| ط²ط± Fit | zoom = fitZoom() (ظ…ظ„ط§ط،ظ…ط© ط§ظ„ط´ط§ط´ط©) |
| `Ctrl+0` | zoom = 100% |
| `Ctrl+Shift+H` | Fit to window |

**ط§ظ„ظ†ط·ط§ظ‚:** 5% ط¥ظ„ظ‰ 400%
**ط§ظ„ط§ظپطھط±ط§ط¶ظٹ:** 40% (ط£ظˆ auto-fit ط£ظˆظ„ ظ…ط±ط©)
**ط§ظ„ط£ط¯ط§ط،:** `updateZoomTransform()` ط¨ظٹط¹ط¯ظ‘ظ„ CSS transform ط¨ط³ â€” ظ…ط´ ط¨ظٹط¹ظٹط¯ ط¨ظ†ط§ط، DOM (ظ…ظپظٹط´ flicker)

### ط§ظ„ط®ظ„ظپظٹط© (Background System) â€” ظ„ظƒظ„ Frame

#### Gradient

- 12 طھط¯ط±ط¬ ط¬ط§ظ‡ط²: Noir, Cyber, Sunset, Ocean, MeshA, MeshB, Wine, Forest, Bone, Coal, Cream, Dawn
- ط¨ظٹطھط·ط¨ظ‚ ظƒظ€ CSS `background` ط¹ظ„ظ‰ ط§ظ„ظ€ frame div
- ط¨ظٹ Clears طµظˆط±ط© ط§ظ„ط®ظ„ظپظٹط© ظ„ظˆ ظ…ظˆط¬ظˆط¯ط©

#### Image Background

- `frame.bgLayer` = `{ image, x, y, width, height, rotate, scale }`
- ط¨ظٹطھط·ط¨ظ‚ ط¹ظ†ط¯ (0,0) ط¨ط­ط¬ظ… ط§ظ„ظ€ frame ظƒظ„ظ‡
- **pointer-events: none** â€” ظ…ط´ ط¨ظٹطھظپط§ط¹ظ„ ظ…ط¹ ط§ظ„ظ…ط§ظˆط³
- ط¨ظٹط¯ط¹ظ… blur ط¹ط¨ط± `frame.bgBlur`

#### Noise Overlay

- SVG `feTurbulence` pattern
- `mix-blend-mode: overlay`
- opacity = `bgNoise / 100`

#### Shadow Scene

- `shadow`: ط¸ظ„ط§ظ„ ظ†ط§ط¹ظ…ط© (top-right, bottom-left)
- `shapes`: ط£ط´ظƒط§ظ„ ظ‡ظ†ط¯ط³ظٹط© ط¶ط¨ط§ط¨ظٹط© (circle, rect, ellipse)
- ىœ„ى¹ک: underlay (z=1) ط£ظˆ overlay (z=999)

#### VFX

- `vignette`: طھط¹طھظٹظ… ط§ظ„ط£ط·ط±ط§ظپ
- `grain`: ط·ط¨ظ‚ط© ط­ط¨ظٹط¨ط§طھ
- `chromatic`: ط§ظ†ط­ط±ط§ظپ ظ„ظˆظ†ظٹ (red/cyan edge bleed)
- `tilt_shift`: طھط¹طھظٹظ… ط£ط¹ظ„ظ‰ ظˆط£ط³ظپظ„
`

### PLAN.md

`markdown

# Mockup Studio â€” Development Plan & Progress

## Overview

A full-featured Figma-style mockup composer built as a single-page vanilla JS frontend
(`mockup_studio.html`) + Flask backend (`mockup.py`). Used to wrap screenshots in
browser/phone/laptop/tablet frames and stack them into Dribbble-style compositions.

---

## Architecture

| File | Role |
|---|---|
| `app/templates/mockup_studio.html` | Entire frontend (~5920 lines HTML+CSS+JS) |
| `app/routes/mockup.py` | Flask routes â€” fonts, images, drafts, folders |
| `app/__init__.py` | Flask app factory |
| `fonts/` | 43 font directories, 289 font files (.ttf/.otf/.woff/.woff2/.eot) |
| `package.json` | npm deps: `@imgly/background-removal@^1.7.0`, `onnxruntime-web@^1.26.0` |

---

## Layout (3-Tier Figma-Style)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  LEFT    â”‚        CENTER            â”‚  RIGHT           â”‚
â”‚  SIDEBAR â”‚                          â”‚  SIDEBAR         â”‚
â”‚          â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â”‚                  â”‚
â”‚ Layers   â”‚  â”‚   CANVAS           â”‚  â”‚  Contextual      â”‚
â”‚ Tree     â”‚  â”‚   (zoomable)       â”‚  â”‚  Properties      â”‚
â”‚          â”‚  â”‚                    â”‚  â”‚                  â”‚
â”‚ + Add    â”‚  â”‚   â”Œâ”€â”€Toolbarâ”€â”€â”گ   â”‚  â”‚  When nothing    â”‚
â”‚   Layer  â”‚  â”‚   â”‚ V T R F âœ¨â”‚   â”‚  â”‚  selected:       â”‚
â”‚          â”‚  â”‚   â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک   â”‚  â”‚  - Canvas dims   â”‚
â”‚ Group    â”‚  â”‚                    â”‚  â”‚  - BG color      â”‚
â”‚ Ungroup  â”‚  â”‚                    â”‚  â”‚  - Gradients     â”‚
â”‚          â”‚  â”‚                    â”‚  â”‚  - Image picker  â”‚
â”‚          â”‚  â”‚                    â”‚  â”‚  - Effects       â”‚
â”‚          â”‚  â”‚                    â”‚  â”‚  - Drafts        â”‚
â”‚          â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  â”‚                  â”‚
â”‚          â”‚                          â”‚  When layer      â”‚
â”‚          â”‚                          â”‚  selected:       â”‚
â”‚          â”‚                          â”‚  - Position/Size â”‚
â”‚          â”‚                          â”‚  - Typography    â”‚
â”‚          â”‚                          â”‚  - Fill/Stroke   â”‚
â”‚          â”‚                          â”‚  - Effects       â”‚
â”‚          â”‚                          â”‚  - BG Remover    â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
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

  // Stage 20 â€” Text Layer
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

  // Stage 20 â€” Shape Layer
  shapeType: null,         // 'rectangle' | 'circle' | 'line' | 'triangle'

  // Stage 20 â€” Hierarchy
  parentId: null,          // ID of parent group, or null for root
  isGroup: false,
  groupName: '',
  expanded: true,
}
```

---

## Completed Features

### Stage 18.x â€” Foundation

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

### Stage 19.x â€” Advanced Canvas

- [x] STYLE preset grid (19a)
- [x] BORDER corner presets (19a)
- [x] Per-side crop sliders T/R/B/L (19b)
- [x] Crop clip-path on content (19b.1 â†’ 19i)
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

### Stage 20 â€” Figma-Style Features (Current Session)

- [x] **ONNX Runtime import map** for background removal (importmap + named export)
- [x] **Bottom Toolbar** â€” 5 tools: Move(V), Text(T), Shape(R), Frame(F), BG Remove(âœ¨)
- [x] **Tool State Machine** â€” `setActiveTool()`, toggle on re-click, cursor change
- [x] **Keyboard shortcuts** â€” V/T/R/F for tools, Escape resets to Move
- [x] **Text Layer Colors** â€” `getCanvasBrightness()` for high-contrast defaults
- [x] **Font Auto-Discovery** â€” Backend `GET /api/fonts` scans `/fonts/`, frontend `loadFonts()` injects `@font-face` CSS
- [x] **Font dropdown** â€” Populated dynamically from `state.availableFonts`
- [x] **Contextual Right Sidebar** â€” `renderCanvasControls()` when nothing selected, `renderLayerControls()` when layer selected
- [x] **Canvas Properties** â€” Dimensions, presets (Dribbble/IG/Twitter/YouTube/custom), solid color picker, gradients, image picker
- [x] **Canvas Effects** â€” Noise, Blur, Shadow Scene, VFX (all wired dynamically)
- [x] **Drafts Panel** â€” Save/Load/Delete drafts with server persistence
- [x] **Layer Properties** â€” Position, size, rotation, opacity, fill, border, radius, shadow
- [x] **Typography Panel** â€” Font family, weight, size, line-height, letter-spacing, alignment, vertical-align
- [x] **Fill & Stroke Controls** â€” Color picker, opacity, visibility toggle
- [x] **Effects List Renderer** â€” Add/toggle/delete effects per layer
- [x] **BG Remove Button** â€” "âœ¨ Magic BG Remove" with event delegation
- [x] **Layer Hierarchy** â€” `parentId`, `createGroupFromSelection()`, `ungroupLayer()`
- [x] **Recursive Tree Rendering** â€” `renderLayerList()` with indent, toggle, group icons
- [x] **Multi-Select** â€” `state.selectedIds[]`, Ctrl+Click toggle, Shift+Click range
- [x] **Multi-Drag** â€” Drag all selected layers together
- [x] **Multi-Delete** â€” Delete/Backspace removes all selected layers
- [x] **Layer Tree Icons** â€” Text/Shape/Image/Group/Frame indicators
- [x] **Group Selection Button** â€” Selects entire group
- [x] **Ungroup Button** â€” In layer tree for group layers
- [x] **WYSIWYG Text Editing** â€” Inline `<textarea>` on canvas, auto-resize, Ctrl+Enter to commit, Esc to cancel
- [x] **Double-Click Text Edit** â€” Enter editing mode on double-click of text layer
- [x] **Edit Text Sidebar Button** â€” "âœڈï¸ڈ Edit Text on Canvas" replaces old textarea
- [x] **Auto-Delete Empty Text** â€” Empty layers auto-deleted on commit
- [x] **DRAW_FRAME Tool** â€” Click-and-drag with ghost frame preview, creates browser frame layer
- [x] **INSERT_SHAPE Tool** â€” Dropdown menu (rectangle/circle/line/triangle), click to place
- [x] **Shape Layer Renderer** â€” `_shapeLayerHTML()` generates SVG/CSS for each shape type
- [x] **Background Removal Module** â€” ES Module with `@imgly/background-removal@1.7.0`, named export, CDN config, progress tracking
- [x] **duplicateLayer Deep Copy** â€” Copies `crop`, `imageBox`, `radiusCorners`, `effects`
- [x] **Syntax Fix** â€” Removed extra `}` at line 3473, balanced braces (1022/1022)
- [x] **State Consistency** â€” `addLayer()` and `enterCropMode()` update both `selectedId` and `selectedIds`
- [x] **3-Tier Layout** â€” Left=C_layers, Center=Canvas+Toolbar, Right=Contextual

### Backend (mockup.py)

- [x] `GET /mockup-studio` â€” Renders Jinja2 template
- [x] `GET /mockup-studio/api/images` â€” Lists images in `images/` folder
- [x] `GET /mockup-studio/images/<filename>` â€” Serves image files
- [x] `GET /mockup-studio/api/fonts` â€” Scans `fonts/` directory, derives family names, returns JSON
- [x] `GET /mockup-studio/fonts/<path>` â€” Serves font files with correct MIME types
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

### Priority 1 â€” Critical Testing & Bug Fixes

- [ ] **Runtime test in browser** â€” Start Flask server, open in browser, verify no console errors
- [ ] **BG Removal CDN** â€” Verify `staticimgly.com` CDN loads correctly (was changed from `unpkg.com` due to CORS). Currently using `jsdelivr.net` â€” needs verification
- [ ] **Font dropdown population** â€” Verify `GET /api/fonts` returns correct JSON and fonts appear in dropdown
- [ ] **WYSIWYG text editing** â€” Test: click Text tool â†’ canvas â†’ type â†’ Ctrl+Enter saves â†’ Esc cancels
- [ ] **Double-click text edit** â€” Test: double-click existing text â†’ textarea appears â†’ edit â†’ commit
- [ ] **Multi-select on canvas** â€” Test: Ctrl+Click multiple layers â†’ drag group â†’ outlines visible
- [ ] **Multi-select drag** â€” Test: drag one of multiple selected layers, all move together
- [ ] **Grouping** â€” Test: select 2+ layers â†’ Ctrl+G â†’ collapses in tree â†’ expand/collapse works
- [ ] **Ungrouping** â€” Test: select group â†’ click ungroup â†’ children return to root
- [ ] **Shape placement** â€” Test: R â†’ click dropdown â†’ select shape â†’ click canvas â†’ shape appears
- [ ] **Frame drawing** â€” Test: F â†’ click-drag â†’ ghost frame follows mouse â†’ release creates frame
- [ ] **Contextual sidebar switch** â€” Test: click nothing = canvas props; click text = typography panel; click image = image props
- [ ] **Export PNG** â€” Test: export button â†’ renders at 1:1 â†’ downloads PNG
- [ ] **Draft save/load** â€” Test: save draft â†’ appears in tree â†’ load restores state

### Priority 2 â€” Known Issues

- [ ] **Flask 500 on `/api/folders`** â€” Database issue, separate from frontend. Needs DB migration or fix
- [ ] **BG Removal progress UI** â€” Currently only logs to console. Need visible progress bar in sidebar
- [ ] **BG Removal CDN reliability** â€” `jsdelivr.net` CDN for `@imgly/background-removal@1.7.0` â€” needs runtime testing. Previous `staticimgly.com` config was for the data models, not the library itself
- [ ] **withFullSizeCanvas restore** â€” After export, `state.selectedId` is restored but `state.selectedIds` is not (line 5365)

### Priority 3 â€” Missing Figma-Standard Features

- [ ] **Undo/Redo** â€” No undo stack exists. Need to implement state snapshots or command pattern
- [ ] **Copy/Paste layers** â€” Ctrl+C/Ctrl+V not implemented
- [ ] **Alignment tools** â€” No align left/center/right/top/middle/bottom or distribute
- [ ] **Canvas zoom** â€” No scroll-wheel zoom or pinch-to-zoom (only fit-to-window)
- [ ] **Z-index drag reorder** â€” Layers can only be moved up/down one step, not drag-reordered in tree
- [ ] **Layer locking from canvas** â€” Lock icon exists in tree but no lock toggle on canvas
- [ ] **Image upload** â€” No drag-drop upload or file picker (relies on backend `images/` folder)
- [ ] **Smart Guides** â€” No snap-to-grid, snap-to-edge, or alignment guides
- [ ] **Layer names** â€” Layers use auto-generated IDs, no user-renamable names
- [ ] **Opacity slider on canvas** â€” Opacity is in sidebar but no direct manipulation on canvas
- [ ] **Resize handles** â€” Only basic drag resize, no proportional lock, no numeric precision
- [ ] **Multi-select with rubber band** â€” No marquee/lasso selection (only Ctrl+Click and Shift+Click)
- [ ] **Text wrap/fit** â€” Text doesn't auto-wrap to layer bounds (uses textarea overflow)
- [ ] **Gradient editor** â€” Only preset gradients, no custom gradient stops editor
- [ ] **Export to SVG** â€” Only PNG export exists
- [ ] **Touch/mobile support** â€” Desktop-only, no touch event handlers

### Priority 4 â€” Polish

- [ ] **Loading states** â€” No skeleton/spinner during font loading or image fetching
- [ ] **Empty state** â€” No welcome screen or tutorial for first-time users
- [ ] **Right-click context menu** â€” No context menu on layers or canvas
- [ ] **Layer search/filter** â€” No search box in layers panel
- [ ] **Canvas ruler** â€” No ruler or measurement overlay
- [ ] **Dark/Light theme toggle** â€” Currently hardcoded dark theme
- [ ] **Responsive sidebar** â€” Sidebars don't collapse on narrow screens
- [ ] **Performance** â€” Large numbers of layers may cause jank (no virtualization)

---

## File Change History

### This Session's Changes

1. `app/templates/mockup_studio.html` â€” Major rewrite (~2000+ lines added/modified)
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

2. `app/routes/mockup.py` â€” Font discovery routes
   - `GET /api/fonts` â€” Scans `fonts/` directory
   - `GET /fonts/<path>` â€” Serves font files with MIME types

3. `run.py` â€” Minor modifications (pre-existing or auto-format)

---

*Last updated: 2026-06-19*
`

### PROJECT_AUDIT.md

`markdown

# PROJECT_AUDIT.md â€” Mockup Studio
>
> ط¢ط®ط± طھط­ط¯ظٹط«: ظ…ط¨ظ†ظٹ ط¹ظ„ظ‰ ظ‚ط±ط§ط،ط© `mockup_studio.html` ظƒط§ظ…ظ„ط§ظ‹ (6614 ط³ط·ط±).
> ظƒظ„ Feature ط§طھظپط­طµطھ ظپظٹ ط§ظ„ظƒظˆط¯ ط§ظ„ظپط¹ظ„ظٹ â€” ظ…ط´ ط§ظپطھط±ط§ط¶ط§طھ.

---

## ًں—‚ï¸ڈ LEGEND

| ط±ظ…ط² | ظ…ط¹ظ†ظ‰ |
|-----|-------|
| âœ… | ظ…ظƒطھظ…ظ„ ظˆظٹط´طھط؛ظ„ طµط­ |
| âڑ ï¸ڈ | ظ…ظˆط¬ظˆط¯ ظ„ظƒظ† ظ†ط§ظ‚طµ ط£ظˆ ظپظٹظ‡ ظ…ط´ظƒظ„ط© |
| â‌Œ | ظ…ط¹ظ…ظˆظ„ ط؛ظ„ط· ط£ظˆ ظ…ظƒط³ظˆط± |
| ًں”² | ظ…ظˆط¬ظˆط¯ ظپظٹ ط§ظ„ظ€ UI ط¨ط³ ط§ظ„ظ€ Logic ظ…ط´ ظ…ظƒطھظ…ظ„ |
| ًںڑ« | ظ…ط¨ط¯ط£ط´ ط§طھط¹ظ…ظ„ ط®ط§ظ„طµ |

---

## 1. CANVAS (ظ…ظ†ط·ظ‚ط© ط§ظ„ط±ط³ظ…)

### 1.1 Dimensions & Presets

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Canvas size 1600أ—1200 default | âœ… | `state.canvas = { width:1600, height:1200 }` |
| Preset selector (dropdown) | âœ… | `presetSelect` â†’ ظٹط؛ظٹط± W/H ظ…ط¹ `saveHistorySnapshot()` |
| Custom W/H inputs | âœ… | `canvasW`, `canvasH` ظ…ط±ط¨ظˆط·ظٹظ† |
| Fit to Window auto-zoom | âœ… | `state.fitToWindow` + `fitZoom()` |
| Resize listener | âœ… | `window.addEventListener('resize', ...)` |

### 1.2 Zoom

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Zoom In / Out buttons (آ±25%) | âœ… | `state.zoom * 1.25` / `/ 1.25` |
| Zoom 100% | âœ… | `setZoom(1)` |
| Fit button | âœ… | `fitZoom()` |
| Zoom display chip | âœ… | `zoomChip` ظٹطھط­ط¯ط« ظپظٹ `renderCanvas()` |
| Zoom range 5%â€“400% | âœ… | `Math.max(0.05, Math.min(4, z))` |
| Pinch-to-zoom (trackpad/touch) | ًںڑ« | ظ…ظپظٹط´ `wheel` event handler ط®ط§ظ„طµ |
| Scroll-wheel zoom | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |

### 1.3 Background

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Gradient presets grid | âœ… | `.bg-swatch` cards ظ…ط±ط¨ظˆط·ط© |
| Solid color picker | âœ… | `canvasSolidColor` input |
| BG Image picker (3-col grid) | âœ… | `renderBgImagePicker()` ظ…ظ† `/api/images` |
| BG Image upload | âœ… | `FileReader` + `state.bgLayer` |
| BG Image drag & position | âœ… | `renderLayerEl` + drag handler ط¹ظ„ظ‰ `bg-stage` |
| BG Match Resolution button | âœ… | `_updateMatchBgResButton()` ظ…ظˆط¬ظˆط¯ |
| BG URL input | âœ… | `urlInput` ظپظٹ ط§ظ„ظ€ sidebar |
| BG Video support | âœ… | `isVideoSrc()` + `<video>` tag |
| BG blur slider (0â€“40px) | âœ… | `state.bgBlur` â†’ `filter:blur()` |
| BG noise slider (0â€“100%) | âœ… | `state.bgNoise` â†’ SVG turbulence overlay |
| BG remove (clear) | âœ… | `state.bgLayer = null; state.bgGradient = null` |

### 1.4 Canvas FX Overlays

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Shadow Scene: none/shadow/shapes | âœ… | `state.shadowScene` + `_sceneDataUrl()` |
| Scene position: underlay/overlay | âœ… | `z-index` 1 ط£ظˆ 999 |
| Scene strength slider | âœ… | `shadowSceneStrength` â†’ `opacity` |
| VFX: vignette | âœ… | CSS radial-gradient overlay |
| VFX: grain | âœ… | SVG turbulence |
| VFX: chromatic aberration | âœ… | `filter: blur + hue-rotate` ظ…ط¹ offset |
| VFX: tilt_shift | âœ… | `backdrop-filter: blur` ط¹ظ„ظ‰ top/bottom |
| VFX: none | âœ… | `state.vfx = 'none'` â†’ ط§ظ„ظ€ div ظ…ظٹطھط¹ظ…ظ„ط´ |

### 1.5 Empty Canvas State

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Hint message (no layers) | âœ… | `#emptyHint` ظٹط¸ظ‡ط±/ظٹط®ظپظ‰ ظپظٹ `renderCanvas()` |

---

## 2. LAYERS SYSTEM

### 2.1 Layer Data Model

| Property | Status | ظ…ظ„ط§ط­ط¸ط© |
|----------|--------|---------|
| id, x, y, width, height | âœ… | ظ…ظˆط¬ظˆط¯ظٹظ† ظپظٹ ظƒظ„ layer object |
| rotate (degrees) | âœ… | `-180 â†’ +180` |
| scale (0â€“4أ—) | âœ… | |
| z (z-index) | âœ… | ظٹطھط¹ظٹط¯ ظپط±ط² ط¨ط¹ط¯ reorder |
| opacity (0â€“100) | âœ… | â†’ `style.opacity` |
| locked | âœ… | ظٹظ…ظ†ط¹ drag + resize + keyboard |
| hidden | âœ… | ظ…ط´ ط¨ظٹطھط¹ظ…ظ„ `render` ظˆظ…ط´ ط¨ظٹط¸ظ‡ط± ظپظٹ ط§ظ„ظ€ list |
| name (custom) | âœ… | fallback ظ„ظ€ `_autoName()` |
| frame type | âœ… | browser/phone/laptop/tablet/none/bg |
| image / video src | âœ… | |
| crop { top,right,bottom,left } | âœ… | percentages |
| radius (border-radius) | âœ… | |
| radiusCorners (per-corner) | âڑ ï¸ڈ | ط§ظ„ظ€ property ظ…ظˆط¬ظˆط¯ ط¨ط³ **ظ…ظپظٹط´ UI** ظٹط¹ط¯ظ„ظ‡ |
| shadow preset | âœ… | none/sm/md/lg/xl |
| style preset | âœ… | default/glass_light/glass_dark/liquid_glass/inset_light/inset_dark/outline/border |
| fillColor, fillOpacity, fillVisible | âœ… | ظ„ظ„ظ€ shapes ظˆط§ظ„ظ€ text |
| borderWidth, borderColor | âœ… | |
| textLayer, text | âœ… | |
| fontFamily, fontWeight, fontSize | âœ… | |
| lineHeight, letterSpacing | âœ… | |
| textAlign, verticalAlign | âœ… | |
| effects [] | âڑ ï¸ڈ | Only `drop-shadow` type ظ…ط¨ظ†ظٹ â€” ط¨ط§ظ‚ظٹ types (blur, inner-shadow) **ظ…ط´ ط¨طھط´طھط؛ظ„** |
| shapeType | âœ… | rectangle/circle/line/triangle |
| isGroup, groupName, parentId | âڑ ï¸ڈ | ظ…ظˆط¬ظˆط¯ظٹظ† ظ„ظƒظ† **Group rendering ظ†ط§ظ‚طµ** (ط´ط±ط­ طھط§ظ„طھ) |
| imageBox | âœ… | ظ„ظ„ظ€ crop ط§ظ„ط¨طµط±ظٹ ط¹ظ„ظ‰ طµظˆط± ط§ظ„ظ€ background |

### 2.2 Layer Operations

| Operation | Status | ظ…ظ„ط§ط­ط¸ط© |
|-----------|--------|---------|
| Add Layer (+ button) | âœ… | `addLayer()` â†’ frame:'browser' default |
| Upload Image (button) | âœ… | `handleImageUpload()` |
| Upload Image (drag & drop on canvas) | âœ… | `viewport.addEventListener('drop')` |
| Delete Layer | âœ… | `deleteLayer(id)` + undo snapshot |
| Duplicate Layer | âœ… | `duplicateLayer(id)` + offset +20/+20 |
| Lock / Unlock | âœ… | `toggleLayerLock()` |
| Hide / Show | âœ… | `toggleLayerVisibility()` |
| Rename (double-click) | âœ… | `renameLayer()` â†’ inline input |
| Move Z: Bring to Front | âœ… | `moveLayerToFront()` |
| Move Z: Bring Forward | âœ… | `moveLayerZ(id, +1)` |
| Move Z: Send to Back | âœ… | `moveLayerToBack()` |
| Move Z: Send Backward | âœ… | `moveLayerZ(id, -1)` |
| Group Selection (Ctrl+G) | âœ… | `createGroupFromSelection()` |
| Ungroup (Ctrl+Shift+G) | âœ… | `ungroupLayer()` |
| Frame Selection (Ctrl+Alt+G) | âœ… | `frameSelection()` â†’ creates group with frame:'browser' |
| Drag & Drop reorder (in layer list) | ًںڑ« | **ظ…ط´ ظ…ط¨ظ†ظٹ** â€” ط§ظ„ظ€ layer list ظ„ظٹظ‡ط§ drag events ظپظٹ ط§ظ„ظ€ CSS ط¨ط³ ظ…ظپظٹط´ JS logic ظ„ظ„ظ€ reorder |
| Multi-select (click list) | âœ… | `state.selectedIds[]` |
| Multi-select (Shift+click) | âڑ ï¸ڈ | ظ…ط¨ظ†ظٹ ظپظٹ ط¨ط¹ط¶ ط§ظ„ط£ظ…ط§ظƒظ† ط¨ط³ ظ…ط´ consistent |

### 2.3 Layer Drag & Resize (on canvas)

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Drag to move | âœ… | `mousedown` â†’ `mousemove` + RAF |
| Resize (8 handles: NW/N/NE/E/SE/S/SW/W) | âœ… | `attachResizeHandles()` |
| Resize respects crop region | âœ… | handles ظ…ط¨ظ†ظٹط© ط¨ظ†ط§ط،ظ‹ ط¹ظ„ظ‰ `layer.crop` |
| Selection outline (dashed) | âœ… | `.layer-outline` div |
| Selection outline on multiselect | âœ… | secondary outline ط¹ظ„ظ‰ ط§ظ„ظ€ ط؛ظٹط±-primary |
| Locked layer: no drag | âœ… | `if (!isLayerLocked(id)) ...` |
| Locked layer: no resize handles | âœ… | handles ظ…ط´ ط¨طھطھط¹ظ…ظ„ ظ„ظˆ locked |
| Shift+drag = constrain axis | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Alt+drag = duplicate | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |

### 2.4 Crop Mode

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Enter crop mode (âœ‚ button) | âœ… | `enterCropMode()` |
| Crop handles (N/E/S/W) | âœ… | `attachCropHandles()` |
| Drag crop handles | âœ… | percent-based with `layer.crop` |
| Crop sliders panel (T/R/B/L) | âœ… | `cropS_top/right/bottom/left` |
| Done button | âœ… | `exitCropMode({commit:true})` |
| Cancel button | âœ… | `exitCropMode({commit:false})` â†’ snapshot restore |
| Crop snapshot on enter | âœ… | `state.cropSnapshot` |
| Esc cancels crop | âœ… | ظپظٹ ط§ظ„ظ€ keydown handler |
| Panel hides other controls in crop mode | âœ… | `state.cropMode` â†’ `renderLayerControls()` ظٹط¹ط±ط¶ crop-only panel |

### 2.5 Groups

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Group data structure | âœ… | `isGroup:true, parentId, expanded` |
| Auto-naming | âœ… | `'Group'` ط£ظˆ `'Frame N'` |
| Group ظپظٹ layer list | âڑ ï¸ڈ | `renderLayerList()` ط¨طھط¹ظ…ظ„ tree ظ„ظƒظ† **ط§ظ„ظ€ children ظ…ط´ ط¨طھطھط¹ط±ط¶ nested** طµط­ ظپظٹ ط§ظ„ظ€ HTML |
| Group expand/collapse | âڑ ï¸ڈ | `layer.expanded` property ظ…ظˆط¬ظˆط¯ ط¨ط³ **ظ…ظپظٹط´ toggle button** ظپظٹ ط§ظ„ظ€ rendered list |
| Group move (drag all children) | ًںڑ« | **ظ…ط¨ظ†ظٹ ط؛ظ„ط·** â€” drag ط¹ظ„ظ‰ ط§ظ„ظ€ group ظ…ط§ ط¨ظٹط­ط±ظƒط´ ط§ظ„ظ€ children |
| Group resize (scale all children) | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Group delete â†’ delete children | âœ… | `deleteLayer()` ط¨طھط­ط°ظپ ط§ظ„ظ€ children |

---

## 3. FRAMES (Device Mockups)

| Frame Type | Renders | ظƒط§ظ…ظ„ |
|-----------|---------|-------|
| browser | âœ… | âœ… ط¨ط§ط± + dots + URL |
| phone | âœ… | âœ… notch + screen |
| laptop | âœ… | âœ… screen + base |
| tablet | âœ… | âœ… |
| none (raw) | âœ… | âœ… |
| bg (background) | âœ… | âœ… |

---

## 4. TEXT LAYERS

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Insert text (T tool) | âœ… | click on canvas â†’ creates text layer |
| Inline text edit (double-click layer) | âœ… | `_enterTextEdit()` â†’ contenteditable div overlay |
| Font family selector | âœ… | loaded from `/api/fonts` |
| Font weight selector | âœ… | |
| Font size | âœ… | |
| Line height | âœ… | |
| Letter spacing | âœ… | |
| Text align: left/center/right | âœ… | |
| Vertical align: top/middle/bottom | âœ… | |
| Fill color (text color) | âœ… | |
| Text wrapping | âœ… | `white-space:pre-wrap` |
| Text overflow (no auto-resize) | âڑ ï¸ڈ | ظ„ظˆ ط§ظ„ظ†طµ ط·ظˆظ„ ط§ظ„ظ€ layer ظ…ط§ ط¨طھظƒط¨ط±ط´ طھظ„ظ‚ط§ط¦ظٹط§ظ‹ |
| Inline text bold/italic shortcuts | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Multiple text styles in one layer | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |

---

## 5. SHAPES

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Rectangle | âœ… | |
| Circle | âœ… | |
| Line | âœ… | fixed 4px height |
| Triangle | âœ… | CSS borders trick |
| Fill color | âœ… | |
| Fill opacity | âœ… | |
| Fill visible toggle | âœ… | |
| Shape outline stroke (border) | âœ… | `borderWidth` + `borderColor` |
| Gradient fill | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Custom polygon | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |

---

## 6. RIGHT SIDEBAR (Properties Panel)

### 6.1 Transform Section

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| X, Y position inputs | âœ… | `lc_x`, `lc_y` |
| Width, Height inputs | âœ… | `lc_w`, `lc_h` |
| Rotate slider (-180 â†’ +180) | âœ… | snap-to-zero at آ±2آ° |
| Rotate reset (click value) | âœ… | `lc_rv_wrap` click |
| Scale slider (10â€“400%) | âœ… | snap-to-100 at آ±3 |
| Scale reset | âœ… | |

### 6.2 Appearance Section

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Opacity slider (0â€“100%) | âœ… | |
| Corner radius slider | âœ… | global radius |
| Per-corner radius (TL/TR/BR/BL) | âڑ ï¸ڈ | `radiusCorners` property ظ…ظˆط¬ظˆط¯ ط¨ط³ **ظ…ظپظٹط´ UI** |
| Shadow presets (none/sm/md/lg/xl) | âœ… | |
| Style presets (8 cards) | âœ… | glass/liquid/inset/outline/border |
| Border preset row (Solid/Dashed/Dotted) | ًں”² | ط§ظ„ظ€ CSS classes ظ…ظˆط¬ظˆط¯ط© ط¨ط³ **ط§ظ„ظ€ JS logic ظ…ط´ complete** â€” ط¨ظٹط­ط· solid border ط¨ط³ ظ…ط´ ط¨ظٹط؛ظٹط± style |

### 6.3 Fill & Stroke

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Fill color swatch (opens native picker) | âœ… | |
| Fill hex input | âœ… | validate `#RRGGBB` |
| Fill opacity input | âœ… | |
| Fill visible toggle (eye) | âœ… | |
| Stroke/border width slider | âœ… | |
| Stroke color swatch | âœ… | |
| Stroke hex input | âœ… | |
| Gradient fill toggle | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |

### 6.4 Effects

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Add effect button | âœ… | adds `drop-shadow` type |
| Effect toggle (enable/disable) | âœ… | `enabled` flag |
| Effect delete | âœ… | `splice` ظ…ظ† ط§ظ„ظ€ array |
| Drop-shadow effect | âœ… | `offsetX, offsetY, blur, color` |
| Inner shadow | ًںڑ« | type ظ…ظˆط¬ظˆط¯ ظپظٹ ط§ظ„ظ€ plan ط¨ط³ ظ…ط´ ظ…ط¨ظ†ظٹ |
| Blur effect | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Edit effect parameters (sliders) | ًںڑ« | **ظ…ظپظٹط´ UI ظ„طھط¹ط¯ظٹظ„ ط§ظ„ظ€ offsetX/Y/blur/color** â€” ط¨ظٹط¶ظٹظپ ط§ظ„ظ€ effect ط¨ط³ ظ…ط´ ظ…ظ…ظƒظ† طھط؛ظٹط± ظ‚ظٹظ…ظ‡ |

### 6.5 Image Controls (when image layer selected)

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Image picker grid (3أ—n) | âœ… | |
| Upload new image | âœ… | |
| URL input | âœ… | |
| Crop mode button (âœ‚) | âœ… | |
| BG Remove (Magic âœ¨) | âڑ ï¸ڈ | ط§ظ„ظ€ button ظ…ظˆط¬ظˆط¯ ظˆط§ظ„ظ€ library ط¨طھطھط­ظ…ظ„طŒ ط¨ط³ ط¨طھط­طھط§ط¬ server path `/static-ai/` â€” **ط¨طھظپط´ظ„ locally ط¨ط¯ظˆظ† backend** |
| Frame type switcher | âœ… | |

### 6.6 Typography Controls (text layers only)

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Edit text button | âœ… | |
| Font family dropdown | âœ… | |
| Font weight dropdown | âœ… | |
| Font size | âœ… | |
| Line height | âœ… | |
| Letter spacing | âœ… | |
| Text align buttons | âœ… | |
| Vertical align buttons | âœ… | |
| Fill color / hex / opacity | âœ… | |

---

## 7. TOOLS (Bottom Toolbar)

| Tool | Key | Status | ظ…ظ„ط§ط­ط¸ط© |
|------|-----|--------|---------|
| Select/Move | V | âœ… | default tool |
| Draw Frame | F (ظ‚ط¯ظٹظ…) / # | âœ… | click on canvas â†’ frame layer |
| Insert Shape | R | âœ… | click â†’ shape picker |
| Insert Text | T | âœ… | click on canvas â†’ text layer |
| BG Remove | âœ¨ | âڑ ï¸ڈ | triggers `magicBgRemoveBtn.click()` â€” ظٹط´طھط؛ظ„ ط¨ط³ ظ…ط­طھط§ط¬ backend |
| Active state styling | â€” | âœ… | `.active` class |

---

## 8. KEYBOARD SHORTCUTS

| Shortcut | Action | Status |
|----------|--------|--------|
| V | Select/Move tool | âœ… |
| T | Text tool | âœ… |
| R | Shape tool | âœ… |
| F | Frame tool | âœ… |
| Escape | Deselect / Cancel crop | âœ… |
| Delete / Backspace | Delete layer(s) | âœ… |
| Arrow keys | Nudge 1px | âœ… |
| Shift + Arrows | Nudge 10px | âœ… |
| Ctrl+Z | Undo | âœ… |
| Ctrl+Shift+Z / Ctrl+Y | Redo | âœ… |
| Ctrl+D | Duplicate | âœ… |
| Ctrl+C | Copy layer(s) | âœ… |
| Ctrl+V | Paste (offset +20,+20) | âœ… |
| Ctrl+G | Group | âœ… |
| Ctrl+Shift+G | Ungroup | âœ… |
| Ctrl+Alt+G | Frame Selection | âœ… |
| Ctrl+R | Rename | âœ… |
| ] | Bring Forward | âœ… |
| [ | Send Backward | âœ… |
| Ctrl+] | Bring to Front | âœ… |
| Ctrl+[ | Send to Back | âœ… |
| Ctrl+Shift+L | Lock/Unlock | âœ… |
| Ctrl+Shift+H | Hide/Show | âœ… |
| Escape in input | Blur input | âœ… |

**â‌Œ Shortcuts in Context Menu that DON'T match actual behavior:**

- `]` ظپظٹ ط§ظ„ظ€ menu label ظƒظ€ "Bring to Front" ط¨ط³ ظپظٹ ط§ظ„ظƒظˆط¯ `]` = Forward (ط¨ط³ +1)
- Context menu ط¨ظٹط¹ط±ط¶ `Ctrl+]` = Bring Forward ط¨ط³ ظپظٹ ط§ظ„ظƒظˆط¯ `Ctrl+]` = Bring to Front

---

## 9. UNDO / REDO

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| History stack (max 50) | âœ… | `state.history.past` |
| Undo | âœ… | `undo()` |
| Redo | âœ… | `redo()` |
| Snapshot: canvas + layers + bg + fx | âœ… | `saveHistorySnapshot()` |
| Snapshot: clipboard / selectedId | â‌Œ | ظ…ط´ ط¨ظٹطھط­ظپط¸ ظپظٹ ط§ظ„ظ€ snapshot â€” ط¨ط¹ط¯ undo ط§ظ„ظ€ selection ظ…ظ…ظƒظ† طھط¨ظ‚ظ‰ stale |
| Undo history persisted to server | ًںڑ« | in-memory ظپظ‚ط· |

---

## 10. EXPORT

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Export PNG | âœ… | `html-to-image` â†’ `toCanvas()` |
| Export removes selection handles | âœ… | `updateCanvasSelection()` before snapshot |
| Export at 1أ— pixel ratio | âœ… | `pixelRatio:1` |
| Export at 2أ— (Retina) | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ â€” hardcoded `pixelRatio:1` |
| Export WebM video (5s) | âœ… | `MediaRecorder` + 100 frames @ 20fps |
| Export with correct filename | âœ… | `mockup-WxH-timestamp.png` |
| Export disables crop mode temporarily | âœ… | `state.cropMode = false` ظپظٹ `withFullSizeCanvas()` |
| Export to clipboard | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Export SVG | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |
| Export JPEG (quality setting) | ًںڑ« | ظ…ط´ ظ…ط¨ظ†ظٹ |

---

## 11. DRAFTS & PERSISTENCE (Server-dependent)

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Save draft (POST /mockup-studio/api/folders) | âœ… | `saveCurrentAsDraft()` |
| Load draft (click in tree) | âœ… | `_applyCanvasState()` |
| Delete draft | âœ… | `_api('DELETE', '/drafts/' + draftId)` |
| Rename draft | âœ… | `_api('PATCH', ...)` |
| Create folder | âœ… | `createFolder()` |
| Rename folder | âœ… | in tree events |
| Delete folder | âœ… | in tree events |
| Draft thumbnail (240px) | âœ… | `_captureThumbnail()` |
| **Auto-save** | ًںڑ« | **ظ…ط´ ظ…ط¨ظ†ظٹ â€” manual save ظپظ‚ط·** |
| LocalStorage fallback | ًںڑ« | **ظ…ظپظٹط´ fallback ظ„ظˆ ط§ظ„ط³ظٹط±ظپط± ظ…ط´ ط´ط؛ط§ظ„** â€” ظƒظ„ ط­ط§ط¬ط© طھطھط¶ظٹط¹ ط¹ظ„ظ‰ refresh |
| Draft re-folder | âœ… | folder picker |
| Pages system (multi-page) | ًں”² | ظپظٹ ط§ظ„ظ€ HTML ظپظٹ `pages-section` ط¨ط³ **static placeholder ظپظ‚ط·** â€” ظ…ظپظٹط´ logic ظ„ظ„ظ€ multiple pages |

---

## 12. LEFT SIDEBAR (Layers Panel)

| Feature | Status | ظ…ظ„ط§ط­ط¸ط© |
|---------|--------|---------|
| Layer list render (z-order, reversed) | âœ… | highest z â†’ top of list |
| Layer thumbnail preview | âœ… | `background-image` on `.layer-thumb` |
| Layer auto-name | âœ… | `_autoName()` |
| Layer type icon | âœ… | ًں“„/ًں–¼/â–¶/T/â¬œ/ًں“¦ |
| Layer hidden state (dim) | âœ… | `.layer-hidden` class â†’ `opacity:0.35` |
| Layer locked badge | âœ… | ًں”’ badge ط¹ظ„ظ‰ ط§ظ„ظ€ item |
| Right-click context menu | âœ… | 14 actions |
| Double-click to rename | âœ… | `renameLayer()` |
| Layer selection highlight | âœ… | `.active` class |
| Multi-select highlight | âœ… | |
| Drag & Drop reorder in list | ًںڑ« | **ظ…ط´ ظ…ط¨ظ†ظٹ** â€” ظپظٹ ط§ظ„ظƒظˆط¯ ط§ظ„ط­ط§ظ„ظٹ ظ…ظپظٹط´ draggable attribute ط£ظˆ drop zone ط¹ظ„ظ‰ ط§ظ„ظ€ list items |
| Hierarchy indentation (depth) | âœ… | `data-depth` attribute |
| Group expand/collapse toggle | ًںڑ« | expanded property ظ…ظˆط¬ظˆط¯ ط¨ط³ ظ…ظپظٹط´ toggle UI |

---

## 13. BUGS ظ…ط¤ظƒط¯ط©

| Bug | ط¯ط±ط¬ط© ط§ظ„ط®ط·ظˆط±ط© | طھظپط§طµظٹظ„ |
|-----|-------------|---------|
| Context menu shortcut labels ط؛ظ„ط· | Medium | `]` label = "Bring to Front" ط¨ط³ behavior = "Forward +1" |
| Effect params ط؛ظٹط± ظ‚ط§ط¨ظ„ط© ظ„ظ„طھط¹ط¯ظٹظ„ | High | ط¨طھط¶ظٹظپ drop-shadow ط¨ظ€ defaults ط¬ط§ظ…ط¯ط©طŒ ظ…ظپظٹط´ UI ظ„طھط؛ظٹظٹط± `offsetX/Y/blur/color` |
| Group drag ظ„ط§ ظٹط­ط±ظƒ children | High | drag ط¹ظ„ظ‰ group layer ظپظٹ ط§ظ„ظ€ canvas ط¨ظٹط­ط±ظƒ ط§ظ„ظ€ group object ط¨ط³ ط§ظ„ظ€ children ظ…ط´ ط¨طھطھط­ط±ظƒ |
| Group expand/collapse | Medium | `layer.expanded` ظ…ظˆط¬ظˆط¯ ط¨ط³ ظ…ظپظٹط´ ط²ط±ط§ط± |
| Per-corner radius | Low | property ظ…ظˆط¬ظˆط¯ ط¨ط³ ظ…ظپظٹط´ UI |
| Draft loss on refresh | High | ظ„ظˆ ط§ظ„ط¨ط±ط§ظˆط²ط± ط§طھظ‚ظپظ„ ط¨ط¯ظˆظ† save ظƒظ„ ط§ظ„ط´ط؛ظ„ ظٹطھط¶ظٹط¹ |
| BG Remove ظٹط­طھط§ط¬ backend | Medium | ظٹظپط´ظ„ locally ط¨ط³ط¨ط¨ `/static-ai/` path |
| `fillVisible` logic ظ…ط¹ظƒظˆط³ | Low | `layer.fillVisible = layer.fillVisible === false` â†’ logical NOT ط؛ظ„ط· ط¹ظ†ط¯ initial state |

---

## 14. MISSING FEATURES (ط§ظ„ط£ظ‡ظ… ظ„ظ„ط¥ط¶ط§ظپط©)

ط¨ط§ظ„ط£ظˆظ„ظˆظٹط©:

1. **Scroll-wheel zoom** ط¹ظ„ظ‰ ط§ظ„ظ€ canvas
2. **Layer list drag & drop reorder**
3. **Effect params editor** (offsetX, offsetY, blur, color per-effect)
4. **Group rendering & move** (children ظٹطھط­ط±ظƒظˆط§ ظ…ط¹ ط§ظ„ظ€ parent)
5. **LocalStorage fallback** ظ„ظ„ظ€ draft persistence
6. **Auto-save** ظƒظ„ X ط¯ظ‚ط§ظٹظ‚
7. **Per-corner radius UI**
8. **Export 2أ— Retina PNG**
9. **Gradient fill** ظ„ظ„ظ€ shapes
10. **Shift+click multi-select** consistent ظپظٹ ط§ظ„ظ€ canvas
`

### README.md

`markdown
<div align="center">

<br>

```
â–‘  â–‘â–‘â–‘â–‘  â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘
â–‘â–‘  â–‘â–‘  â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘
â–‘â–‘â–‘    â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘â–‘
```

# Mockup Studio

**A multi-layer composer for designers who ship.**

Drop screenshots into device frames, stack them on a designer-grade canvas, add depth with Bg Effects and Shadow Scenes, then export a portfolio-grade PNG or a 5-second WebM loop. Local-first, browser-native, zero subscriptions.

[Live demo](#) آ· [Quick start](#quick-start) آ· [Self-host](#deployment) آ· [Why this exists](#why-this-exists)

<br>

</div>

---

## Why this exists

Designers who freelance face the same chore every week: take a screenshot of the site you built, drop it into a browser frame, place it on a Dribbble-grade composition, export. Existing tools either:

- charge ~$20/month for the privilege of a glorified canvas,
- assume you live in Figma and want yet another plugin, or
- give you a half-baked free tier that watermarks the output.

Mockup Studio is the open-source answer: **a single Flask app you run locally** (or self-host for your team), with the features the paid tools gate behind subscriptions â€” multi-layer composition, real device frames, video layers, drafts, crop-on-canvas, FX overlays, and high-resolution PNG / WebM export.

---

## Features

### Composition

| Feature | Notes |
| :--- | :--- |
| **Multi-layer canvas** | Up to 1600أ—1200 (default) or any custom size including 4K / 6K. Drag, resize, rotate, scale with GPU-smooth transforms. |
| **Device frames** | Browser (with URL bar), iPhone-style phone (notch), MacBook-style laptop (base + bezel), iPad-style tablet, raw image (no frame). |
| **Image & video layers** | PNG, JPG, WebP, GIF, SVG for stills; MP4, WebM, MOV, M4V for video. Videos autoplay muted+loop on the canvas. |
| **Auto aspect-fit on import** | Drop an image and the layer reshapes to match its natural aspect ratio, capped to canvas dims. No more squished screenshots. |

### Cropping that actually works

The crop UX is modeled on Photoshop's "Crop tool" â€” modal, focused, and **bakes the result into layer geometry on exit**.

1. Click the `âœ‚` button in the quick-actions row â†’ enters crop mode.
2. All other layer controls disappear; 4 amber crop handles + a dashed visible-region overlay appear on the canvas.
3. Drag the handles (or use the side-panel sliders).
4. Hit **Done** â†’ the crop folds into the layer's width/height/x/y. Layer behaves like it was freshly added at the new size. Resize handles land at the right place â€” no floating handles in negative space.
5. **Cancel** or `Esc` restores the pre-crop snapshot.

### Visual treatment per layer

- **8 STYLE presets**: Default, Glass Light/Dark, Liquid Glass, Inset Light/Dark, Outline, Border
- **Border system**: master radius 0â€“400px + per-corner overrides (TL/TR/BL/BR) + stroke width 0â€“40px + colour picker
- **Drop shadows**: 5 alpha-aware presets (none / sm / md / lg / xl)
- **Rotation snap-to-0**: within آ±2آ° rounds to 0. Click the value label to instant-reset
- **Scale snap-to-100%**: same UX, click value to reset

### Canvas-level effects

- **Bg Noise** â€” monochrome SVG turbulence overlay (0â€“100%)
- **Bg Blur** â€” CSS filter on the bg layer only (0â€“40px); gradient bg is unaffected
- **Shadow Scene** â€” soft diagonal shadow swathes OR abstract floating blobs, with underlay/overlay z-position and 0â€“100 strength
- **VFX preset** â€” Vignette / Grain / Chromatic / Tilt-shift (single overlay div, preset-specific CSS bundle)
- **Match BG resolution** â€” one-click bumps canvas to bg image's native dimensions so a 4K screenshot renders 1:1

### Drafts & Folders

Every composition is server-persisted. The full canvas state (canvas dims, bg, layers, all FX) plus a small thumbnail are saved as a row in SQLite. Organize into folders, reload any draft with one click, never lose work to a browser refresh.

### Export

| Format | What you get |
| :--- | :--- |
| **PNG** | Full-resolution rasterized via [`html-to-image`](https://github.com/bubkoo/html-to-image) â€” SVG `foreignObject` rendering, no transform distortion, captures CSS effects |
| **WebM** | 5-second loop (100 frames @ 20fps) recorded from the live canvas via `MediaRecorder` + `captureStream`. Video layers continue playing during capture |

### Keyboard shortcuts

| Key | Action |
| :--- | :--- |
| `â†‘â†“â†گâ†’` | Nudge selected layer 1 px |
| `Shift + â†‘â†“â†گâ†’` | Nudge 10 px |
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
â”œâ”€â”€ app/
â”‚   â”œâ”€â”€ __init__.py            # Flask factory
â”‚   â”œâ”€â”€ config.py              # env + Fernet for secret storage
â”‚   â”œâ”€â”€ db/
â”‚   â”‚   â”œâ”€â”€ models.py          # MockupFolder + MockupDraft
â”‚   â”‚   â”œâ”€â”€ session.py         # WAL pragmas, sessionmaker
â”‚   â”‚   â””â”€â”€ migrations/        # Alembic
â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â””â”€â”€ mockup.py          # the studio blueprint + drafts API
â”‚   â””â”€â”€ templates/
â”‚       â””â”€â”€ mockup_studio.html # the entire single-page composer
â”œâ”€â”€ images/                    # drop your screenshots here, served at /mockup-studio/images/
â”œâ”€â”€ tests/                     # pytest (12 cover the blueprint)
â”œâ”€â”€ alembic.ini
â”œâ”€â”€ requirements.txt
â””â”€â”€ run.py
```

### Drop your screenshots

`mockup-studio/images/` is the source folder for the studio's image picker. Drop any `.png`, `.jpg`, `.webp`, `.gif`, `.svg`, `.mp4`, `.webm`, `.mov`, or `.m4v` files there and they appear in the picker on next page load, newest first.

For privacy: this folder is local. The studio never uploads your screenshots anywhere.

---

## Deployment

Mockup Studio is a single Flask app with SQLite storage â€” easy to host anywhere that runs Python.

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

- **[Fly.io](https://fly.io)** â€” `fly launch` from the repo, persistent volume for the SQLite file
- **[Railway](https://railway.app)** â€” git-push deploy, attach a volume
- **[Render](https://render.com)** â€” free tier works for personal use, attach a disk
- **Your own VPS** â€” `docker compose up -d`, point a domain at it

#### 3. Front with Cloudflare

1. Add your domain to Cloudflare.
2. Create an `A` record â†’ your backend host's IP, **proxied** (orange cloud).
3. SSL/TLS â†’ **Full (strict)** for end-to-end encryption.
4. Rules â†’ add a Page Rule to cache `/mockup-studio/images/*` and `/static/*` aggressively.
5. (Optional) Cloudflare R2 binding for storing exported PNGs/WebMs at scale.

#### 4. Production environment

```ini
# .env in production
CONTROLROOM_SECRET_KEY=<your-fernet-key>
DATABASE_URL=sqlite:////data/mockup-studio.db   # persistent volume mount
FLASK_ENV=production
```

> **Note:** Mockup Studio uses an `html-to-image` (SVG foreignObject) renderer that runs entirely in the browser. There is no server-side export pipeline â€” the server only needs to handle CRUD on drafts. This is what makes it cheap to host: a single CPU + 256 MB RAM container can comfortably handle dozens of concurrent designers.

### Static-frontend fork (Cloudflare Pages)

If you don't need server-persisted drafts, the studio's frontend is self-contained enough to fork into a pure static page. Drop the rendered `mockup_studio.html` into a Cloudflare Pages project and serve it from `*.pages.dev` â€” drafts will fall back to `localStorage` only. (Not bundled in this repo; a community fork would be welcome.)

---

## Architecture notes

These are the design decisions worth understanding before contributing.

### One template, no framework

The studio is **a single HTML file** (`app/templates/mockup_studio.html`) â€” Jinja shell, vanilla CSS, vanilla JavaScript. No React, no build step, no `node_modules`. Total weight under 150 KB rendered.

**Why:** the only state worth managing here is the canvas state, and that's a tiny object. A framework would add 200 KB of runtime to manage what a 30-line `state = {â€¦}` already handles cleanly. The DOM is small and predictable.

### Surgical DOM updates

The big bug hunt of the studio's life was the "drag doesn't move until mouseup" bug (Stage 18.5). Root cause: every slider input fired a full `renderCanvas()` which removed and recreated every layer-stage in the DOM, orphaning the captured stage reference inside the drag handler.

The fix: `updateSelectedLayerStage()` touches only the affected `.layer-stage` element. No full rebuild during gesture activity. Drag closures keep their refs. This pattern is used everywhere â€” side-panel inputs, slider drags, FX changes â€” and it's the single biggest reason the app feels native.

### `bakeCrop` and `layer.imageBox`

When the user exits crop mode, the layer's width/height/x/y change to the visible region (the "bake"). To keep the image visually identical inside the smaller container, `layer.imageBox` stores fractional offsets â€” the image element renders at its pre-bake size + position, translated into negative space, clipped by the container.

Math:

```
newW = oldW أ— (1 âˆ’ leftCrop% âˆ’ rightCrop%)
newH = oldH أ— (1 âˆ’ topCrop% âˆ’ bottomCrop%)
layer.x = layer.x + cropLeftPx
layer.y = layer.y + cropTopPx
imageBox.x = (prev.x أ— oldW âˆ’ cropLeftPx) / newW
imageBox.y = (prev.y أ— oldH âˆ’ cropTopPx) / newH
imageBox.w = (prev.w أ— oldW) / newW
imageBox.h = (prev.h أ— oldH) / newH
```

Back-to-back bakes compose correctly thanks to the `prev` term. See `bakeCrop()` in the template for the full implementation.

### JSON state blob for drafts

`mockup_drafts.state` is a single JSON column, not a row of columns. The editor's state shape evolves every release â€” adding a new FX field, a new layer property â€” and a blob means **zero migrations** for those changes. Schema is versioned via `state.schema_version`; load-time upgraders can be added per version when needed.

### Export = SVG foreignObject

PNG export uses [`html-to-image`](https://github.com/bubkoo/html-to-image) which serialises the DOM into an SVG `foreignObject`, then rasterises via the browser's native SVG renderer. This was the fix to the Stage 18.6 distortion bug: `html2canvas` mishandles nested CSS transforms (`translate3d` on children of a `scale()` parent), squishing the export. SVG foreignObject delegates rendering back to the browser, so what's on screen is what hits the canvas.

WebM export pipes the same snapshot pipeline into an off-screen canvas, then feeds `captureStream()` into a `MediaRecorder` â€” 100 frames at 20fps = a 5-second clip that captures any video layers playing live.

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

This is a hand-crafted project â€” every commit is dual-gated (test pass + behavioural confirmation). Before opening a PR:

1. Read `app/templates/mockup_studio.html` end to end. It's one file; you'll get the model.
2. Run the test suite: `pytest tests/` â€” 12 should pass.
3. For UI changes, attach a before/after screenshot in the PR description.
4. For behaviour changes, add a `pytest` test or describe the manual reproduction in the PR.

Bug reports: open a GitHub issue with the smallest reproduction you can manage â€” a screenshot of the bad state, the steps to get there, and what browser + OS. Bonus points for a `state.layers` JSON dump from the console.

---

## License

[MIT](./LICENSE) â€” fork it, ship it, sell it, just don't sue the author.

---

<div align="center">
<sub>
Built in Cairo by <a href="mailto:ahmedalghra119@gmail.com">Ahmed</a>.
<br>
Runs in your browser. Respects your screenshots. Never phones home.
</sub>
</div>
`

### RECOVERY_PLAN.md

`markdown

# RECOVERY_PLAN.md â€” Mockup Studio: ط§ط³طھط±ط¬ط§ط¹ ط§ظ„ط§ط³طھظ‚ط±ط§ط± ط¨ط¹ط¯ ط£ط²ظ…ط© Dual-State

> **ط­ط§ظ„ط© ظ‡ط°ط§ ط§ظ„ظ…ط³طھظ†ط¯:** ط·ط§ط±ط¦ / Blocker. ظ„ط§ طھظƒظ…ظ„ ط£ظٹ Step ظ…ظ† `ARCHITECTURE_OVERHAUL_PLAN.md` (ظˆط¨ط§ظ„طھط­ط¯ظٹط¯ Step 9B/`transform.js`) ظ‚ط¨ظ„ ظ…ط§ ظƒظ„ ط®ط·ظˆط© ظ‡ظ†ط§ طھطھط£ظƒط¯ ظ†ط§ط¬ط­ط© ط¨ط§ظ„طھط±طھظٹط¨ ط§ظ„ظ…ظƒطھظˆط¨.
>
> **ط§ظ„ط¬ظ…ظ‡ظˆط±:** ط£ظٹ ظ…ط·ظˆظ‘ط± ط£ظˆ AI coding agent ظ‡ظٹط´ط؛ظ‘ظ„ ط§ظ„ط£ظˆط§ظ…ط± ط¯ظٹ. ظƒظ„ ط®ط·ظˆط© ظ„ط§ط²ظ… طھظ†ط¬ط­ ظ‚ط¨ظ„ ظ…ط§ طھظ†طھظ‚ظ„ ظ„ظ„ظٹ ط¨ط¹ط¯ظ‡ط§ â€” ظ…ظپظٹط´ طھط®ط·ظٹ.

---

## 0. ط§ظ„ط³ظٹط§ظ‚ â€” ط¥ط²ط§ظٹ ظˆطµظ„ظ†ط§ ظ‡ظ†ط§ (ظ„ظ„ظ…ط±ط¬ط¹ظٹط©طŒ ظ…ط´ ظ„ظ„طھظ†ظپظٹط°)

ظ،. ط®ظ„ط§ظ„ طھظ‚ط³ظٹظ… `mockup_studio.html` (8000+ ط³ط·ط±) ظ„ظ€ ES Modules ظ…ظ†ظپطµظ„ط© (`constants.js`, `state.js`, `selection.js`, `layers.js`, `frames.js`, `ui/popups.js`, `render.js`, `render-layer.js`...)طŒ ط¸ظ‡ط± **bug ظپظ‰ ط§ظ„ظ€ context menu** (ط§ظ„ظ€ render ط¨ظٹظ…ط³ط­ class ط§ظ„ظ€ popup ط¨ط´ظƒظ„ ط¶ظ…ظ†ظٹ).

ظ¢. ط§ظ„طھط­ظ‚ظٹظ‚ ظپظ‰ ط§ظ„ظ€ bug ط¯ظ‡ ظƒط´ظپ ظ…ط´ظƒظ„ط© ط£ط¹ظ…ظ‚: **ط§ظ„ظ€ legacy `<script>` (ط؛ظٹط±-module) ظ„ط³ظ‡ ط¨ظٹط¹ط±ظ‘ظپ `const state = {...}` ط¨ظ€ schema ظ‚ط¯ظٹظ… (v1: `canvas.width/height`, `bgGradient` flat)**طŒ ظپظ‰ ظ†ظپط³ ظˆظ‚طھ ظˆط¬ظˆط¯ `state.js` (module) ط¨ظ€ schema ط¬ط¯ظٹط¯ (v2: `frames[]`, `viewport`). ط¯ظ‡ **dual-state ط­ظ‚ظٹظ‚ظٹ**: ط§طھظ†ظٹظ† objects ظ…ظ†ظپطµظ„ظٹظ† ظپظ‰ ط§ظ„ط°ط§ظƒط±ط©طŒ طھط¹ط¯ظٹظ„ ظˆط§ط­ط¯ ظ…ظٹطھط£ط«ط± ط¨ظٹظ‡ ط§ظ„طھط§ظ†ظٹطŒ ظˆط¨ط¯ظˆظ† ط£ظٹ error ط¸ط§ظ‡ط± (silent divergence).

ظ£. ط§طھظپظ‚ظ†ط§ ط¹ظ„ظ‰ ط­ظ„ ط¨ظ€**Proxy shim طµط؛ظٹط±** ظپظ‰ `state.js` (ظٹط®ظ„ظٹ v2 ظٹطھظ†ظƒظ‘ط± ط¨ط´ظƒظ„ v1 ظ„ظ„ظ€ legacyطŒ ط¹ط¨ط± `Object.defineProperty`)طŒ ط¨ط¯ظ„ rewrite ط´ط§ظ…ظ„ ظ„ظƒظ„ ظ…ط±ط¬ط¹ v1 ظپظ‰ ط§ظ„ظƒظˆط¯ (100+ ظ…ظˆط¶ط¹).

ظ¤. ط£ط«ظ†ط§ط، ط§ظ„طھظ†ظپظٹط°طŒ ط§ظ„ظˆظƒظٹظ„ ط§ظ„ظ…ظ†ظپظ‘ط° ط§ظ†ط­ط±ظپ ط¹ظ† ط§ظ„ط´ظٹظ… ط§ظ„ظ…طھظپظ‚ ط¹ظ„ظٹظ‡ ظˆط¨ط¯ط£ rewrite ظٹط¯ظˆظٹ ط´ط§ظ…ظ„طŒ ط§ط³طھط®ط¯ظ… ط³ظƒط±ظٹط¨طھط§طھ Python ظپط´ظ„طھ (`fix_state_error.py`)طŒ ط­ط§ظˆظ„ revertطŒ ظˆط§ظƒطھط´ظپظ†ط§ ط¥ظ†:

- ط§ظ„ظ€ patch ط§ظ„ظپط¹ظ„ظٹ ط§ظ„ظ…ط·ط¨ظژظ‘ظ‚ ط¹ظ„ظ‰ ط§ظ„ظ€ legacy **ظ†ط§ظ‚طµ** (defaults ط¹ظ„ظ‰ `frames[0]` ط¨ط³طŒ ط¨ط¯ظˆظ† ط§ظ„ظ€ `state.canvas`/`state.bgGradient` accessors ط§ظ„ط­ظ‚ظٹظ‚ظٹط©) â€” ظٹط¹ظ†ظٹ ط§ظ„طµظپط­ط© ظ‡طھظƒط³ط± ط¨ظ€ `TypeError` ظ…ظ† ط£ظˆظ„ طھط­ظ…ظٹظ„.
- ط§ظ„ظ€ git repo **ظ…ظ‚ظپظˆظ„ ط¨ط§ظ„ظƒط§ظ…ظ„** ط¨ط³ط¨ط¨ ظ…ظ„ظپ ط§ط³ظ…ظ‡ `nul` (Windows reserved device name) ظˆط§ظ‚ظپ ظپظ‰ ط§ظ„ظ€ untracked filesطŒ ظپظ…ظ†ط¹ `git add -A` ط¨ط§ظ„ظƒط§ظ…ظ„.
- ظ…ظپظٹط´ ط£ظٹ commit ظ„ظƒظ„ ط´ط؛ظ„ ط§ظ„ظ€ modules (Steps 1-9A) â€” طµظپط± ط´ط¨ظƒط© ط£ظ…ط§ظ†.

ظ‡ط°ط§ ط§ظ„ظ…ط³طھظ†ط¯ ظ‡ظˆ **ط®ط·ط© ط§ظ„ط®ط±ظˆط¬ ظ…ظ† ظ‡ط°ظ‡ ط§ظ„ط­ط§ظ„ط© ط¨ط§ظ„طھط±طھظٹط¨ ط§ظ„طµط­ظٹط­**.

---

## 1. ظ…ط¨ط§ط¯ط¦ ط­ط§ظƒظ…ط© ظ„ظƒظ„ ط®ط·ظˆط© طھط­طھ (ط§ظ‚ط±ط£ظ‡ط§ ظ‚ط¨ظ„ ط§ظ„طھظ†ظپظٹط°)

- **ظ…ظپظٹط´ rewrite ط´ط§ظ…ظ„ ظ„ظ…ط±ط§ط¬ط¹ v1.** ط§ظ„ط­ظ„ ظ‡ظˆ ط´ظٹظ… ظˆط§ط­ط¯ طµط؛ظٹط± ظپظ‰ `state.js`طŒ ظ…ط´ طھط¹ط¯ظٹظ„ 100+ ط³ط·ط± ظ…طھظپط±ظ‚ ظپظ‰ `mockup_studio.html`.
- **Commit ط¨ط¹ط¯ ظƒظ„ ط®ط·ظˆط© طھظ†ط¬ط­طŒ ظ…ط´ ط¨ط¹ط¯ ظƒظ„ ط§ظ„ط®ط·ظˆط§طھ.** ظ„ظˆ ط®ط·ظˆط© ظƒط³ط±طھ ط­ط§ط¬ط©طŒ ط§ظ„ط±ط¬ظˆط¹ ظ„ط§ط²ظ… ظٹظƒظˆظ† ط¨ط«ط§ظ†ظٹط© ظˆط§ط­ط¯ط© (`git checkout`)طŒ ظ…ط´ ط¨ظ…ط­ط§ظˆظ„ط© طھط°ظƒط± ظٹط¯ظˆظٹ.
- **ظ…ظپظٹط´ ط³ظƒط±ظٹط¨طھ Python ط¬ط¯ظٹط¯ ظٹظ„ظ…ط³ `mockup_studio.html` (156K ط­ط±ظپ) ظ‚ط¨ظ„ ظ…ط§ ظٹظƒظˆظ† ظپظٹظ‡ commit ط­ط¯ظٹط«.** ط§ظ„طھط¹ط¯ظٹظ„ ط§ظ„ظ…ط·ظ„ظˆط¨ ظ‡ظ†ط§ طµط؛ظٹط± ظˆط¨ط³ظٹط· ط¨ظ…ط§ ظٹظƒظپظٹ ظ„ظ„طھط¹ط¯ظٹظ„ ط§ظ„ظٹط¯ظˆظٹ ط§ظ„ظ…ط¨ط§ط´ط± ظپظ‰ ط£ظٹ ظ…ط­ط±ط± ظ†طµظˆطµ.
- **ظƒظ„ ظپط­طµ "طھظ…" ظ„ط§ط²ظ… ظٹظƒظˆظ† ظ†طھظٹط¬ط© ظپط¹ظ„ظٹط© ظ…ظ† Terminal/Console/BrowserطŒ ظ…ط´ ط§ظپطھط±ط§ط¶ ط£ظˆ "ط§ظ„ظ…ظپط±ظˆط¶ ظٹط´طھط؛ظ„".**

---

## 2. ط®ط·ظˆط§طھ ط§ظ„طھظ†ظپظٹط° â€” ط¨ط§ظ„طھط±طھظٹط¨طŒ ط¨ط¯ظˆظ† طھط®ط·ظٹ

### Step 0 â€” ظپظƒظ‘ ظ‚ظپظ„ git (ظ…ظ„ظپ `nul`)

```powershell
Remove-Item -LiteralPath "\\?\$($PWD.Path)\nul" -Force
```

ظ„ظˆ ظپط´ظ„طھ:

```powershell
cmd /c del "\\.\$($PWD.Path)\nul"
```

ط¨ط¹ط¯ظ‡ط§ ط£ط¶ظپ ظ„ظ€ `.gitignore` (ط§ط¹ظ…ظ„ ط§ظ„ظ…ظ„ظپ ظ„ظˆ ط؛ظٹط± ظ…ظˆط¬ظˆط¯):

```
nul
```

**ظ†ط¬ط§ط­ ط§ظ„ط®ط·ظˆط© =** `git status` ط¨ظٹط´طھط؛ظ„ ظ…ظ† ط؛ظٹط± ط£ظٹ error.

---

### Step 1 â€” Checkpoint ظپظˆط±ظٹ (ط­طھظ‰ ظˆظ‡ظٹ ط­ط§ظ„ط© ظ…ظƒط³ظˆط±ط©)

```powershell
git add -A
git commit -m "WIP checkpoint: pre-recovery state (known broken â€” do not deploy)"
```

**ظ†ط¬ط§ط­ ط§ظ„ط®ط·ظˆط© =** `git log -1` ط¨ظٹظˆط±ظٹظƒ ط§ظ„ظ€ commit ط¯ظ‡.

---

### Step 2 â€” طھط£ظƒظٹط¯ ط­ط§ظ„ط© `<script type="module">` ظپظ‰ ط¢ط®ط± commit ط­ظ‚ظٹظ‚ظٹ

```powershell
git show HEAD:app/templates/mockup_studio.html | Select-String 'type="module"'
```

ط¯ظ‡ **ظ…ط¹ظ„ظˆظ…ط§طھظٹ ط¨ط³** â€” ط§ظ„ظ†طھظٹط¬ط© (ظ…ظˆط¬ظˆط¯ ط£ظˆ ط؛ظٹط± ظ…ظˆط¬ظˆط¯) ط¨طھطھط¹ط§ظ„ط¬ ظپظ‰ Step 4 ط¨ط؛ط¶ ط§ظ„ظ†ط¸ط± ط¹ظ† ظ‚ظٹظ…طھظ‡ط§.

---

### Step 3 â€” ط§ط³طھط¨ط¯ط§ظ„ ط§ظ„ظ€ patch ط§ظ„ظ†ط§ظ‚طµ ط¨ط§ظ„ط´ظٹظ… ط§ظ„ظƒط§ظ…ظ„

**(ط£) ظپظ‰ `app/static/js/mockup-studio/state.js`** â€” طھط£ظƒط¯ ظ…ظ† ظˆط¬ظˆط¯ ظ‡ط°ط§ ط§ظ„ظƒظˆط¯ ط¨ط§ظ„ظƒط§ظ…ظ„ (ط£ط¶ظپظ‡ ظ„ظˆ ظ†ط§ظ‚طµ):

```js
import { currentFrame } from './frames.js';

// âڑ ï¸ڈ TEMPORARY COMPATIBILITY SHIM â€” ظٹظڈط­ط°ظپ ط¨ط¹ط¯ Step 9D
// ط§ظ„ظ‡ط¯ظپ: legacy script (v1 shape) ظٹظ‚ط±ط£/ظٹظƒطھط¨ ط¹ظ„ظ‰ ظ†ظپط³ v2 singleton ظ…ط¨ط§ط´ط±ط©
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

**(ط¨) ظپظ‰ `app/templates/mockup_studio.html`** â€” ط¯ظˆظ‘ط± ط¹ظ„ظ‰ ط§ظ„ظ€ patch ط§ظ„ظ†ط§ظ‚طµ ط§ظ„ط­ط§ظ„ظٹ (ط´ظƒظ„ظ‡ طھظ‚ط±ظٹط¨ظ‹ط§):

```js
const state = window.state;
if (state && state.frames && state.frames.length > 0) {
  const f = state.frames[0];
  if (f.bgGradient === undefined) f.bgGradient = null;
  // ...
}
```

ظˆط§ط³طھط¨ط¯ظ„ظ‡ ط¨ط§ظ„ظƒط§ظ…ظ„ ط¨ط³ط·ط± ظˆط§ط­ط¯ ط¨ط³:

```js
const state = window.state;
```

**ط¹ط¯ظ‘ظ„ظ‡ ظٹط¯ظˆظٹظ‹ط§ ظپظ‰ ظ…ط­ط±ط± ط§ظ„ظ†طµظˆطµ ظ…ط¨ط§ط´ط±ط© â€” ظ„ط§ ط³ظƒط±ظٹط¨طھ Python.**

**ظ†ط¬ط§ط­ ط§ظ„ط®ط·ظˆط© =** ط§ظ„ظƒظˆط¯ ظپظ‰ (ط£) ظ…ظˆط¬ظˆط¯ ط­ط±ظپظٹظ‹ط§ ظپظ‰ `state.js`طŒ ظˆط§ظ„ط³ط·ط± ظپظ‰ (ط¨) ط¨ظ‚ظ‰ ط³ط·ط± ظˆط§ط­ط¯ ط¨ط¯ظˆظ† ط£ظٹ defaults ط¥ط¶ط§ظپظٹط© طھط­طھظ‡.

---

### Step 4 â€” طھط£ظƒظٹط¯ طھط±طھظٹط¨ ط§ظ„ظ€ `<script>` tags

طھط£ظƒط¯ ط¥ظ† ط§ظ„ظ€ HTML ظپظٹظ‡ ط§ظ„طھط±طھظٹط¨ ط¯ظ‡ ط¨ط§ظ„ط¶ط¨ط· (ط§ظ„ظ€ module ط§ظ„ط£ظˆظ„طŒ ط§ظ„ظ€ legacy ط¨ط¹ط¯ظ‡ ط¨ظ€ `defer`):

```html
<script type="module" src="{{ url_for('static', filename='js/mockup-studio/main.js') }}"></script>
<script defer src="...">  <!-- ط§ظ„ظ€ legacy script -->
```

ظ„ظˆ Step 2 ط£ظƒظ‘ط¯ ط؛ظٹط§ط¨ `type="module"` ط®ط§ظ„طµطŒ ط¶ظٹظپظ‡ ط¯ظ„ظˆظ‚طھظٹ ط¨ظ†ظپط³ ط§ظ„ظ…ظˆط¶ط¹ ط¯ظ‡.

**ظ†ط¬ط§ط­ ط§ظ„ط®ط·ظˆط© =**

```powershell
Select-String -Path app\templates\mockup_studio.html -Pattern 'type="module"'
```

ط¨ظٹط±ط¬ظ‘ط¹ ظ†طھظٹط¬ط© ظˆط§ط­ط¯ط© ط¹ظ„ظ‰ ط§ظ„ط£ظ‚ظ„.

---

### Step 5 â€” ط§ط®طھط¨ط§ط± ط¨ط±ط§ظˆط²ط± ط­ظ‚ظٹظ‚ظٹ (ط§ظ„ظپط­طµ ط§ظ„ط­ط§ط³ظ…)

1. ط´ط؛ظ‘ظ„ ط§ظ„ط³ظٹط±ظپط±طŒ ط§ظپطھط­ ط§ظ„طµظپط­ط© ظپظ‰ ط¨ط±ط§ظˆط²ط± ط­ظ‚ظٹظ‚ظٹ.
2. **Console:** طµظپط± errors ط¹ظ†ط¯ ط§ظ„طھط­ظ…ظٹظ„. ظ„ظˆ ط¸ظ‡ط± `TypeError` ط¹ظ„ظ‰ `state.canvas` ط£ظˆ ط£ظٹ ط­ظ‚ظ„ ظ…ظ† ط§ظ„طھط³ط¹ط© â€” ط±ط¬ط¹ ظ„ظ€ Step 3طŒ ط§ظ„ط´ظٹظ… ظ…ط´ ظ…طھط·ط¨ظ‘ظ‚ طµط­ظٹط­.
3. ظ…ظ† Console:

   ```js
   groupSelectedLayers();
   ```

   ط§ظ„ظƒط§ظ†ظپط§ط³ ظ„ط§ط²ظ… ظٹطھط­ط±ظƒ/ظٹطھط؛ظٹظ‘ط± ط¨طµط±ظٹظ‹ط§ **ظپظˆط±ظ‹ط§ ط¨ط¯ظˆظ† reload**.
4. ط¬ط±ظ‘ط¨ ظٹط¯ظˆظٹظ‹ط§: Drag ظ„ط·ط¨ظ‚ط©طŒ ResizeطŒ CropطŒ Multi-select Align â€” ط§ظ„ط£ط±ط¨ط¹ط© ط¯ظˆظ„ ط¨ط§ظ„طھط­ط¯ظٹط¯ (ط¨ظٹط¹ط¯ظ‘ظˆط§ ط¹ظ„ظ‰ ط­ط¯ظˆط¯ moduleâ†”legacy ط§ظ„ظ‡ط´ط©).

**ظ†ط¬ط§ط­ ط§ظ„ط®ط·ظˆط© =** ط§ظ„ط£ط±ط¨ط¹ طھظپط§ط¹ظ„ط§طھ ط´ط؛ط§ظ„ط©طŒ طµظپط± console errors.

---

### Step 6 â€” Checkpoint ظ†ظ‡ط§ط¦ظٹ ط¨ط¹ط¯ ط§ظ„طھط£ظƒط¯

```powershell
git add -A
git commit -m "Fix: dual-state resolved via Proxy shim in state.js; module script tag confirmed"
```

---

## 3. â›” ظ…ظ…ظ†ظˆط¹ط§طھ ظ‚ط·ط¹ظٹط© ط®ظ„ط§ظ„ ط§ظ„طھظ†ظپظٹط°

- ظ…ظ…ظ†ظˆط¹ ط£ظٹ rewrite ط´ط§ظ…ظ„ ظ„ظ…ط±ط§ط¬ط¹ v1 (`state.canvas.width` â†’ `currentFrame().width` ظپظ‰ ظƒظ„ ظ…ظƒط§ظ†).
- ظ…ظ…ظ†ظˆط¹ طھط´ط؛ظٹظ„ ط³ظƒط±ظٹط¨طھ Python ط¬ط¯ظٹط¯ ط¹ظ„ظ‰ `mockup_studio.html` ظ‚ط¨ظ„ commit ط­ط¯ظٹط«.
- ظ…ظ…ظ†ظˆط¹ ط§ظ„ط§ظ†طھظ‚ط§ظ„ ظ„ظ€ Step 9B (`transform.js`) ظ…ظ† `ARCHITECTURE_OVERHAUL_PLAN.md` ظ‚ط¨ظ„ ظ…ط§ Step 5 ظ‡ظ†ط§ ظٹظ†ط¬ط­ ط¨ط§ظ„ظƒط§ظ…ظ„.

---

## 4. ط¨ط¹ط¯ ط§ظ„ط§ط³طھظ‚ط±ط§ط± â€” ط§ظ„ط±ط¬ظˆط¹ ظ„ظ„ط®ط·ط© ط§ظ„ط£طµظ„ظٹط©

ط¨ط¹ط¯ Step 6طŒ ط§ظ„ط±ط¬ظˆط¹ ظٹظƒظˆظ† ظ„ظ†ظ‚ط·ط© Step 9B (`transform.js`) ظپظ‰ `ARCHITECTURE_OVERHAUL_PLAN.md` ظƒظ…ط§ ظ‡ظٹ â€” ط¨ط¯ظˆظ† طھط¹ط¯ظٹظ„ ظپظ‰ ظ†ط·ط§ظ‚ظ‡ط§. ط§ظ„طھطµظ†ظٹظپط§طھ ظˆط§ظ„ظ‚ط±ط§ط±ط§طھ ط§ظ„ظ…طھظپظ‚ ط¹ظ„ظٹظ‡ط§ (snap ظƒظ€ pure functionطŒ `bakeCrop` ظپظ‰ `layers.js`طŒ ط¯ظ…ط¬ `_enterTextEdit`/`_exitTextEdit`/`_textLayerHTML` ظپظ‰ `ui/text-layer.js`طŒ ط¹ط¯ظ… طھط£ط¬ظٹظ„ `renderLayerEl`/`applyLayerVisuals` ظ„ظ€ legacy) طھظپط¶ظ„ ط³ط§ط±ظٹط© ظƒظ…ط§ ط§طھظپظ‚ظ†ط§ ط¹ظ„ظٹظ‡ط§.

> **TODO ظ…ط³ط¬ظ‘ظ„:** ط§ظ„ط´ظٹظ… ظپظ‰ `state.js` (Step 3-ط£) ظ…ط¤ظ‚طھ â€” ظٹظڈط­ط°ظپ ط¨ط§ظ„ظƒط§ظ…ظ„ ط¨ط¹ط¯ ظ…ط§ ط§ظ„ظ€ legacy script ظٹطھط­ظˆظ„ ظ„ظ€ v2 native ظپظ‰ Step 9D.
`

### UI_WIREFRAME.md

`markdown

# UI_WIREFRAME.md â€” Studio Canvas
>
> ظ…ط±ط¬ط¹ ط¨طµط±ظٹ ط¯ظ‚ظٹظ‚ ظ…ط¨ظ†ظٹ ط¹ظ„ظ‰ طھط­ظ„ظٹظ„ Figma UI ظ…ط¨ط§ط´ط±ط©.
> ط§ظ„ظ€ AI ظٹظ‚ط±ط£ ظ‡ط°ط§ ط§ظ„ظ…ظ„ظپ ظ‚ط¨ظ„ ظ„ظ…ط³ ط£ظٹ HTML ط£ظˆ CSS ظ…طھط¹ظ„ظ‚ ط¨ط§ظ„ظ€ layout.
> ظƒظ„ ظ‚ظٹط§ط³ ظ‡ظ†ط§ ظ…ظ‚طµظˆط¯ ظˆظ…ط¨ظ†ظٹ ط¹ظ„ظ‰ ظ…طµط¯ط± ط­ظ‚ظٹظ‚ظٹ â€” ظ„ط§ طھط؛ظٹط±ظ‡ ط¨ط¯ظˆظ† ط³ط¨ط¨.

---

## 1. LEFT PANEL â€” ط§ظ„طھط´ط±ظٹط­ ط§ظ„ظƒط§ظ…ظ„

### ط§ظ„ط£ط¨ط¹ط§ط¯

```
Width:      240px (fixed, not resizable in our implementation)
Height:     100vh - titlebar height (32px)
Background: #1e1e1e
Border-right: 1px solid #2c2c2c
```

### ط§ظ„ظ‡ظٹظƒظ„ ظ…ظ† ط£ط¹ظ„ظ‰ ظ„ط£ط³ظپظ„

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â†گ 0px
â”‚                                         â”‚
â”‚  [âٹ‍ logo â–¾]              [â–،â–، layout]   â”‚  â†گ Title Bar (32px)
â”‚                                         â”‚    bg: #1e1e1e
â”‚  Untitled        â–¾                      â”‚  â†گ File name (20px height)
â”‚  Drafts  [Free]                         â”‚  â†گ subtitle chips (16px)
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  â†گ 68px
â”‚  [File]  [Assets]              [ًں”چ]    â”‚  â†گ Tab Bar (36px)
â”‚   â†‘ active tab = underline accent       â”‚    "File" tab selected by default
â”‚   font: 11px medium                     â”‚    bg: #1e1e1e
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  â†گ 104px
â”‚                                         â”‚
â”‚  Pages                           [+]   â”‚  â†گ Section Header (32px)
â”‚  â†‘ font: 11px, color: #999             â”‚    padding: 0 8px 0 16px
â”‚                                         â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ   â”‚  â†گ Page Item (28px)
â”‚  â”‚  Page 1                         â”‚   â”‚    bg: #2c2c2c (selected)
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک   â”‚    border-radius: 4px
â”‚                                         â”‚    padding: 0 8px 0 12px
â”‚                                         â”‚    font: 12px regular
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  â†گ 164px
â”‚                                         â”‚
â”‚  Layers                                 â”‚  â†گ Section Header (32px)
â”‚  â†‘ font: 11px, color: #999             â”‚    padding: 0 8px 0 16px
â”‚                                         â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ   â”‚  â†گ Layer Item (28px)
â”‚  â”‚ [â–،] Rectangle 1                 â”‚   â”‚    bg: #3b4a6b (selected = blue tint)
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک   â”‚    border-radius: 4px
â”‚                                         â”‚    padding: 0 8px 0 8px
â”‚                                         â”‚
â”‚  (empty space below)                    â”‚
â”‚                                         â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### Layer Item â€” ط§ظ„طھط´ط±ظٹط­ ط§ظ„ط¯ظ‚ظٹظ‚

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  height: 28px
â”‚ [â–¶] [â–،icon] [name text â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€]  â”‚
â”‚  â†‘     â†‘         â†‘                       â”‚
â”‚  8px  16px    12px from icon             â”‚
â”‚                                           â”‚
â”‚  expand     type      layer name          â”‚
â”‚  arrow      icon      font: 12px regular  â”‚
â”‚  (only      (14أ—14)   color: #e0e0e0     â”‚
â”‚   groups)   color:    selected: #ffffff   â”‚
â”‚             #999      truncated w/ â€¦      â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک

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
  locked:     ًں”’ icon appears on right,        text #666
  hidden:     opacity: 0.4 on whole row
```

### Section Header â€” ط§ظ„طھط´ط±ظٹط­

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  height: 32px
â”‚  Section Name                    [icon] â”‚
â”‚  â†‘                                   â†‘  â”‚
â”‚  padding-left: 16px              right: 8px
â”‚  font: 11px                             â”‚
â”‚  font-weight: 500                       â”‚
â”‚  color: #999999                         â”‚
â”‚  letter-spacing: 0.02em                 â”‚
â”‚  text-transform: none (NOT uppercase)   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

---

## 2. RIGHT PANEL â€” ط§ظ„طھط´ط±ظٹط­ ط§ظ„ظƒط§ظ…ظ„

### ط§ظ„ط£ط¨ط¹ط§ط¯

```
Width:      260px (fixed)
Height:     100vh - titlebar (32px)
Background: #1e1e1e
Border-left: 1px solid #2c2c2c
overflow-y: auto (scrollable)
```

### ط§ظ„ظ‡ظٹظƒظ„ ظ…ظ† ط£ط¹ظ„ظ‰ ظ„ط£ط³ظپظ„

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â†گ 0px
â”‚  [Design]  [Prototype]       [100% â–¾]  â”‚  â†گ Tab Bar (40px)
â”‚     â†‘ active tab underlined             â”‚    bg: #1e1e1e
â”‚     font: 12px medium                   â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  â†گ 40px
â”‚                                         â”‚
â”‚  Rectangle          [âٹ‍] [â—‘] [âٹ،] [âٹ‍]  â”‚  â†گ Element name + quick actions (40px)
â”‚  â†‘ selected element name                â”‚    font: 12px medium
â”‚    font: 12px medium, color: #e0e0e0   â”‚    icons: 16أ—16, color: #999
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  â†گ 80px (divider: 1px #2c2c2c)
â”‚                                         â”‚
â”‚  Position                               â”‚  â†گ Section label
â”‚                                         â”‚
â”‚  Alignment                              â”‚  â†گ Alignment row (32px)
â”‚  [|â†گ] [âٹ‍] [â†’|]  [â†‘] [âٹ‍] [â†“]         â”‚    6 icon buttons, 24أ—24 each
â”‚   â†گalign  center  â†’    â†‘    â†“          â”‚    gap: 4px between icons
â”‚                                         â”‚
â”‚  Position                               â”‚  â†گ Position label
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ   â”‚  â†گ X/Y inputs (28px height each)
â”‚  â”‚ X  -309      â”‚  â”‚ Y  -206      â”‚   â”‚    bg: #2c2c2c
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک   â”‚    border: 1px solid #3a3a3a
â”‚   â†‘ label 10px      label color: #999  â”‚    border-radius: 4px
â”‚   â†‘ value 12px      value color: #fff  â”‚    padding: 0 8px
â”‚                                         â”‚
â”‚  Rotation                               â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ   [â†؛] [â†”] [â•ھ]          â”‚  â†گ rotation input + flip buttons
â”‚  â”‚ â†؛  0آ°    â”‚                           â”‚    height: 28px
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک                           â”‚
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  (divider)
â”‚                                         â”‚
â”‚  Layout                                 â”‚  â†گ Section label
â”‚                                         â”‚
â”‚  Dimensions                             â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ   â”‚  â†گ W/H inputs
â”‚  â”‚ W  648       â”‚  â”‚ H  350       â”‚   â”‚    same style as X/Y
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک   â”‚
â”‚                                    [âٹ،] â”‚  â†گ constrain proportions icon (right)
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  (divider)
â”‚                                         â”‚
â”‚  Appearance                     [ًں‘پ] [â—ˆ]â”‚  â†گ section + visibility + blend icons
â”‚                                         â”‚
â”‚  Opacity          Corner radius         â”‚  â†گ two-column row
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ   â”‚
â”‚  â”‚ âٹ،  100%      â”‚  â”‚ âŒ’  0         â”‚   â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک   â”‚
â”‚                                    [â–،] â”‚  â†گ per-corner radius toggle (far right)
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  (divider)
â”‚                                         â”‚
â”‚  Fill                           [âٹ‍] [+]â”‚  â†گ section + icons
â”‚                                         â”‚
â”‚  â”Œâ”€â”€â”گ D9D9D9    100   %   [ًں‘پ]  [â”€]   â”‚  â†گ fill row (32px)
â”‚  â”‚  â”‚ â†‘          â†‘                      â”‚    color swatch: 16أ—16
â”‚  â””â”€â”€â”ک hex input  opacity input          â”‚    border-radius: 2px
â”‚        font:12px  font:12px             â”‚    border: 1px solid #444
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  (divider)
â”‚                                         â”‚
â”‚  Stroke                             [+]â”‚  â†گ collapsed by default (no stroke)
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  (divider)
â”‚                                         â”‚
â”‚  Effects                            [+]â”‚  â†گ collapsed by default
â”‚                                         â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤  (divider)
â”‚                                         â”‚
â”‚  Export                             [+]â”‚  â†گ collapsed by default
â”‚                                         â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### Input Field â€” ط§ظ„ظ…ط¹ظٹط§ط± ط§ظ„ظ…ظˆط­ط¯

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  height: 28px
â”‚ [prefix-icon]  value     â”‚  bg: #2c2c2c
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  border: 1px solid transparent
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
  (X, Y, W, H, â†؛, etc.)
```

### Section Divider

```
height: 1px
background: #2c2c2c
margin: 0  (no vertical margin â€” sections touch the divider directly)
```

### Section Label

```
font-size: 11px
font-weight: 500
color: #999999
padding: 12px 16px 8px 16px
letter-spacing: 0.01em
```

---

## 3. PRIMARY TOOLBAR â€” ط§ظ„ط£ظ‡ظ…

### ط§ظ„ظ…ظˆط¶ط¹

```
position: fixed  â†گ ط¹ط§ظٹظ… ظپظˆظ‚ ط§ظ„ظ€ canvas طھظ…ط§ظ…ط§ظ‹
bottom: 24px
left: 50%
transform: translateX(-50%)  â†گ centered ط¨ط§ظ„ط¸ط¨ط·
z-index: 1000

âڑ ï¸ڈ ظ…ط´ ظپظٹ ط£ط³ظپظ„ ط§ظ„طµظپط­ط© â€” ط¹ط§ظٹظ… ظپظˆظ‚ ط§ظ„ظ€ canvas
âڑ ï¸ڈ ظ…ط´ attached ظ„ظ„ظ€ left ط£ظˆ ط§ظ„ظ€ right panel
âڑ ï¸ڈ ظ„ظˆ ط¶ظٹظ‘ظ‚ ط§ظ„ظ€ viewportطŒ ظٹط¸ظ„ centered ظپظٹ ط§ظ„ظ€ canvas area ظپظ‚ط·
   (ظ…ط´ centered ظپظٹ ط§ظ„ظ€ full page width ط§ظ„ظ„ظٹ ط¨طھط´ظ…ظ„ ط§ظ„ظ€ panels)

left calculation:
  left: calc(240px + (100vw - 240px - 260px) / 2)
  transform: translateX(-50%)
```

### ط§ظ„ط´ظƒظ„

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚                                                                 â”‚
â”‚  [â†–â–¾] [â–،â–¾] [â–،â–¾] [âœ’â–¾] [Tâ–¾] [â—‹] [âٹ‍âپ؛]  â”‚  [âœڈ] [âٹ،] [</>]     â”‚
â”‚                                          â”‚                       â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک

bg: #2c2c2c
border: 1px solid #3a3a3a
border-radius: 10px
padding: 6px 8px
display: flex
align-items: center
gap: 2px
box-shadow: 0 4px 16px rgba(0,0,0,0.5)

Separator (â”‚):
  width: 1px
  height: 20px
  background: #3a3a3a
  margin: 0 6px
```

### ظƒظ„ Tool Button

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  width: 32px
â”‚  [icon]  â”‚  height: 32px
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  border-radius: 6px
              bg: transparent
              icon-size: 16أ—16
              icon-color: #e0e0e0

On hover:
  bg: #3a3a3a

Active (selected tool):
  bg: #0C8CE9  â†گ solid blue fill
  icon-color: #ffffff

The â–¾ arrow (dropdown indicator):
  font-size: 8px
  color: #666
  position: absolute bottom-right of button
  some tools have sub-tools (shown on long-press or click â–¾)
```

### ط§ظ„ط£ط¯ظˆط§طھ ط¨ط§ظ„طھط±طھظٹط¨ ظ…ظ† ط§ظ„ظٹط³ط§ط±

```
Group 1 â€” ط§ظ„ط£ط¯ظˆط§طھ ط§ظ„ط±ط¦ظٹط³ظٹط©:
  1. [â†– â–¾]  Move / Select tool (V)     â†گ ط§ظ„ظ€ active tool = blue bg
  2. [â–، â–¾]  Frame tool (F)             â†گ has dropdown: Frame types
  3. [â–، â–¾]  Shape tool (R)             â†گ has dropdown: Rect/Circle/Line/Arrow
  4. [âœ’ â–¾]  Pen / Vector tool (P)      â†گ future implementation
  5. [T â–¾]  Text tool (T)             â†گ has dropdown: Text options
  6. [â—‹  ]  Component tool             â†گ future implementation
  7. [âٹ‍âپ؛]  Resources / Plugins         â†گ future implementation

[â”€â”€ separator â”€â”€]

Group 2 â€” ط§ظ„ط£ط¯ظˆط§طھ ط§ظ„ط«ط§ظ†ظˆظٹط© (ظٹظ…ظٹظ†):
  8. [âœڈ ]  Hand-drawn / Sketch mode   â†گ future
  9. [âٹ، ]  Dev mode toggle            â†گ future
  10.[</>]  Code / Dev panel           â†گ future
```

### Dropdown Behavior (ظ„ظ…ط§ ط§ظ„ظ€ â–¾ ظٹظڈط¶ط؛ط·)

```
Frame tool dropdown:
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚ ًں“± Phone     â”‚  â†گ 28px height per item
â”‚ ًں’» Tablet    â”‚
â”‚ ًں–¥ Desktop   â”‚
â”‚ ًں“؛ TV        â”‚
â”‚ â”€â”€â”€â”€â”€â”€â”€â”€â”€    â”‚
â”‚ ًں“„ Custom    â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
bg: #2c2c2c
border: 1px solid #3a3a3a
border-radius: 8px
box-shadow: 0 8px 24px rgba(0,0,0,0.6)
padding: 4px
font-size: 12px
appears ABOVE the toolbar (not below)

Shape tool dropdown:
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚ â–، Rectangle  â”‚
â”‚ â—‹ Circle     â”‚
â”‚ â–³ Triangle   â”‚
â”‚ â•± Line       â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

---

## 4. TITLE BAR â€” ط§ظ„ط´ط±ظٹط· ط§ظ„ط¹ظ„ظˆظٹ

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚ height: 48px                                                  â”‚
â”‚ bg: #1e1e1e                                                   â”‚
â”‚ border-bottom: 1px solid #2c2c2c                             â”‚
â”‚                                                               â”‚
â”‚ LEFT:                                                         â”‚
â”‚  [âٹ‍â–¾]  logo + menu (32أ—32 area)                             â”‚
â”‚   â†‘ clicking opens app menu                                   â”‚
â”‚                                                               â”‚
â”‚ CENTER:                                                       â”‚
â”‚  [Untitled â–¾]                                                â”‚
â”‚   â†‘ file name, clickable â†’ rename inline                     â”‚
â”‚   font: 12px medium, color: #e0e0e0                          â”‚
â”‚   â–¾ opens: Rename / Move to project / Share options          â”‚
â”‚                                                               â”‚
â”‚ RIGHT:                                                        â”‚
â”‚  [â–·â–¾]  [Share button]                                        â”‚
â”‚   â†‘ play/present   â†‘ bg: #0C8CE9, border-radius: 6px        â”‚
â”‚                       font: 12px medium, color: #fff         â”‚
â”‚                       padding: 6px 16px                      â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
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
  (subtle outline + shadow ظٹظپطµظ„ظ‡ ط¹ظ† ط§ظ„ظ€ workspace)
```

### Selection Outline ط¹ظ„ظ‰ ط§ظ„ظ€ layer

```
border: 2px solid #0C8CE9
ط§ظ„ظ€ handles: ظ…ط±ط¨ط¹ط§طھ 8أ—8px, bg: #0C8CE9, border: 1px solid white
corner handles: ط¹ظ„ظ‰ ط§ظ„ظ€ 4 ط£ط±ظƒط§ظ†
edge handles: ط¹ظ„ظ‰ ظ…ظ†طھطµظپ ظƒظ„ ط¶ظ„ط¹

Distance indicators (Figma red numbers):
  font: 11px, color: #ff4d4d
  ظٹط¸ظ‡ط±ظˆط§ ظ„ظ…ط§ Shift ظ…ط¶ط؛ظˆط· ط£ط«ظ†ط§ط، hover ط¹ظ„ظ‰ layer طھط§ظ†ظٹ
  (future implementation)
```

---

## 6. SPACING SYSTEM â€” ط§ظ„ظ†ط¸ط§ظ… ط§ظ„ظƒط§ظ…ظ„

```
Base unit: 4px

Panel padding:        12px (--panel-padding)
Section label top:    12px
Section label bottom:  8px
Input height:         28px
Row height:           28px
Icon size (toolbar):  16أ—16
Tool button:          32أ—32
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

## 8. COLOR REFERENCE â€” ظƒظ„ ظ„ظˆظ† ط¨ظ…ظƒط§ظ†ظ‡

```
#111111  workspace background
#1e1e1e  panels background (left + right + title bar)
#2c2c2c  page item selected bg, input bg, toolbar bg, dividers
#2d3a5c  layer item selected bg (blue tint)
#3a3a3a  hover states, borders, separator lines
#444444  input border on hover
#666666  prefix icons, disabled text, â–¾ arrows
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

## 9. IMPLEMENTATION RULES ظ„ظ„ظ€ AI

```
RULE 1: ط§ظ„ظ€ toolbar ط¹ط§ظٹظ… ظپظˆظ‚ ط§ظ„ظ€ canvas ط¨ظ€ position:fixed.
        left ظٹظڈط­ط³ط¨ ط¨ط§ظ„ظ…ط¹ط§ط¯ظ„ط©:
        left: calc(240px + (100vw - 240px - 260px) / 2)
        transform: translateX(-50%)
        NEVER: bottom toolbar attached to page bottom.

RULE 2: ط§ظ„ظ€ left panel ظ„ط§ ظٹط­طھظˆظٹ ط¹ظ„ظ‰ ط£ظٹ controls ط؛ظٹط± ط§ظ„ظ€ Layers ظˆط§ظ„ظ€ Pages.
        NEVER: Add button, Upload button, Canvas settings ظپظٹ ط§ظ„ظ€ left panel.

RULE 3: ظƒظ„ input ظپظٹ ط§ظ„ظ€ right panel ظ„ظ‡ prefix icon طµط؛ظٹط± (X, Y, W, H, â†؛, ط¥ظ„ط®).
        ط§ظ„ظ€ icon color: #666666, size: 10px, ظٹط³ط¨ظ‚ ط§ظ„ظ€ value.

RULE 4: ط§ظ„ظ€ section dividers ظ‡ظٹ 1px lines ط¨ط¯ظˆظ† ط£ظٹ margin vertical.
        ط§ظ„ظ€ sections طھظ„طھطµظ‚ ط¨ط§ظ„ظ€ divider ظ…ط¨ط§ط´ط±ط©.

RULE 5: ط§ظ„ظ€ selected layer ظپظٹ ط§ظ„ظ€ left panel ظ„ظ‡:
        bg: #2d3a5c + left border: 2px solid #0C8CE9
        NEVER: ظپظ‚ط· bg change ط¨ط¯ظˆظ† ط§ظ„ظ€ left border.

RULE 6: ط§ظ„ظ€ active tool ظپظٹ ط§ظ„ظ€ toolbar ظ„ظ‡:
        bg: #0C8CE9 (solid blue), icon-color: #ffffff
        NEVER: ظپظ‚ط· border ط£ظˆ underline.

RULE 7: ط§ظ„ظ€ toolbar dropdowns طھط¸ظ‡ط± ظپظˆظ‚ ط§ظ„ظ€ toolbar (upward) ظ…ط´ طھط­طھظ‡.
        bg: #2c2c2c, border-radius: 8px, padding: 4px.

RULE 8: ط§ظ„ظ€ canvas ظ„ظ‡ subtle shadow ظٹظپطµظ„ظ‡ ط¹ظ† ط§ظ„ظ€ workspace:
        box-shadow: 0 0 0 1px rgba(255,255,255,0.1), 0 8px 40px rgba(0,0,0,0.6)

RULE 9: ظ„ط§ text-transform: uppercase ط¹ظ„ظ‰ ط£ظٹ label.
        Figma ط¨طھط³طھط®ط¯ظ… mixed case ط¯ط§ظٹظ…ط§ظ‹.

RULE 10: ط§ظ„ظ€ Share button ظپظٹ ط§ظ„ظ€ title bar:
         bg: #0C8CE9, border-radius: 6px, padding: 6px 16px, font: 12px/500
```

`

### UX_REWRITE.md

`markdown

# UX_REWRITE.md â€” Studio Canvas
>
> âڑ ï¸ڈ ظ‡ط°ط§ ط§ظ„ظ…ظ„ظپ ط¥ظ„ط²ط§ظ…ظٹ ظˆطµط§ط±ظ…. ط£ظٹ AI ظٹط¹ظ…ظ„ ط¹ظ„ظ‰ ظ‡ط°ط§ ط§ظ„ظ…ط´ط±ظˆط¹ ظٹظ‚ط±ط£ظ‡ ط£ظˆظ„ط§ظ‹ ط¨ط§ظ„ظƒط§ظ…ظ„ ظ‚ط¨ظ„ ظ„ظ…ط³ ط³ط·ط± ظˆط§ط­ط¯.
> ظ‡ط°ط§ ظ„ظٹط³ ظ…ط´ط±ظˆط¹ mockup ط¨ط³ظٹط· â€” ظ‡ط°ط§ ظ…ظ†طھط¬ طھطµظ…ظٹظ… ط§ط­طھط±ط§ظپظٹ ظٹط³طھظ‡ط¯ظپ ظ…ط³طھظˆظ‰ Figma.
> ظƒظ„ ظ‚ط±ط§ط± ظ‡ظ†ط§ ظ…ط¨ظ†ظٹ ط¹ظ„ظ‰ ظ‡ط°ط§ ط§ظ„ظ…ط¹ظٹط§ط±. ظ„ط§ طھط®ظپط¶ ط§ظ„ط³ظ‚ظپ.

---

## ًںژ¯ PRODUCT IDENTITY â€” ظ…ظ† ظ†ط­ظ† ظپط¹ظ„ط§ظ‹

**Studio Canvas** ظ„ظٹط³طھ ط£ط¯ط§ط© mockup. ظ‡ظٹ **ط¨ظٹط¦ط© ط¥ظ†طھط§ط¬ visual content ط§ط­طھط±ط§ظپظٹط©** طھط¹ظ…ظ„ ظپظٹ ط§ظ„ظ…طھطµظپط­.

ط§ظ„ظ‡ط¯ظپ: ط£ظٹ ظ…ط³طھط®ط¯ظ… â€” ظ…طµظ…ظ… ط£ظˆ ط؛ظٹط± ظ…طµظ…ظ… â€” ظٹظپطھط­ ط§ظ„ط£ط¯ط§ط© ظˆظٹط·ظ„ط¹ ظ…ظ†ظ‡ط§ **output ط¨طµط±ظٹ ظٹط¨ط§ظ† ظƒط£ظ†ظ‡ ط®ط±ط¬ ظ…ظ† Figma ط£ظˆ Photoshop**طŒ ظپظٹ ظˆظ‚طھ ط£ظ‚ظ„ ط¨ظƒطھظٹط±.

ط§ظ„ظ…ط¹ظٹط§ط± ط§ظ„ظˆط­ظٹط¯ ظ„ظ„ط­ظƒظ… ط¹ظ„ظ‰ ط£ظٹ feature ط£ظˆ UI decision:
> "ظ‡ظ„ ظ‡ط°ط§ ظٹط¬ط¹ظ„ ط§ظ„ظ€ output ط§ظ„ظ†ظ‡ط§ط¦ظٹ ظٹط¨ط§ظ† ط£ظƒط«ط± ط§ط­طھط±ط§ظپظٹط©طں ظˆظ‡ظ„ ط§ظ„ط·ط±ظٹظ‚ ظ„ظ„ظˆطµظˆظ„ ط¥ظ„ظٹظ‡ ط·ط¨ظٹط¹ظٹط© ظˆط؛ظٹط± ظ…ظڈط¬ظ‡ظگط¯ط©طں"

ظ„ظˆ ط§ظ„ط¥ط¬ط§ط¨ط© ظ„ط§ ط¹ظ„ظ‰ ط£ظٹ ظ…ظ†ظ‡ظ…ط§ â€” ظ„ط§ طھظپط¹ظ„ظ‡.

---

## ًںڈ—ï¸ڈ LAYOUT ARCHITECTURE â€” ط§ظ„ط¨ظ†ظٹط© ط§ظ„ط¬ط¯ظٹط¯ط© ط§ظ„ظƒط§ظ…ظ„ط©

### ط§ظ„ظ‚ط§ط¹ط¯ط© ط§ظ„ط£ظˆظ„ظ‰ ظˆط§ظ„ط£ظ‡ظ…: ط§ظ„ظ€ Canvas ظ…ظ„ظƒ ط§ظ„ظ…ط³طھط®ط¯ظ…

ط§ظ„ظ€ canvas ظپط±ط§ط؛ ط­ط± طھظ…ط§ظ…ط§ظ‹. ظ„ط§ ظٹظˆط¬ط¯ "background layer" ط¥ظ„ط²ط§ظ…ظٹطŒ ظ„ط§ ظٹظˆط¬ط¯ frame ط§ظپطھط±ط§ط¶ظٹطŒ ظ„ط§ ظٹظˆط¬ط¯ ط£ظٹ ظ‚ظٹط¯ ط¹ظ„ظ‰ ظ…ط§ ظٹط¶ط¹ظ‡ ط§ظ„ظ…ط³طھط®ط¯ظ… ط£ظˆ ط£ظٹظ† ظٹط¶ط¹ظ‡.

### ط§ظ„ظ‡ظٹظƒظ„ ط§ظ„ط¬ط¯ظٹط¯

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  TITLE BAR (32px)                                               â”‚
â”‚  [logo]  [file name â€” double click to rename]  [Share] [Export] â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  LEFT PANEL  â”‚        CANVAS AREA           â”‚   RIGHT PANEL     â”‚
â”‚   (240px)    â”‚     (fluid â€” takes rest)     â”‚    (260px)        â”‚
â”‚              â”‚                              â”‚                   â”‚
â”‚  LAYERS only â”‚   [viewport / infinite-ish]  â”‚  PROPERTIES only  â”‚
â”‚              â”‚                              â”‚                   â”‚
â”‚  â”€ no add    â”‚   canvas floats centered     â”‚  of selected      â”‚
â”‚    button    â”‚   on dark checkerboard bg    â”‚  element          â”‚
â”‚  â”€ no canvas â”‚                              â”‚                   â”‚
â”‚    controls  â”‚                              â”‚  â”€ no canvas      â”‚
â”‚  â”€ no drafts â”‚                              â”‚    settings here  â”‚
â”‚    mixed in  â”‚                              â”‚                   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  PRIMARY TOOLBAR (48px) â€” centered, floating above canvas edge  â”‚
â”‚  [V] [F] [R] [T] [P] [/]  â”€â”€  [Zoomâˆ’] [%] [Zoom+] [Fit]       â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

**ط§ظ„ظ…ظ‚ط§ط³ط§طھ ط«ط§ط¨طھط© ظˆظ„ط§ طھطھط؛ظٹط± ط£ط¨ط¯ط§ظ‹:**

- Left Panel: `240px` â€” LAYERS ظپظ‚ط·
- Right Panel: `260px` â€” PROPERTIES ظپظ‚ط·
- Title Bar: `32px`
- Primary Toolbar: `48px` â€” floatingطŒ centered ظپظˆظ‚ ط§ظ„ظ€ canvas

---

## ًں“گ LEFT PANEL â€” LAYERS ONLY

### ظ…ط§ ظٹظˆط¬ط¯ ظپظٹ ط§ظ„ظ€ Left Panel

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  LAYERS          [search icon] â”‚  â†گ header
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  â–¼ ًں“¦ Group 1                  â”‚  â†گ group (collapsible)
â”‚     ًں–¼ Hero Image              â”‚
â”‚     T  Headline Text           â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€     â”‚
â”‚  ًں–¼ Background                 â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ظ…ط§ ظ„ط§ ظٹظˆط¬ط¯ ظپظٹ ط§ظ„ظ€ Left Panel ط£ط¨ط¯ط§ظ‹

- â‌Œ "Add Layer" button
- â‌Œ "Upload" button
- â‌Œ Drafts tree
- â‌Œ Canvas size controls
- â‌Œ Background controls
- â‌Œ Pages section (طھطھط­ظˆظ„ ظ„ظ€ tab ظ…ظ†ظپطµظ„ ظپظٹ Title Bar ظ„ط§ط­ظ‚ط§ظ‹)

### Layer Item â€” ط§ظ„ظ…ظƒظˆظ†ط§طھ ط§ظ„ط¯ظ‚ظٹظ‚ط©

```
[â–¶/â–¼] [thumb 20أ—20] [icon] [name â€”â€”â€”â€”â€”â€”â€”â€”â€”â€”] [ًں‘پ] [ًں”’]
  â†‘       â†‘           â†‘         â†‘                â†‘    â†‘
expand  preview    type      editable          visible lock
(groups  (16أ—16   emoji     inline on          toggle toggle
 only)   canvas   (T/ًں–¼/â–¶/  double-click
         preview) â¬œ/ًں“¦)
```

**Layer Item Interactions:**

- `click` â†’ select
- `Shift+click` â†’ add to selection
- `double-click` on name â†’ inline rename (input replaces name span)
- `right-click` â†’ context menu (14 items â€” ط¨ط¯ظˆظ† طھط؛ظٹظٹط±)
- `drag` â†’ reorder (ظ…ط¹ drop indicator line)
- `â–¶/â–¼ icon` â†’ expand/collapse group (groups only)
- `ًں‘پ icon` â†’ toggle visibility
- `ًں”’ icon` â†’ toggle lock

**Layer depth indentation:**

- Root level: `padding-left: 8px`
- Each nested level adds: `16px`
- Maximum visual depth: 4 levels

---

## ًںژ¨ CANVAS AREA â€” ط§ظ„ظپط±ط§ط؛ ط§ظ„ط­ط±

### Canvas Background (ط§ظ„ظ€ workspaceطŒ ظ…ط´ ط§ظ„ظ€ canvas ظ†ظپط³ظ‡)

```css
background: #111111;  /* dark neutral â€” ظٹط®ظ„ظٹ ط§ظ„ظ€ canvas ظٹط¨ط±ط² */
/* checkerboard pattern ط®ظپظٹظپ ط¬ط¯ط§ظ‹ ظ„ظ„ط´ظپط§ظپظٹط© */
background-image: repeating-conic-gradient(#1a1a1a 0% 25%, #111111 0% 50%);
background-size: 20px 20px;
```

### Canvas ظ†ظپط³ظ‡

- ظٹط·ظپظˆ ظپظٹ ط§ظ„ظ…ظ†طھطµظپ
- ظ„ظ‡ shadow ط®ظپظٹظپ ظٹظپطµظ„ظ‡ ط¹ظ† ط§ظ„ظ€ workspace
- ط£ط¨ط¹ط§ط¯ظ‡ ط¨طھظڈط­ط¯ط¯ ظ…ظ† ط§ظ„ظ€ Title Bar ط£ظˆ ط§ظ„ظ€ Canvas Settings (ظپظٹ modal ظ…ظ†ظپطµظ„)
- **ظ„ط§ طھظˆط¬ط¯ ط£ط¨ط¹ط§ط¯ ط«ط§ط¨طھط© ط¥ظ„ط²ط§ظ…ظٹط©** â€” ط§ظ„ظ…ط³طھط®ط¯ظ… ظٹط®طھط§ط±

### Canvas Empty State

```
[ط£ظٹظ‚ظˆظ†ط© ط¨ط³ظٹط·ط©]
Start creating
Press F to insert a frame, T for text, R for shapes
or drag any image here
```

- ظ„ط§ buttons ظپظٹ ط§ظ„ظ€ empty state â€” ظپظ‚ط· hints ظ„ظ„ظ€ keyboard shortcuts
- ط§ظ„ظ€ hint ظٹط®طھظپظٹ ظپظˆط± ط¥ط¶ط§ظپط© ط£ظٹ ط¹ظ†طµط±

### Canvas Interaction Rules

- `click` on empty area â†’ deselect all
- `double-click` on text layer â†’ enter text edit mode (inlineطŒ ط¨ط¯ظˆظ† ط²ط±ط§ط± ظپظٹ ط§ظ„ظ€ sidebar)
- `drag file` onto canvas â†’ creates layer automatically ط¨ط­ط¬ظ… ط§ظ„طµظˆط±ط©/ط§ظ„ظپظٹط¯ظٹظˆ
- `scroll wheel` â†’ zoom (Ctrl+scroll = finer zoom)
- `Space+drag` â†’ pan (hand tool ظ…ط¤ظ‚طھ)
- `middle mouse button + drag` â†’ pan

---

## ًں› ï¸ڈ PRIMARY TOOLBAR â€” ط§ظ„ط£ط¯ظˆط§طھ

### ط§ظ„ط´ظƒظ„

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  [V] [F] [R] [T] [P] [/]  â”‚  [âˆ’] [42%] [+] [âٹ،]     â”‚
â”‚   â†‘   â†‘   â†‘   â†‘   â†‘   â†‘         â†‘          â†‘        â”‚
â”‚  Sel Frm Shp Txt Pen Line       Zoom       Fit       â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط§ظ„ط£ط¯ظˆط§طھ

| Tool | Key | ط§ظ„ظˆط¸ظٹظپط© | Cursor |
|------|-----|---------|--------|
| Select (V) | V | طھط­ط¯ظٹط¯ ظˆطھط­ط±ظٹظƒ | arrow |
| Frame (F) | F | ط±ط³ظ… frame ط¨ط£ط¨ط¹ط§ط¯ ط­ط±ط© ط¨ط§ظ„ط¯ط±ط§ط؛ | crosshair |
| Shape (R) | R | ط±ط³ظ… shape (ظٹظپطھط­ shape picker) | crosshair |
| Text (T) | T | ط±ط³ظ… text box ط¨ط§ظ„ط¯ط±ط§ط؛ | crosshair-text |
| Pen (P) | P | ًںڑ« placeholder â€” future vector tool | â€” |
| Line (/) | / | ط±ط³ظ… line ط¨ط§ظ„ط¯ط±ط§ط؛ | crosshair |

### Tool Behavior ط§ظ„ظ‚ظˆط§ط¹ط¯ ط§ظ„طµط§ط±ظ…ط©

**ظƒظ„ tool ط¨ظٹط·ظ„ط¨ ظ…ظ† ط§ظ„ظ…ط³طھط®ط¯ظ… ظٹط±ط³ظ… ط¹ظ„ظ‰ ط§ظ„ظ€ canvas â€” ظ…ط´ ظٹط¶ط؛ط· ط²ط±ط§ط±:**

```
User activates Frame tool (F)
â†’ cursor = crosshair
â†’ mousedown on canvas â†’ start drawing rectangle
â†’ mousemove â†’ live preview of frame bounds (dashed outline)
â†’ mouseup â†’ frame created at drawn dimensions
â†’ immediately opens frame picker popup (browser/phone/laptop/tablet/none)
â†’ tool auto-reverts to Select (V)
```

```
User activates Text tool (T)
â†’ cursor = crosshair-text
â†’ mousedown on canvas â†’ start drawing text box
â†’ mouseup â†’ text layer created at drawn dimensions
â†’ immediately enters inline text edit mode
â†’ tool auto-reverts to Select (V)
```

```
User activates Shape tool (R)
â†’ shape picker popup appears (rectangle/circle/triangle/line)
â†’ user picks shape type
â†’ cursor = crosshair
â†’ mousedown â†’ drag â†’ mouseup â†’ shape created at drawn dimensions
â†’ tool auto-reverts to Select (V)
```

**âڑ ï¸ڈ NEVER: ط£ظٹ tool ظٹط¶ظٹظپ element طھظ„ظ‚ط§ط¦ظٹط§ظ‹ ط¨ط¯ظˆظ† ط±ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ… ط¹ظ„ظ‰ ط§ظ„ظ€ canvas ط£ظˆظ„ط§ظ‹.**
**âڑ ï¸ڈ NEVER: ط²ط±ط§ط± "Add Layer" ظپظٹ ط£ظٹ ظ…ظƒط§ظ† ظپظٹ ط§ظ„ظˆط§ط¬ظ‡ط©.**

---

## âڑ™ï¸ڈ RIGHT PANEL â€” PROPERTIES

### ط§ظ„ظ…ط¨ط¯ط£ ط§ظ„ط£ط³ط§ط³ظٹ

ط§ظ„ظ€ Right Panel ط¨ظٹطھط؛ظٹط± ط¨ط§ظ„ظƒط§ظ…ظ„ ط­ط³ط¨ ظ…ط§ ظ‡ظˆ selected. ظ‡ظˆ ظ…ط³ط¤ظˆظ„ ط¹ظ† ط®ط§طµظٹط© ظˆط§ط­ط¯ط© ط¨ط³: **"ط¥ظٹظ‡ ط§ظ„ظ„ظٹ طھظ‚ط¯ط± طھط¹ظ…ظ„ظ‡ ظ„ظ„ط¹ظ†طµط± ط¯ظ‡ ط¯ظ„ظˆظ‚طھظٹطں"**

### ط§ظ„ط­ط§ظ„ط§طھ ط§ظ„ط«ظ„ط§ط«

**ط­ط§ظ„ط© ظ،: ظ„ط§ ظٹظˆط¬ط¯ selection**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  Canvas               â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  W [1600] H [1200]    â”‚
â”‚  [â”€â”€â”€â”€â”€â”€ Presets â”€â”€]  â”‚  â†گ dropdown: Mobile/Desktop/YouTube/etc.
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Background           â”‚
â”‚  [Color] [Gradient]   â”‚
â”‚  [Image] [Video]      â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Canvas FX            â”‚
â”‚  VFX: [none â–¾]        â”‚
â”‚  Scene: [none â–¾]      â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

**ط­ط§ظ„ط© ظ¢: Layer selected (Image/Frame)**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  [Layer name â€” edit]  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  TRANSFORM            â”‚
â”‚  X[___] Y[___]        â”‚
â”‚  W[___] H[___] [ًں”—]   â”‚  â†گ lock aspect ratio
â”‚  â†»[__آ°]  âٹ‍[__%]      â”‚  â†گ rotate, scale
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  APPEARANCE           â”‚
â”‚  Opacity [â”€â”€â”€â”€] 100%  â”‚
â”‚  Radius  [â”€â”€â”€â”€]  0px  â”‚
â”‚  â”ŒTLâ”گâ”ŒTRâ”گ             â”‚
â”‚  â””BLâ”کâ””BRâ”ک  per-corner â”‚
â”‚  Shadow [â—ڈâ—‹â—‹â—‹â—‹]       â”‚
â”‚  Style  [cards grid]  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  FILL & STROKE        â”‚
â”‚  Fill [â– ] [#RRGGBB]   â”‚
â”‚  Stroke [â– ] [1px]     â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  CONTENT              â”‚  â†گ ظ„ظ„ظ€ image/video layers ظپظ‚ط·
â”‚  [image picker grid]  â”‚
â”‚  [Upload] [URL]       â”‚
â”‚  [âœ‚ Crop] [âœ¨ Remove BG]â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  FRAME                â”‚  â†گ ظ„ظ„ظ€ frame layers ظپظ‚ط·
â”‚  [Browser][Phone]     â”‚
â”‚  [Laptop][Tablet][â€”]  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  EFFECTS              â”‚
â”‚  [+ Add Effect]       â”‚
â”‚  â—‹ Drop Shadow        â”‚
â”‚    X[4] Y[4] B[12]    â”‚
â”‚    [â–  color]          â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

**ط­ط§ظ„ط© ظ£: Text Layer selected**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  TRANSFORM            â”‚
â”‚  (ظ†ظپط³ ط§ظ„ظپظˆظ‚)          â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  TYPOGRAPHY           â”‚
â”‚  Font [Inter      â–¾]  â”‚
â”‚  Weight [Regular  â–¾]  â”‚
â”‚  Size [16]  LH [1.5]  â”‚
â”‚  LS [0]               â”‚
â”‚  [L][C][R][J]  align  â”‚
â”‚  [â¬†][âٹ‍][â¬‡]  v-align  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  TEXT COLOR           â”‚
â”‚  Fill [â– ] [#FFFFFF]   â”‚
â”‚  Opacity [â”€â”€â”€â”€] 100%  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  APPEARANCE           â”‚
â”‚  (ظ†ظپط³ ط§ظ„ظپظˆظ‚)          â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  EFFECTS              â”‚
â”‚  (ظ†ظپط³ ط§ظ„ظپظˆظ‚)          â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

### ط­ط§ظ„ط© Crop Mode (طھط·ط؛ظ‰ ط¹ظ„ظ‰ ظƒظ„ ط­ط§ط¬ط©)

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  âœ‚ Crop Mode          â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Top    [â”€â”€â”€â”€] 0%     â”‚
â”‚  Right  [â”€â”€â”€â”€] 0%     â”‚
â”‚  Bottom [â”€â”€â”€â”€] 0%     â”‚
â”‚  Left   [â”€â”€â”€â”€] 0%     â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [Cancel]   [âœ“ Done]  â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

---

## ًں—‚ï¸ڈ CANVAS SETTINGS MODAL (ط¬ط¯ظٹط¯ â€” ظٹط­ظ„ ظ…ط­ظ„ ط§ظ„ظ€ canvas controls ظپظٹ ط§ظ„ظ€ sidebar)

ط¹ظ†ط¯ ط§ظ„ظ†ظ‚ط± ط¹ظ„ظ‰ ط£ط¨ط¹ط§ط¯ ط§ظ„ظ€ canvas ظپظٹ ط§ظ„ظ€ title bar ط£ظˆ ط¨ظ€ `Ctrl+Shift+P`:

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  Canvas Settings                    [âœ•] â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Preset:  [Custom           â–¾]          â”‚
â”‚                                         â”‚
â”‚  Width  [1600]  Height [1200]           â”‚
â”‚                                         â”‚
â”‚  Common presets:                        â”‚
â”‚  [1920أ—1080] [1280أ—720] [1200أ—628]      â”‚
â”‚  [1080أ—1080] [1080أ—1920] [828أ—1792]     â”‚
â”‚  [2560أ—1440] [3840أ—2160]                â”‚
â”‚                                         â”‚
â”‚  Units: [px â–¾]                          â”‚
â”‚                                         â”‚
â”‚  [Cancel]              [Apply]          â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

**âڑ ï¸ڈ NEVER: canvas size controls ظ…ط¯ظ…ط¬ط© ظپظٹ ط§ظ„ظ€ sidebar ظ…ط¨ط§ط´ط±ط© â€” ط¯ط§ظٹظ…ط§ظ‹ ظپظٹ modal ظ…ظ†ظپطµظ„.**

---

## ًں“پ DRAFTS â€” ظ†ظ‚ظ„ط© ظƒط§ظ…ظ„ط©

ط§ظ„ظ€ Drafts Panel ظٹظ†طھظ‚ظ„ ظ…ظ† ط§ظ„ظ€ left sidebar ط¥ظ„ظ‰:
**Title Bar â†’ File Menu (dropdown)**

```
[Studio Canvas â–¾]
â”œâ”€â”€ New Canvas
â”œâ”€â”€ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
â”œâ”€â”€ Save (Ctrl+S)
â”œâ”€â”€ Save as Draft
â”œâ”€â”€ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
â”œâ”€â”€ My Drafts...   â†’ ظٹظپطھط­ modal
â””â”€â”€ Export...      â†’ ظٹظپطھط­ export options
```

**My Drafts Modal:**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ
â”‚  My Drafts                              [+ New] [âœ•]   â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [Search drafts...]                                   â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”گ            â”‚
â”‚  â”‚ [thumb]  â”‚  â”‚ [thumb]  â”‚  â”‚ [thumb]  â”‚            â”‚
â”‚  â”‚ Name     â”‚  â”‚ Name     â”‚  â”‚ Name     â”‚            â”‚
â”‚  â”‚ 2d ago   â”‚  â”‚ 5d ago   â”‚  â”‚ 1w ago   â”‚            â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک            â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”ک
```

**âڑ ï¸ڈ NEVER: Drafts tree ظ…ط¯ظ…ظˆط¬ ظپظٹ ط§ظ„ظ€ left panel ظ…ط¹ ط§ظ„ظ€ layers.**

---

## âŒ¨ï¸ڈ KEYBOARD SHORTCUTS â€” ط§ظ„ظƒط§ظ…ظ„ط©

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

## ًںژ¯ INTERACTION QUALITY BAR â€” ط§ظ„ظ…ط¹ظٹط§ط± ط§ظ„ط°ظٹ ظ„ط§ ظ†طھظ†ط§ط²ظ„ ط¹ظ†ظ‡

ظƒظ„ interaction ظپظٹ ط§ظ„ط£ط¯ط§ط© ظ„ط§ط²ظ… طھط¹ط¯ظٹ ط§ظ„ط§ط®طھط¨ط§ط±ط§طھ ط¯ظٹ:

### ظ،. Zero Friction Test

ط§ظ„ظ…ط³طھط®ط¯ظ… ظٹظ‚ط¯ط± ظٹظˆطµظ„ ظ„ط£ظٹ feature ط£ط³ط§ط³ظٹط© ظپظٹ **ط£ظ‚ظ„ ظ…ظ† 3 clicks ط£ظˆ keystrokes**.

ط§ظ„ط£ظ…ط«ظ„ط©:

- ط¥ط¶ط§ظپط© text: `T` â†’ draw â†’ type (3 actions)
- طھط؛ظٹظٹط± ظ„ظˆظ†: click layer â†’ click color swatch â†’ pick color (3 actions)
- Export: `Ctrl+Shift+E` â†’ 1 action

ظ„ظˆ ط£ظٹ workflow ط¨ظٹط­طھط§ط¬ ط£ظƒطھط± ظ…ظ† 3 stepsطŒ ظٹطھط±ط§ط¬ط¹ ظˆظٹطھط¹ط§ط¯ ط§ظ„طھطµظ…ظٹظ….

### ظ¢. 60fps Drag Test

ط£ظٹ drag operation (moveطŒ resizeطŒ crop) ظ„ط§ط²ظ… طھط´طھط؛ظ„ ط¨ظ€ 60fps ط¨ط¯ظˆظ† ط£ظٹ lag.

ط§ظ„ظ‚ط§ط¹ط¯ط©: `mousemove` â†’ `requestAnimationFrame` â†’ `applyLayerTransform()`
ظ„ط§ `renderAll()` ط£ط«ظ†ط§ط، drag. ط£ط¨ط¯ط§ظ‹.

### ظ£. Predictability Test

ط£ظٹ action ط¨ظٹط­ط¯ط« ظپظٹ ط§ظ„ط£ط¯ط§ط©طŒ ط§ظ„ظ…ط³طھط®ط¯ظ… ط§ظ„ظ…ظپط±ظˆط¶ ظٹطھظˆظ‚ط¹ظ‡ ظ‚ط¨ظ„ ظ…ط§ ظٹط­طµظ„.

ظ…ط«ط§ظ„ ط¹ظ„ظ‰ ط§ظ„ظپط´ظ„: "Switch to Text" button â€” ط§ظ„ظ…ط³طھط®ط¯ظ… ظ…ط´ ظ…طھظˆظ‚ط¹ ط¥ظ†ظ‡ ظ…ط­طھط§ط¬ ظٹط¹ظ…ظ„ ظƒط¯ظ‡.
ظ…ط«ط§ظ„ ط¹ظ„ظ‰ ط§ظ„ظ†ط¬ط§ط­: double-click on text layer â†’ enters edit mode (ظ…طھظˆظ‚ط¹ ط¬ط¯ط§ظ‹).

### ظ¤. Professional Output Test

ط£ظٹ screenshot ظ„ظ„ط£ط¯ط§ط© ط£ط«ظ†ط§ط، ط§ظ„ط´ط؛ظ„ ط§ظ„ظ…ظپط±ظˆط¶ ظٹط¨ط§ظ† ظƒظ€ professional design toolطŒ ظ…ط´ ظƒظ€ side project.

ط§ظ„ظ…ط¹ط§ظٹظٹط±:

- ط§ظ„ظ€ spacing ط¨ظٹظ† ط¹ظ†ط§طµط± ط§ظ„ظ€ UI consistent (8px grid)
- ط§ظ„ط£ظ„ظˆط§ظ† ظ…ظ† ط§ظ„ظ€ design tokens ظپظ‚ط· â€” ظ„ط§ raw hex ظپظٹ ط§ظ„ظƒظˆط¯
- ط§ظ„ظ€ text legible ظپظٹ ظƒظ„ ط§ظ„ط£ط­ط¬ط§ظ…
- ط§ظ„ظ€ hover states ظˆط§ط¶ط­ط© ظˆط³ط±ظٹط¹ط© (120ms max)

---

## ًں”´ UX VIOLATIONS â€” ظ…ط§ ظٹط¬ط¨ ط¥ط²ط§ظ„طھظ‡ ظپظˆط±ط§ظ‹

ط¯ظٹ violations ظ…ظˆط¬ظˆط¯ط© ظپظٹ ط§ظ„ظƒظˆط¯ ط§ظ„ط­ط§ظ„ظٹ ظˆطھطھط­ظ„ ظپظٹ ط£ظˆظ„ refactor:

### VIOLATION-01: "Add Layer" Button ظپظٹ ط§ظ„ظ€ Left Panel

**ط§ظ„ظ…ط´ظƒظ„ط©:** ط¨ظٹظƒط³ط± ط§ظ„ظ€ mental model. ط§ظ„ظ€ left panel ظ„ظ„ظ€ layersطŒ ظ…ط´ ظ„ط¥ط¶ط§ظپط© elements.
**ط§ظ„ط­ظ„:** ظٹظڈط­ط°ظپ. ط§ظ„ط¥ط¶ط§ظپط© ظپظ‚ط· ط¹ط¨ط± ط§ظ„ظ€ toolbar tools.

### VIOLATION-02: "Switch to Text / Switch to Layer" Button

**ط§ظ„ظ…ط´ظƒظ„ط©:** ط§ظ„ظ…ط³طھط®ط¯ظ… ظ…ط´ ط§ظ„ظ…ظپط±ظˆط¶ ظٹظپظƒط± ظپظٹ ظ†ظˆط¹ ط§ظ„ظ€ layer â€” ظ‡ظˆ ط¨ظٹط±ط³ظ…طŒ ظ…ط´ ط¨ظٹط®طھط§ط± type.
**ط§ظ„ط­ظ„:** ظٹظڈط­ط°ظپ ط¨ط§ظ„ظƒط§ظ…ظ„. ط§ظ„ظ†ظˆط¹ ط¨ظٹطھط­ط¯ط¯ ظ…ظ† ط§ظ„ظ€ tool ط§ظ„ظ…ط³طھط®ط¯ظ… ظپظٹ ط§ظ„ط±ط³ظ….

### VIOLATION-03: Canvas Controls ظپظٹ ط§ظ„ظ€ Left Panel

**ط§ظ„ظ…ط´ظƒظ„ط©:** ط¨ظٹط®ظ„ط· canvas settings ظ…ط¹ layer management.
**ط§ظ„ط­ظ„:** Canvas Settings â†’ modal ظ…ظ†ظپطµظ„ (Ctrl+Shift+P).

### VIOLATION-04: Drafts Tree ظ…ط¯ظ…ظˆط¬ ظ…ط¹ Layers

**ط§ظ„ظ…ط´ظƒظ„ط©:** ط´ط§ط´ط© ظˆط§ط­ط¯ط© ط¨طھط¹ظ…ظ„ ط´ط؛ظ„طھظٹظ† â€” layers management ظˆط¯raft navigation.
**ط§ظ„ط­ظ„:** Drafts â†’ File Menu ظپظٹ Title Bar.

### VIOLATION-05: Upload Button ظپظٹ ط§ظ„ظ€ Left Panel Header

**ط§ظ„ظ…ط´ظƒظ„ط©:** Upload ط¹ظ…ظ„ظٹط© طھط¶ظٹظپ layer â€” طھط¨ظ‚ظ‰ ظپظٹ ط§ظ„ظ€ toolbarطŒ ظ…ط´ ظپظٹ ط§ظ„ظ€ panel header.
**ط§ظ„ط­ظ„:** ظٹظڈط­ط°ظپ. Upload ظ…طھط§ط­ ظ…ظ† ط®ظ„ط§ظ„ drag & drop ط¹ظ„ظ‰ ط§ظ„ظ€ canvasطŒ ط£ظˆ ظ…ظ† Image picker ظپظٹ ط§ظ„ظ€ right panel ظ„ظ…ط§ ظٹظƒظˆظ† layer selected.

---

## ًں”µ DESIGN TOKENS â€” ظ„ط§ طھظڈط®ط§ظ„ظژظپ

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

## ًں“‹ IMPLEMENTATION ORDER â€” ط§ظ„طھط±طھظٹط¨ ط§ظ„طµط­ظٹط­ ظ„ظ„طھظ†ظپظٹط°

ظ„ط§ طھط¨ط¯ط£ ط¨ظ€ feature ط¬ط¯ظٹط¯ط© ظ‚ط¨ظ„ ط¥ظ† ط§ظ„ظ€ base UX ظٹظƒظˆظ† طµط­.

```
Phase 1 â€” Structure (ط§ظ„ط£ط³ط§ط³)
  â”œâ”€â”€ ط¥ط²ط§ظ„ط© VIOLATION-01: "Add Layer" button ظ…ظ† ط§ظ„ظ€ left panel
  â”œâ”€â”€ ط¥ط²ط§ظ„ط© VIOLATION-02: "Switch to Text/Layer" button
  â”œâ”€â”€ ط¥ط²ط§ظ„ط© VIOLATION-03: Canvas controls ظ…ظ† ط§ظ„ظ€ left panel
  â”œâ”€â”€ ط¥ط²ط§ظ„ط© VIOLATION-04: Drafts ظ…ظ† ط§ظ„ظ€ left panel â†’ File Menu
  â””â”€â”€ ط¥ط²ط§ظ„ط© VIOLATION-05: Upload button ظ…ظ† ط§ظ„ظ€ panel header

Phase 2 â€” Canvas Drawing Tools
  â”œâ”€â”€ Frame tool: draw to create (ط¨ط¯ظ„ click to create)
  â”œâ”€â”€ Text tool: draw text box (ط¨ط¯ظ„ click to create)
  â”œâ”€â”€ Shape tool: draw shape (ظ†ظپط³ ط§ظ„ظ€ current behavior â€” OK)
  â””â”€â”€ Space+drag to pan

Phase 3 â€” Right Panel Reorganization
  â”œâ”€â”€ Transform section (طھظ†ط¸ظٹظپ â€” aspect ratio lock)
  â”œâ”€â”€ Appearance section (طھظ†ط¸ظٹظپ)
  â”œâ”€â”€ Content section (image/video â€” separate from Frame)
  â”œâ”€â”€ Frame section (browser/phone/etc.)
  â””â”€â”€ Effects section (ظ…ط¹ params editor â€” ظ…ظˆط¬ظˆط¯ ظ…ظ† ظ‚ط¨ظ„)

Phase 4 â€” Canvas Settings Modal
  â””â”€â”€ Ctrl+Shift+P â†’ modal ط¨ظ€ presets ظˆ custom dims

Phase 5 â€” Title Bar
  â”œâ”€â”€ File name (editable)
  â”œâ”€â”€ File menu (Drafts ظ…ظˆط¬ظˆط¯ظٹظ† ظ‡ظ†ط§)
  â”œâ”€â”€ Canvas dimensions chip (ظٹظپطھط­ Phase 4 modal)
  â””â”€â”€ Export button (ظٹط­ظ„ ظ…ط­ظ„ ط§ظ„ظ€ FAB)
```

---

## ًںڑ« FINAL RULES â€” ظ„ط§ ط§ط³طھط«ظ†ط§ط،ط§طھ

```
1. ط§ظ„ظ€ Left Panel = LAYERS ظپظ‚ط·. ظ„ط§ ظٹظˆط¬ط¯ ط£ظٹ ط­ط§ط¬ط© طھط§ظ†ظٹط©.

2. ط§ظ„ظ€ Right Panel = PROPERTIES ظپظ‚ط·. ظ„ط§ ظٹظˆط¬ط¯ canvas settings ظ‡ظ†ط§.

3. ط§ظ„ظ€ Toolbar = ط§ظ„ط·ط±ظٹظ‚ط© ط§ظ„ظˆط­ظٹط¯ط© ظ„ط¥ط¶ط§ظپط© elements ط¬ط¯ظٹط¯ط©.

4. ظƒظ„ tool ظٹطھط·ظ„ط¨ ط§ظ„ط±ط³ظ… ط¹ظ„ظ‰ ط§ظ„ظ€ canvas â€” ظ„ط§ "click to place at center".

5. double-click ط¹ظ„ظ‰ text layer = enters edit mode ظ…ط¨ط§ط´ط±ط©. 
   ظ„ط§ ط²ط±ط§ط± "Edit Text" ظپظٹ ط§ظ„ظ€ sidebar.

6. drag & drop ظ…ظ„ظپ ط¹ظ„ظ‰ ط§ظ„ظ€ canvas = ظٹط¶ظٹظپ layer ظ…ط¨ط§ط´ط±ط©.
   ظ„ط§ dialogطŒ ظ„ط§ confirmation.

7. Escape = ظٹط·ظ„ط¹ ظ…ظ† ط£ظٹ mode (text edit / crop / tool active) ط¥ظ„ظ‰ Select.

8. ظƒظ„ state mutation = saveHistorySnapshot() ظ…ط±ط© ظˆط§ط­ط¯ط© ط¨ط³ ط¹ظ„ظ‰ mouseup/blur.

9. ظ„ط§ renderAll() ط£ط«ظ†ط§ط، drag. ط¯ط§ظٹظ…ط§ظ‹ applyLayerTransform() + RAF.

10. ظ„ط§ inline styles ظپظٹ ط§ظ„ظ€ HTML. ظƒظ„ ط´ظٹط، ط¹ط¨ط± CSS variables ظˆclasses.
```

`

### README.md

`markdown

# pytest cache directory #

This directory contains data from the pytest's cache plugin,
which provides the `--lf` and `--ff` options, as well as the `cache` fixture.

**Do not** commit this to version control.

See [the docs](https://docs.pytest.org/en/stable/how-to/cache.html) for more information.
`

### README.md

`markdown

# Installing Webfonts

Follow these simple Steps.

## 1

Put `aktura/` Folder into a Folder called `fonts/`.

## 2

Put `aktura.css` into your `css/` Folder.

## 3. (Optional)

You may adapt the `url('path')` in `aktura.css` depends on your Website Filesystem.

## 4

Import `aktura.css` at the top of you main Stylesheet.

```
@import url('aktura.css');
```

## 5

You are now ready to use the following Rule in your CSS to specify the Font Style:

```
font-family: Aktura-Regular;

```

`

### README.md

`markdown

# Installing Webfonts

Follow these simple Steps.

## 1

Put `bebas-neue/` Folder into a Folder called `fonts/`.

## 2

Put `bebas-neue.css` into your `css/` Folder.

## 3. (Optional)

You may adapt the `url('path')` in `bebas-neue.css` depends on your Website Filesystem.

## 4

Import `bebas-neue.css` at the top of you main Stylesheet.

```
@import url('bebas-neue.css');
```

## 5

You are now ready to use the following Rule in your CSS to specify the Font Style:

```
font-family: BebasNeue-Regular;

```

`

### README.md

`markdown

# Installing Webfonts

Follow these simple Steps.

## 1

Put `britney/` Folder into a Folder called `fonts/`.

## 2

Put `britney.css` into your `css/` Folder.

## 3. (Optional)

You may adapt the `url('path')` in `britney.css` depends on your Website Filesystem.

## 4

Import `britney.css` at the top of you main Stylesheet.

```
@import url('britney.css');
```

## 5

You are now ready to use the following Rules in your CSS to specify each Font Style:

```
font-family: Britney-Light;
font-family: Britney-Regular;
font-family: Britney-Bold;
font-family: Britney-Ultra;
font-family: Britney-Variable;

```

## 6. (Optional)

Use `font-variation-settings` rule to controll axes of variable fonts:
wght 900.0

Available axes:
'wght' (range from 300.0 to 900.0

`

### README.md

`markdown

# Installing Webfonts

Follow these simple Steps.

## 1

Put `melodrama/` Folder into a Folder called `fonts/`.

## 2

Put `melodrama.css` into your `css/` Folder.

## 3. (Optional)

You may adapt the `url('path')` in `melodrama.css` depends on your Website Filesystem.

## 4

Import `melodrama.css` at the top of you main Stylesheet.

```
@import url('melodrama.css');
```

## 5

You are now ready to use the following Rules in your CSS to specify each Font Style:

```
font-family: Melodrama-Light;
font-family: Melodrama-Regular;
font-family: Melodrama-Medium;
font-family: Melodrama-Semibold;
font-family: Melodrama-Bold;
font-family: Melodrama-Variable;

```

## 6. (Optional)

Use `font-variation-settings` rule to controll axes of variable fonts:
wght 300.0

Available axes:
'wght' (range from 300.0 to 700.0

`

### README.md

`markdown

# Installing Webfonts

Follow these simple Steps.

## 1

Put `outfit/` Folder into a Folder called `fonts/`.

## 2

Put `outfit.css` into your `css/` Folder.

## 3. (Optional)

You may adapt the `url('path')` in `outfit.css` depends on your Website Filesystem.

## 4

Import `outfit.css` at the top of you main Stylesheet.

```
@import url('outfit.css');
```

## 5

You are now ready to use the following Rules in your CSS to specify each Font Style:

```
font-family: Outfit-Thin;
font-family: Outfit-ExtraLight;
font-family: Outfit-Light;
font-family: Outfit-Regular;
font-family: Outfit-Medium;
font-family: Outfit-SemiBold;
font-family: Outfit-Bold;
font-family: Outfit-ExtraBold;
font-family: Outfit-Black;
font-family: Outfit-Variable;

```

## 6. (Optional)

Use `font-variation-settings` rule to controll axes of variable fonts:
wght 100.0

Available axes:
'wght' (range from 100.0 to 900.0

`

### README.md

`markdown

# Installing Webfonts

Follow these simple Steps.

## 1

Put `poppins/` Folder into a Folder called `fonts/`.

## 2

Put `poppins.css` into your `css/` Folder.

## 3. (Optional)

You may adapt the `url('path')` in `poppins.css` depends on your Website Filesystem.

## 4

Import `poppins.css` at the top of you main Stylesheet.

```
@import url('poppins.css');
```

## 5

You are now ready to use the following Rules in your CSS to specify each Font Style:

```
font-family: Poppins-Thin;
font-family: Poppins-ThinItalic;
font-family: Poppins-ExtraLight;
font-family: Poppins-ExtraLightItalic;
font-family: Poppins-Light;
font-family: Poppins-LightItalic;
font-family: Poppins-Regular;
font-family: Poppins-Italic;
font-family: Poppins-Medium;
font-family: Poppins-MediumItalic;
font-family: Poppins-SemiBold;
font-family: Poppins-SemiBoldItalic;
font-family: Poppins-Bold;
font-family: Poppins-BoldItalic;
font-family: Poppins-ExtraBold;
font-family: Poppins-ExtraBoldItalic;
font-family: Poppins-Black;
font-family: Poppins-BlackItalic;
font-family: Poppins-Variable;
font-family: Poppins-VariableItalic;

```

## 6. (Optional)

Use `font-variation-settings` rule to controll axes of variable fonts:
wght 100.0

Available axes:
'wght' (range from 100.0 to 900.0

`

### CHANGELOG.md

`markdown

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.6]

### Changed

- Upgrade onnx-runtime

## [1.5.0]

### Added

- Added option to execute on gpu (webgpu) and cpu. Enable by setting `device: "gpu"`

- Added isnet model for webgpu

## [1.4.5]

### Added

- Added ThirdPartyLicenses.json

## [1.4.0]

### Added

- Moved all data into it's own package. Therefore, reducing the main package size for the general case.

- Bumped onnx runtime to 1.17 Changed

- Changed license from GPL to AGPL Changed

- Added option to apply segmentation mask to any image. Used for applying the same mask to srcsets.

- Added option to apply segmentation mask to any image. Used for applying the same mask to srcsets.

### Changed

- Fallback to Canvas if OffscreenCanvas is not available

- Typescript bindings are generated with tsc

## [1.3.0]

### Added

- Resources are now chunked to 4MB for better caching performance and download restart.

- Seperate functions for `removeBackground`, `removeForeground`, and `segmentForeground`. Later will extract the mask only.

- Config option to export 'x-alpha8' format to get receive single channel alpha mask.

### Removed

- Configuration options to specify if background, foreground or mask is exported.

### Changed

- Changed the return value type of the progress callback from undefined to void

- Output is now in the original image size. Mask is upscaled and applied to the original image.

## [1.2.1]

### Added

- `CHANGELOG.md` for an better overview of the changes.

- support for raw `rgba8` export formats.

## [1.2.0]

### Added

- Support `foreground`, `background` and `mask` export type.
- Added support for `webp` and `jpeg` export formats.
`

### LICENSE.md

`markdown

# GNU Affero General Public License

*Version 3, 19 November 2007*
*Copyright آ© 2007 Free Software Foundation, Inc. &lt;<http://fsf.org/>&gt;*

Everyone is permitted to copy and distribute verbatim copies
of this license document, but changing it is not allowed.

## Preamble

The GNU Affero General Public License is a free, copyleft license for
software and other kinds of works, specifically designed to ensure
cooperation with the community in the case of network server software.

The licenses for most software and other practical works are designed
to take away your freedom to share and change the works. By contrast,
our General Public Licenses are intended to guarantee your freedom to
share and change all versions of a program--to make sure it remains free
software for all its users.

When we speak of free software, we are referring to freedom, not
price. Our General Public Licenses are designed to make sure that you
have the freedom to distribute copies of free software (and charge for
them if you wish), that you receive source code or can get it if you
want it, that you can change the software or use pieces of it in new
free programs, and that you know you can do these things.

Developers that use our General Public Licenses protect your rights
with two steps: **(1)** assert copyright on the software, and **(2)** offer
you this License which gives you legal permission to copy, distribute
and/or modify the software.

A secondary benefit of defending all users' freedom is that
improvements made in alternate versions of the program, if they
receive widespread use, become available for other developers to
incorporate. Many developers of free software are heartened and
encouraged by the resulting cooperation. However, in the case of
software used on network servers, this result may fail to come about.
The GNU General Public License permits making a modified version and
letting the public access it on a server without ever releasing its
source code to the public.

The GNU Affero General Public License is designed specifically to
ensure that, in such cases, the modified source code becomes available
to the community. It requires the operator of a network server to
provide the source code of the modified version running there to the
users of that server. Therefore, public use of a modified version, on
a publicly accessible server, gives the public access to the source
code of the modified version.

An older license, called the Affero General Public License and
published by Affero, was designed to accomplish similar goals. This is
a different license, not a version of the Affero GPL, but Affero has
released a new version of the Affero GPL which permits relicensing under
this license.

The precise terms and conditions for copying, distribution and
modification follow.

## TERMS AND CONDITIONS

### 0. Definitions

â€œThis Licenseâ€‌ refers to version 3 of the GNU Affero General Public License.

â€œCopyrightâ€‌ also means copyright-like laws that apply to other kinds of
works, such as semiconductor masks.

â€œThe Programâ€‌ refers to any copyrightable work licensed under this
License. Each licensee is addressed as â€œyouâ€‌. â€œLicenseesâ€‌ and
â€œrecipientsâ€‌ may be individuals or organizations.

To â€œmodifyâ€‌ a work means to copy from or adapt all or part of the work
in a fashion requiring copyright permission, other than the making of an
exact copy. The resulting work is called a â€œmodified versionâ€‌ of the
earlier work or a work â€œbased onâ€‌ the earlier work.

A â€œcovered workâ€‌ means either the unmodified Program or a work based
on the Program.

To â€œpropagateâ€‌ a work means to do anything with it that, without
permission, would make you directly or secondarily liable for
infringement under applicable copyright law, except executing it on a
computer or modifying a private copy. Propagation includes copying,
distribution (with or without modification), making available to the
public, and in some countries other activities as well.

To â€œconveyâ€‌ a work means any kind of propagation that enables other
parties to make or receive copies. Mere interaction with a user through
a computer network, with no transfer of a copy, is not conveying.

An interactive user interface displays â€œAppropriate Legal Noticesâ€‌
to the extent that it includes a convenient and prominently visible
feature that **(1)** displays an appropriate copyright notice, and **(2)**
tells the user that there is no warranty for the work (except to the
extent that warranties are provided), that licensees may convey the
work under this License, and how to view a copy of this License. If
the interface presents a list of user commands or options, such as a
menu, a prominent item in the list meets this criterion.

### 1. Source Code

The â€œsource codeâ€‌ for a work means the preferred form of the work
for making modifications to it. â€œObject codeâ€‌ means any non-source
form of a work.

A â€œStandard Interfaceâ€‌ means an interface that either is an official
standard defined by a recognized standards body, or, in the case of
interfaces specified for a particular programming language, one that
is widely used among developers working in that language.

The â€œSystem Librariesâ€‌ of an executable work include anything, other
than the work as a whole, that **(a)** is included in the normal form of
packaging a Major Component, but which is not part of that Major
Component, and **(b)** serves only to enable use of the work with that
Major Component, or to implement a Standard Interface for which an
implementation is available to the public in source code form. A
â€œMajor Componentâ€‌, in this context, means a major essential component
(kernel, window system, and so on) of the specific operating system
(if any) on which the executable work runs, or a compiler used to
produce the work, or an object code interpreter used to run it.

The â€œCorresponding Sourceâ€‌ for a work in object code form means all
the source code needed to generate, install, and (for an executable
work) run the object code and to modify the work, including scripts to
control those activities. However, it does not include the work's
System Libraries, or general-purpose tools or generally available free
programs which are used unmodified in performing those activities but
which are not part of the work. For example, Corresponding Source
includes interface definition files associated with source files for
the work, and the source code for shared libraries and dynamically
linked subprograms that the work is specifically designed to require,
such as by intimate data communication or control flow between those
subprograms and other parts of the work.

The Corresponding Source need not include anything that users
can regenerate automatically from other parts of the Corresponding
Source.

The Corresponding Source for a work in source code form is that
same work.

### 2. Basic Permissions

All rights granted under this License are granted for the term of
copyright on the Program, and are irrevocable provided the stated
conditions are met. This License explicitly affirms your unlimited
permission to run the unmodified Program. The output from running a
covered work is covered by this License only if the output, given its
content, constitutes a covered work. This License acknowledges your
rights of fair use or other equivalent, as provided by copyright law.

You may make, run and propagate covered works that you do not
convey, without conditions so long as your license otherwise remains
in force. You may convey covered works to others for the sole purpose
of having them make modifications exclusively for you, or provide you
with facilities for running those works, provided that you comply with
the terms of this License in conveying all material for which you do
not control copyright. Those thus making or running the covered works
for you must do so exclusively on your behalf, under your direction
and control, on terms that prohibit them from making any copies of
your copyrighted material outside their relationship with you.

Conveying under any other circumstances is permitted solely under
the conditions stated below. Sublicensing is not allowed; section 10
makes it unnecessary.

### 3. Protecting Users' Legal Rights From Anti-Circumvention Law

No covered work shall be deemed part of an effective technological
measure under any applicable law fulfilling obligations under article
11 of the WIPO copyright treaty adopted on 20 December 1996, or
similar laws prohibiting or restricting circumvention of such
measures.

When you convey a covered work, you waive any legal power to forbid
circumvention of technological measures to the extent such circumvention
is effected by exercising rights under this License with respect to
the covered work, and you disclaim any intention to limit operation or
modification of the work as a means of enforcing, against the work's
users, your or third parties' legal rights to forbid circumvention of
technological measures.

### 4. Conveying Verbatim Copies

You may convey verbatim copies of the Program's source code as you
receive it, in any medium, provided that you conspicuously and
appropriately publish on each copy an appropriate copyright notice;
keep intact all notices stating that this License and any
non-permissive terms added in accord with section 7 apply to the code;
keep intact all notices of the absence of any warranty; and give all
recipients a copy of this License along with the Program.

You may charge any price or no price for each copy that you convey,
and you may offer support or warranty protection for a fee.

### 5. Conveying Modified Source Versions

You may convey a work based on the Program, or the modifications to
produce it from the Program, in the form of source code under the
terms of section 4, provided that you also meet all of these conditions:

- **a)** The work must carry prominent notices stating that you modified
  it, and giving a relevant date.
- **b)** The work must carry prominent notices stating that it is
  released under this License and any conditions added under section 7.
  This requirement modifies the requirement in section 4 to
  â€œkeep intact all noticesâ€‌.
- **c)** You must license the entire work, as a whole, under this
  License to anyone who comes into possession of a copy. This
  License will therefore apply, along with any applicable section 7
  additional terms, to the whole of the work, and all its parts,
  regardless of how they are packaged. This License gives no
  permission to license the work in any other way, but it does not
  invalidate such permission if you have separately received it.
- **d)** If the work has interactive user interfaces, each must display
  Appropriate Legal Notices; however, if the Program has interactive
  interfaces that do not display Appropriate Legal Notices, your
  work need not make them do so.

A compilation of a covered work with other separate and independent
works, which are not by their nature extensions of the covered work,
and which are not combined with it such as to form a larger program,
in or on a volume of a storage or distribution medium, is called an
â€œaggregateâ€‌ if the compilation and its resulting copyright are not
used to limit the access or legal rights of the compilation's users
beyond what the individual works permit. Inclusion of a covered work
in an aggregate does not cause this License to apply to the other
parts of the aggregate.

### 6. Conveying Non-Source Forms

You may convey a covered work in object code form under the terms
of sections 4 and 5, provided that you also convey the
machine-readable Corresponding Source under the terms of this License,
in one of these ways:

- **a)** Convey the object code in, or embodied in, a physical product
  (including a physical distribution medium), accompanied by the
  Corresponding Source fixed on a durable physical medium
  customarily used for software interchange.
- **b)** Convey the object code in, or embodied in, a physical product
  (including a physical distribution medium), accompanied by a
  written offer, valid for at least three years and valid for as
  long as you offer spare parts or customer support for that product
  model, to give anyone who possesses the object code either **(1)** a
  copy of the Corresponding Source for all the software in the
  product that is covered by this License, on a durable physical
  medium customarily used for software interchange, for a price no
  more than your reasonable cost of physically performing this
  conveying of source, or **(2)** access to copy the
  Corresponding Source from a network server at no charge.
- **c)** Convey individual copies of the object code with a copy of the
  written offer to provide the Corresponding Source. This
  alternative is allowed only occasionally and noncommercially, and
  only if you received the object code with such an offer, in accord
  with subsection 6b.
- **d)** Convey the object code by offering access from a designated
  place (gratis or for a charge), and offer equivalent access to the
  Corresponding Source in the same way through the same place at no
  further charge. You need not require recipients to copy the
  Corresponding Source along with the object code. If the place to
  copy the object code is a network server, the Corresponding Source
  may be on a different server (operated by you or a third party)
  that supports equivalent copying facilities, provided you maintain
  clear directions next to the object code saying where to find the
  Corresponding Source. Regardless of what server hosts the
  Corresponding Source, you remain obligated to ensure that it is
  available for as long as needed to satisfy these requirements.
- **e)** Convey the object code using peer-to-peer transmission, provided
  you inform other peers where the object code and Corresponding
  Source of the work are being offered to the general public at no
  charge under subsection 6d.

A separable portion of the object code, whose source code is excluded
from the Corresponding Source as a System Library, need not be
included in conveying the object code work.

A â€œUser Productâ€‌ is either **(1)** a â€œconsumer productâ€‌, which means any
tangible personal property which is normally used for personal, family,
or household purposes, or **(2)** anything designed or sold for incorporation
into a dwelling. In determining whether a product is a consumer product,
doubtful cases shall be resolved in favor of coverage. For a particular
product received by a particular user, â€œnormally usedâ€‌ refers to a
typical or common use of that class of product, regardless of the status
of the particular user or of the way in which the particular user
actually uses, or expects or is expected to use, the product. A product
is a consumer product regardless of whether the product has substantial
commercial, industrial or non-consumer uses, unless such uses represent
the only significant mode of use of the product.

â€œInstallation Informationâ€‌ for a User Product means any methods,
procedures, authorization keys, or other information required to install
and execute modified versions of a covered work in that User Product from
a modified version of its Corresponding Source. The information must
suffice to ensure that the continued functioning of the modified object
code is in no case prevented or interfered with solely because
modification has been made.

If you convey an object code work under this section in, or with, or
specifically for use in, a User Product, and the conveying occurs as
part of a transaction in which the right of possession and use of the
User Product is transferred to the recipient in perpetuity or for a
fixed term (regardless of how the transaction is characterized), the
Corresponding Source conveyed under this section must be accompanied
by the Installation Information. But this requirement does not apply
if neither you nor any third party retains the ability to install
modified object code on the User Product (for example, the work has
been installed in ROM).

The requirement to provide Installation Information does not include a
requirement to continue to provide support service, warranty, or updates
for a work that has been modified or installed by the recipient, or for
the User Product in which it has been modified or installed. Access to a
network may be denied when the modification itself materially and
adversely affects the operation of the network or violates the rules and
protocols for communication across the network.

Corresponding Source conveyed, and Installation Information provided,
in accord with this section must be in a format that is publicly
documented (and with an implementation available to the public in
source code form), and must require no special password or key for
unpacking, reading or copying.

### 7. Additional Terms

â€œAdditional permissionsâ€‌ are terms that supplement the terms of this
License by making exceptions from one or more of its conditions.
Additional permissions that are applicable to the entire Program shall
be treated as though they were included in this License, to the extent
that they are valid under applicable law. If additional permissions
apply only to part of the Program, that part may be used separately
under those permissions, but the entire Program remains governed by
this License without regard to the additional permissions.

When you convey a copy of a covered work, you may at your option
remove any additional permissions from that copy, or from any part of
it. (Additional permissions may be written to require their own
removal in certain cases when you modify the work.) You may place
additional permissions on material, added by you to a covered work,
for which you have or can give appropriate copyright permission.

Notwithstanding any other provision of this License, for material you
add to a covered work, you may (if authorized by the copyright holders of
that material) supplement the terms of this License with terms:

- **a)** Disclaiming warranty or limiting liability differently from the
  terms of sections 15 and 16 of this License; or
- **b)** Requiring preservation of specified reasonable legal notices or
  author attributions in that material or in the Appropriate Legal
  Notices displayed by works containing it; or
- **c)** Prohibiting misrepresentation of the origin of that material, or
  requiring that modified versions of such material be marked in
  reasonable ways as different from the original version; or
- **d)** Limiting the use for publicity purposes of names of licensors or
  authors of the material; or
- **e)** Declining to grant rights under trademark law for use of some
  trade names, trademarks, or service marks; or
- **f)** Requiring indemnification of licensors and authors of that
  material by anyone who conveys the material (or modified versions of
  it) with contractual assumptions of liability to the recipient, for
  any liability that these contractual assumptions directly impose on
  those licensors and authors.

All other non-permissive additional terms are considered â€œfurther
restrictionsâ€‌ within the meaning of section 10. If the Program as you
received it, or any part of it, contains a notice stating that it is
governed by this License along with a term that is a further
restriction, you may remove that term. If a license document contains
a further restriction but permits relicensing or conveying under this
License, you may add to a covered work material governed by the terms
of that license document, provided that the further restriction does
not survive such relicensing or conveying.

If you add terms to a covered work in accord with this section, you
must place, in the relevant source files, a statement of the
additional terms that apply to those files, or a notice indicating
where to find the applicable terms.

Additional terms, permissive or non-permissive, may be stated in the
form of a separately written license, or stated as exceptions;
the above requirements apply either way.

### 8. Termination

You may not propagate or modify a covered work except as expressly
provided under this License. Any attempt otherwise to propagate or
modify it is void, and will automatically terminate your rights under
this License (including any patent licenses granted under the third
paragraph of section 11).

However, if you cease all violation of this License, then your
license from a particular copyright holder is reinstated **(a)**
provisionally, unless and until the copyright holder explicitly and
finally terminates your license, and **(b)** permanently, if the copyright
holder fails to notify you of the violation by some reasonable means
prior to 60 days after the cessation.

Moreover, your license from a particular copyright holder is
reinstated permanently if the copyright holder notifies you of the
violation by some reasonable means, this is the first time you have
received notice of violation of this License (for any work) from that
copyright holder, and you cure the violation prior to 30 days after
your receipt of the notice.

Termination of your rights under this section does not terminate the
licenses of parties who have received copies or rights from you under
this License. If your rights have been terminated and not permanently
reinstated, you do not qualify to receive new licenses for the same
material under section 10.

### 9. Acceptance Not Required for Having Copies

You are not required to accept this License in order to receive or
run a copy of the Program. Ancillary propagation of a covered work
occurring solely as a consequence of using peer-to-peer transmission
to receive a copy likewise does not require acceptance. However,
nothing other than this License grants you permission to propagate or
modify any covered work. These actions infringe copyright if you do
not accept this License. Therefore, by modifying or propagating a
covered work, you indicate your acceptance of this License to do so.

### 10. Automatic Licensing of Downstream Recipients

Each time you convey a covered work, the recipient automatically
receives a license from the original licensors, to run, modify and
propagate that work, subject to this License. You are not responsible
for enforcing compliance by third parties with this License.

An â€œentity transactionâ€‌ is a transaction transferring control of an
organization, or substantially all assets of one, or subdividing an
organization, or merging organizations. If propagation of a covered
work results from an entity transaction, each party to that
transaction who receives a copy of the work also receives whatever
licenses to the work the party's predecessor in interest had or could
give under the previous paragraph, plus a right to possession of the
Corresponding Source of the work from the predecessor in interest, if
the predecessor has it or can get it with reasonable efforts.

You may not impose any further restrictions on the exercise of the
rights granted or affirmed under this License. For example, you may
not impose a license fee, royalty, or other charge for exercise of
rights granted under this License, and you may not initiate litigation
(including a cross-claim or counterclaim in a lawsuit) alleging that
any patent claim is infringed by making, using, selling, offering for
sale, or importing the Program or any portion of it.

### 11. Patents

A â€œcontributorâ€‌ is a copyright holder who authorizes use under this
License of the Program or a work on which the Program is based. The
work thus licensed is called the contributor's â€œcontributor versionâ€‌.

A contributor's â€œessential patent claimsâ€‌ are all patent claims
owned or controlled by the contributor, whether already acquired or
hereafter acquired, that would be infringed by some manner, permitted
by this License, of making, using, or selling its contributor version,
but do not include claims that would be infringed only as a
consequence of further modification of the contributor version. For
purposes of this definition, â€œcontrolâ€‌ includes the right to grant
patent sublicenses in a manner consistent with the requirements of
this License.

Each contributor grants you a non-exclusive, worldwide, royalty-free
patent license under the contributor's essential patent claims, to
make, use, sell, offer for sale, import and otherwise run, modify and
propagate the contents of its contributor version.

In the following three paragraphs, a â€œpatent licenseâ€‌ is any express
agreement or commitment, however denominated, not to enforce a patent
(such as an express permission to practice a patent or covenant not to
sue for patent infringement). To â€œgrantâ€‌ such a patent license to a
party means to make such an agreement or commitment not to enforce a
patent against the party.

If you convey a covered work, knowingly relying on a patent license,
and the Corresponding Source of the work is not available for anyone
to copy, free of charge and under the terms of this License, through a
publicly available network server or other readily accessible means,
then you must either **(1)** cause the Corresponding Source to be so
available, or **(2)** arrange to deprive yourself of the benefit of the
patent license for this particular work, or **(3)** arrange, in a manner
consistent with the requirements of this License, to extend the patent
license to downstream recipients. â€œKnowingly relyingâ€‌ means you have
actual knowledge that, but for the patent license, your conveying the
covered work in a country, or your recipient's use of the covered work
in a country, would infringe one or more identifiable patents in that
country that you have reason to believe are valid.

If, pursuant to or in connection with a single transaction or
arrangement, you convey, or propagate by procuring conveyance of, a
covered work, and grant a patent license to some of the parties
receiving the covered work authorizing them to use, propagate, modify
or convey a specific copy of the covered work, then the patent license
you grant is automatically extended to all recipients of the covered
work and works based on it.

A patent license is â€œdiscriminatoryâ€‌ if it does not include within
the scope of its coverage, prohibits the exercise of, or is
conditioned on the non-exercise of one or more of the rights that are
specifically granted under this License. You may not convey a covered
work if you are a party to an arrangement with a third party that is
in the business of distributing software, under which you make payment
to the third party based on the extent of your activity of conveying
the work, and under which the third party grants, to any of the
parties who would receive the covered work from you, a discriminatory
patent license **(a)** in connection with copies of the covered work
conveyed by you (or copies made from those copies), or **(b)** primarily
for and in connection with specific products or compilations that
contain the covered work, unless you entered into that arrangement,
or that patent license was granted, prior to 28 March 2007.

Nothing in this License shall be construed as excluding or limiting
any implied license or other defenses to infringement that may
otherwise be available to you under applicable patent law.

### 12. No Surrender of Others' Freedom

If conditions are imposed on you (whether by court order, agreement or
otherwise) that contradict the conditions of this License, they do not
excuse you from the conditions of this License. If you cannot convey a
covered work so as to satisfy simultaneously your obligations under this
License and any other pertinent obligations, then as a consequence you may
not convey it at all. For example, if you agree to terms that obligate you
to collect a royalty for further conveying from those to whom you convey
the Program, the only way you could satisfy both those terms and this
License would be to refrain entirely from conveying the Program.

### 13. Remote Network Interaction; Use with the GNU General Public License

Notwithstanding any other provision of this License, if you modify the
Program, your modified version must prominently offer all users
interacting with it remotely through a computer network (if your version
supports such interaction) an opportunity to receive the Corresponding
Source of your version by providing access to the Corresponding Source
from a network server at no charge, through some standard or customary
means of facilitating copying of software. This Corresponding Source
shall include the Corresponding Source for any work covered by version 3
of the GNU General Public License that is incorporated pursuant to the
following paragraph.

Notwithstanding any other provision of this License, you have
permission to link or combine any covered work with a work licensed
under version 3 of the GNU General Public License into a single
combined work, and to convey the resulting work. The terms of this
License will continue to apply to the part which is the covered work,
but the work with which it is combined will remain governed by version
3 of the GNU General Public License.

### 14. Revised Versions of this License

The Free Software Foundation may publish revised and/or new versions of
the GNU Affero General Public License from time to time. Such new versions
will be similar in spirit to the present version, but may differ in detail to
address new problems or concerns.

Each version is given a distinguishing version number. If the
Program specifies that a certain numbered version of the GNU Affero General
Public License â€œor any later versionâ€‌ applies to it, you have the
option of following the terms and conditions either of that numbered
version or of any later version published by the Free Software
Foundation. If the Program does not specify a version number of the
GNU Affero General Public License, you may choose any version ever published
by the Free Software Foundation.

If the Program specifies that a proxy can decide which future
versions of the GNU Affero General Public License can be used, that proxy's
public statement of acceptance of a version permanently authorizes you
to choose that version for the Program.

Later license versions may give you additional or different
permissions. However, no additional obligations are imposed on any
author or copyright holder as a result of your choosing to follow a
later version.

### 15. Disclaimer of Warranty

THERE IS NO WARRANTY FOR THE PROGRAM, TO THE EXTENT PERMITTED BY
APPLICABLE LAW. EXCEPT WHEN OTHERWISE STATED IN WRITING THE COPYRIGHT
HOLDERS AND/OR OTHER PARTIES PROVIDE THE PROGRAM â€œAS ISâ€‌ WITHOUT WARRANTY
OF ANY KIND, EITHER EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO,
THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE. THE ENTIRE RISK AS TO THE QUALITY AND PERFORMANCE OF THE PROGRAM
IS WITH YOU. SHOULD THE PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF
ALL NECESSARY SERVICING, REPAIR OR CORRECTION.

### 16. Limitation of Liability

IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING
WILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MODIFIES AND/OR CONVEYS
THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY
GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE
USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF
DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY YOU OR THIRD
PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER PROGRAMS),
EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF
SUCH DAMAGES.

### 17. Interpretation of Sections 15 and 16

If the disclaimer of warranty and limitation of liability provided
above cannot be given local legal effect according to their terms,
reviewing courts shall apply local law that most closely approximates
an absolute waiver of all civil liability in connection with the
Program, unless a warranty or assumption of liability accompanies a
copy of the Program in return for a fee.

*END OF TERMS AND CONDITIONS*

## How to Apply These Terms to Your New Programs

If you develop a new program, and you want it to be of the greatest
possible use to the public, the best way to achieve this is to make it
free software which everyone can redistribute and change under these terms.

To do so, attach the following notices to the program. It is safest
to attach them to the start of each source file to most effectively
state the exclusion of warranty; and each file should have at least
the â€œcopyrightâ€‌ line and a pointer to where the full notice is found.

    <one line to give the program's name and a brief idea of what it does.>
    Copyright (C) <year>  <name of author>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.

Also add information on how to contact you by electronic and paper mail.

If your software can interact with users remotely through a computer
network, you should also make sure that it provides a way for users to
get its source. For example, if your program is a web application, its
interface could display a â€œSourceâ€‌ link that leads users to an archive
of the code. There are many ways you could offer source, and different
solutions will be better for different programs; see section 13 for the
specific requirements.

You should also get your employer (if you work as a programmer) or school,
if any, to sign a â€œcopyright disclaimerâ€‌ for the program, if necessary.
For more information on this, and how to apply and follow the GNU AGPL, see
&lt;<http://www.gnu.org/licenses/>&gt;.
`

### README.md

`markdown

# Background Removal in the Browser

We are always looking for great people at IMG.LY. If you are working with our background removal library you might be a perfect fit! **Apply now at [IMG.LY Careers](https://img.ly/company/careers/?utm_source=github&utm_medium=readme&utm_campaign=background-removal-js)**

&lt;p align="center"&gt; &lt;img src="<https://img.ly/showcases/cesdk/web/s/case-thumbnail/background-removal/background-removal-0.png?utm_source=github&utm_medium=project&utm_campaign=background-removal-js>" alt="background removal js showcase" /&gt; &lt;/p&gt;

Remove backgrounds from images directly in the browser environment with ease and no additional costs or privacy concerns. Explore an [interactive demo](https://img.ly/showcases/cesdk/web/background-removal/web?utm_source=github&utm_medium=project&utm_campaign=background-removal-js).

## News

For more detail information please refer to the [CHANGELOG](./CHANGELOG.md).

## Overview

`@imgly/background-removal` is a powerful npm package that allows developers to seamlessly remove the background from images directly in the browser. With its unique features and capabilities, this package offers an innovative and cost-effective solution for background removal tasks without compromising data privacy.

The key features of `@imgly/background-removal` are:

- **In-Browser Background Removal**: Our one-of-a-kind solution performs the entire background removal process directly in the user's browser, eliminating the need for additional server costs. By leveraging the computing power of the local device, users can enjoy a fast and efficient background removal process.

- **Data Protection**: As `@imgly/background-removal` runs entirely in the browser, users can have peace of mind knowing that their images and sensitive information remain secure within their own devices. With no data transfers to external servers, data privacy concerns are effectively mitigated.

- **Seamless Integration with IMG.LY's CE.SDK**: `@imgly/background-removal` provides seamless integration with [IMG.LY's CE.SDK](https://img.ly/products/creative-sdk?utm_source=github&utm_medium=project&utm_campaign=background-removal-js), allowing developers to easily incorporate powerful in-browser image matting and background removal capabilities into their projects.

The Neural Network ([ONNX model](https://onnx.ai/)) and WASM files used by `@imgly/background-removal` are hosted by [IMG.LY](https://img.ly/) by default. See the section Custom Asset Serving if you want to host them on your own servers.

## Installation

You can install `@imgly/background-removal` via npm or yarn. You also need to install the onnxruntime-web peer dependency. Use the following commands to install the packages:

### NPM

```shell
npm install @imgly/background-removal onnxruntime-web@1.21.0-dev.20250206-d981b153d3
```

## Usage

```typescript
import imglyRemoveBackground from "@imgly/background-removal"

let image_src: ImageData | ArrayBuffer | Uint8Array | Blob | URL | string = ...;

imglyRemoveBackground(image_src).then((blob: Blob) => {
  // The result is a blob encoded as PNG. It can be converted to an URL to be used as HTMLImage.src
  const url = URL.createObjectURL(blob);
})
```

Note: On the first run the wasm and onnx model files are fetched. This might, depending on the bandwidth, take time. Therefore, the first run takes proportionally longer than each consecutive run. Also, all files are cached by the browser and an additional model cache.

## Advanced Configuration

The library does not need any configuration to get started. However, there are optional parameters that influence the behaviour and give more control over the library.

```typescript
type Config = {
  publicPath: string; // The public path used for model and wasm files. Default: 'https://staticimgly.com/${PACKAGE_NAME}-data/${PACKAGE_VERSION}/dist/'
  debug: bool; // enable or disable useful console.log outputs
  device: 'cpu' | 'gpu'; // choose the execution device. gpu will use webgpu if available
  model: 'isnet' | 'isnet_fp16' | 'isnet_quint8'; // The model to use. (Default "isnet_fp16")
  output: {
    format: 'image/png' | 'image/jpeg' | 'image/webp'; // The output format. (Default "image/png")
    quality: number; // The quality. (Default: 0.8)
    type: 'foreground' | 'background' | 'mask'; // The output type. (Default "foreground")
  };
};
```

### NextJS

Note that currently only NextJS 15 is supported.

### Download Size vs Quality

The onnx model is shipped in various sizes and needs.

- small (\~40 MB) is the smallest model and is in most cases working fine but sometimes shows some artifacts. It's a quantized model.
- medium (\~80MB) is the default model.

### Preloading Assets

Per default, assets are downloaded on demand. You might enforce downloading all assets at once at any time by preloading them:

```typescript
import removeBackground, { preload, Config } from '@imgly/background-removal';

const config: Configuration = ...;
preload(config).then(() => {
  console.log("Asset preloading succeeded")
})
```

### Download Progress Monitoring

On the first run, the necessary data will be fetched and stored in the browser cache. Since the download might take some time, you have the option to tap into the download progress.

```typescript
let config: Config = {
  progress: (key, current, total) => {
    console.log(`Downloading ${key}: ${current} of ${total}`);
  }
};
```

### Performance

The performance is largely dependent on the feature set available. Most prominently, ensure that `SharedArrayBuffer` is available [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer). Due to the security requirements of `SharedArrayBuffer` two headers need to be set to cross-origin isolate your site:

```typescript
'Cross-Origin-Opener-Policy': 'same-origin',
'Cross-Origin-Embedder-Policy': 'require-corp'
```

### Custom Asset Serving

The wasm and onnx neural networks are hosted by IMG.LY by default. For production use, we advise you to host them yourself:

- Download the following package with the package version that matches your `@imgly/background-removal` version from the IMG.LY CDN and decompress it. Note that you need to replace `YOUR_PACKAGE_VERSION` with the actual version of the package you are using. The URL is `https://staticimgly.com/@imgly/background-removal-data/YOUR_PACKAGE_VERSION/package.tgz`.
- Move the content of the `package/dist` folder to be served by your web server. This often is the `/public` folder.

```typescript
import imglyRemoveBackground, {Config} from "@imgly/background-removal"

const public_path = "https://example.com/assets/" ; // the path assets are served from

let config: Config =  {
  publicPath: public_path, // path to the wasm files
};

let image_src: ImageData | ArrayBuffer | Uint8Array | Blob | URL | string = ...;

imglyRemoveBackground(image_src, config).then((blob: Blob) => {
  // result is a blob encoded as PNG.
  // It can be converted to an URL to be used as HTMLImage.src
  const url = URL.createObjectURL(blob);
})
```

### Debug Outputs

Enable debug outputs and logging to the console

```typescript
let config: Config = {
  debug: true
};
```

### Cross-Origin Resource Sharing (CORS)

If you are running into CORS issues you might want to pass additional parameters to the fetch function via

```typescript
let config: Config = {
  fetchArgs: {
    mode: 'no-cors'
  }
};
```

### Fetch Args

`fetchArgs` are passed as second parameters to the fetch function as described in [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).

## Who is it for?

`@imgly/background-removal` is ideal for developers and projects that require efficient and cost-effective background removal directly in the browser. It caters to a wide range of use cases, including but not limited to:

- *E-commerce applications* that need to remove backgrounds from product images in real time.

- *Image editing applications* that require background removal capabilities for enhancing user experience.

- *Web-based graphic design tools* that aim to simplify the creative process with in-browser background removal.

Whether you are a professional developer or a hobbyist, `@imgly/background-removal` empowers you to deliver impressive applications and services with ease.

## License

The software is free for use under the AGPL License. Please contact [support@img.ly](mailto:support@img.ly?subject=Background-Removal%20License) for questions about other licensing options.

## Authors & Contributors

This library is made by IMG.LY shipping the world's premier SDKs for building creative applications. Start your trial of the [CreativeEditor SDK](https://img.ly/products/creative-sdk?utm_source=github&utm_medium=project&utm_campaign=background-removal-js), [PhotoEditor SDK](https://img.ly/products/photo-sdk?utm_source=github&utm_medium=project&utm_campaign=background-removal-js) & [VideoEditor SDK](https://img.ly/products/video-sdk?utm_source=github&utm_medium=project&utm_campaign=background-removal-js).
`

### README.md

`markdown
@protobufjs/aspromise
=====================

[![npm](https://img.shields.io/npm/v/@protobufjs/aspromise.svg)](https://www.npmjs.com/package/@protobufjs/aspromise)

Returns a promise from a node-style callback function.

API
---

- **asPromise(fn: `function`, ctx: `Object`, ...params: `*`): `Promise<*>`**<br />
  Returns a promise from a node-style callback function.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
@protobufjs/base64
==================

[![npm](https://img.shields.io/npm/v/@protobufjs/base64.svg)](https://www.npmjs.com/package/@protobufjs/base64)

A minimal base64 implementation for number arrays.

API
---

- **base64.length(string: `string`): `number`**<br />
  Calculates the byte length of a base64 encoded string.

- **base64.encode(buffer: `Uint8Array`, start: `number`, end: `number`): `string`**<br />
  Encodes a buffer to a base64 encoded string.

- **base64.decode(string: `string`, buffer: `Uint8Array`, offset: `number`): `number`**<br />
  Decodes a base64 encoded string to a buffer.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
@protobufjs/codegen
===================

[![npm](https://img.shields.io/npm/v/@protobufjs/codegen.svg)](https://www.npmjs.com/package/@protobufjs/codegen)

A minimalistic code generation utility.

API
---

- **codegen([functionParams: `string[]`], [functionName: string]): `Codegen`**<br />
  Begins generating a function.

- **codegen.verbose = `false`**<br />
  When set to true, codegen will log generated code to console. Useful for debugging.

Invoking **codegen** returns an appender function that appends code to the function's body and returns itself:

- **Codegen(formatString: `string`, [...formatParams: `any`]): Codegen**<br />
  Appends code to the function's body. The format string can contain placeholders specifying the types of inserted format parameters:

  - `%d`: Number (integer or floating point value)
  - `%f`: Floating point value
  - `%i`: Integer value
  - `%j`: JSON.stringify'ed value
  - `%s`: String value
  - `%%`: Percent sign<br />

- **Codegen([scope: `Object.<string,*>`]): `Function`**<br />
  Finishes the function and returns it.

- **Codegen.toString([functionNameOverride: `string`]): `string`**<br />
  Returns the function as a string.

Example
-------

```js
var codegen = require("@protobufjs/codegen");

var add = codegen(["a", "b"], "add") // A function with parameters "a" and "b" named "add"
  ("// awesome comment")             // adds the line to the function's body
  ("return a + b - c + %d", 1)       // replaces %d with 1 and adds the line to the body
  ({ c: 1 });                        // adds "c" with a value of 1 to the function's scope

console.log(add.toString()); // function add(a, b) { return a + b - c + 1 }
console.log(add(1, 2));      // calculates 1 + 2 - 1 + 1 = 3
```

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### CHANGELOG.md

`markdown

# Changelog

## [1.1.1](https://github.com/protobufjs/protobuf.js/compare/eventemitter-v1.1.0...eventemitter-v1.1.1) (2026-05-22)

### Bug Fixes

- Backport misc utility hardening ([#2280](https://github.com/protobufjs/protobuf.js/issues/2280)) ([8a45c13](https://github.com/protobufjs/protobuf.js/commit/8a45c13d22ec2d05ab1b7935fcb5331ea59a9cd0))
`

### README.md

`markdown
@protobufjs/eventemitter
========================

[![npm](https://img.shields.io/npm/v/@protobufjs/eventemitter.svg)](https://www.npmjs.com/package/@protobufjs/eventemitter)

A minimal event emitter.

API
---

- **new EventEmitter()**<br />
  Constructs a new event emitter instance.

- **EventEmitter#on(evt: `string`, fn: `function`, [ctx: `Object`]): `EventEmitter`**<br />
  Registers an event listener.

- **EventEmitter#off([evt: `string`], [fn: `function`]): `EventEmitter`**<br />
  Removes an event listener or any matching listeners if arguments are omitted.

- **EventEmitter#emit(evt: `string`, ...args: `*`): `EventEmitter`**<br />
  Emits an event by calling its listeners with the specified arguments.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### CHANGELOG.md

`markdown

# Changelog

## [1.1.1](https://github.com/protobufjs/protobuf.js/compare/fetch-v1.1.0...fetch-v1.1.1) (2026-05-17)

### Bug Fixes

- Backport bundler-safe optional module lookups ([#2254](https://github.com/protobufjs/protobuf.js/issues/2254)) ([0853a62](https://github.com/protobufjs/protobuf.js/commit/0853a625680f9247596b84ef48082b8f4e554797))
`

### README.md

`markdown
@protobufjs/fetch
=================

[![npm](https://img.shields.io/npm/v/@protobufjs/fetch.svg)](https://www.npmjs.com/package/@protobufjs/fetch)

Fetches the contents of a file accross node and browsers.

API
---

- **fetch(path: `string`, [options: { binary: boolean } ], [callback: `function(error: ?Error, [contents: string])`]): `Promise<string|Uint8Array>|undefined`**
  Fetches the contents of a file.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
@protobufjs/float
=================

[![npm](https://img.shields.io/npm/v/@protobufjs/float.svg)](https://www.npmjs.com/package/@protobufjs/float)

Reads / writes floats / doubles from / to buffers in both modern and ancient browsers. Fast.

API
---

- **writeFloatLE(val: `number`, buf: `Uint8Array`, pos: `number`)**<br />
  Writes a 32 bit float to a buffer using little endian byte order.

- **writeFloatBE(val: `number`, buf: `Uint8Array`, pos: `number`)**<br />
  Writes a 32 bit float to a buffer using big endian byte order.

- **readFloatLE(buf: `Uint8Array`, pos: `number`): `number`**<br />
  Reads a 32 bit float from a buffer using little endian byte order.

- **readFloatBE(buf: `Uint8Array`, pos: `number`): `number`**<br />
  Reads a 32 bit float from a buffer using big endian byte order.

- **writeDoubleLE(val: `number`, buf: `Uint8Array`, pos: `number`)**<br />
  Writes a 64 bit double to a buffer using little endian byte order.

- **writeDoubleBE(val: `number`, buf: `Uint8Array`, pos: `number`)**<br />
  Writes a 64 bit double to a buffer using big endian byte order.

- **readDoubleLE(buf: `Uint8Array`, pos: `number`): `number`**<br />
  Reads a 64 bit double from a buffer using little endian byte order.

- **readDoubleBE(buf: `Uint8Array`, pos: `number`): `number`**<br />
  Reads a 64 bit double from a buffer using big endian byte order.

Performance
-----------

There is a simple benchmark included comparing raw read/write performance of this library (float), float's fallback for old browsers, the [ieee754](https://www.npmjs.com/package/ieee754) module and node's [buffer](https://nodejs.org/api/buffer.html). On an i7-2600k running node 6.9.1 it yields:

```
benchmarking writeFloat performance ...

float x 42,741,625 ops/sec آ±1.75% (81 runs sampled)
float (fallback) x 11,272,532 ops/sec آ±1.12% (85 runs sampled)
ieee754 x 8,653,337 ops/sec آ±1.18% (84 runs sampled)
buffer x 12,412,414 ops/sec آ±1.41% (83 runs sampled)
buffer (noAssert) x 13,471,149 ops/sec آ±1.09% (84 runs sampled)

                      float was fastest
           float (fallback) was 73.5% slower
                    ieee754 was 79.6% slower
                     buffer was 70.9% slower
          buffer (noAssert) was 68.3% slower

benchmarking readFloat performance ...

float x 44,382,729 ops/sec آ±1.70% (84 runs sampled)
float (fallback) x 20,925,938 ops/sec آ±0.86% (87 runs sampled)
ieee754 x 17,189,009 ops/sec آ±1.01% (87 runs sampled)
buffer x 10,518,437 ops/sec آ±1.04% (83 runs sampled)
buffer (noAssert) x 11,031,636 ops/sec آ±1.15% (87 runs sampled)

                      float was fastest
           float (fallback) was 52.5% slower
                    ieee754 was 61.0% slower
                     buffer was 76.1% slower
          buffer (noAssert) was 75.0% slower

benchmarking writeDouble performance ...

float x 38,624,906 ops/sec آ±0.93% (83 runs sampled)
float (fallback) x 10,457,811 ops/sec آ±1.54% (85 runs sampled)
ieee754 x 7,681,130 ops/sec آ±1.11% (83 runs sampled)
buffer x 12,657,876 ops/sec آ±1.03% (83 runs sampled)
buffer (noAssert) x 13,372,795 ops/sec آ±0.84% (85 runs sampled)

                      float was fastest
           float (fallback) was 73.1% slower
                    ieee754 was 80.1% slower
                     buffer was 67.3% slower
          buffer (noAssert) was 65.3% slower

benchmarking readDouble performance ...

float x 40,527,888 ops/sec آ±1.05% (84 runs sampled)
float (fallback) x 18,696,480 ops/sec آ±0.84% (86 runs sampled)
ieee754 x 14,074,028 ops/sec آ±1.04% (87 runs sampled)
buffer x 10,092,367 ops/sec آ±1.15% (84 runs sampled)
buffer (noAssert) x 10,623,793 ops/sec آ±0.96% (84 runs sampled)

                      float was fastest
           float (fallback) was 53.8% slower
                    ieee754 was 65.3% slower
                     buffer was 75.1% slower
          buffer (noAssert) was 73.8% slower
```

To run it yourself:

```
$> npm run bench
```

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
@protobufjs/path
================

[![npm](https://img.shields.io/npm/v/@protobufjs/path.svg)](https://www.npmjs.com/package/@protobufjs/path)

A minimal path module to resolve Unix, Windows and URL paths alike.

API
---

- **path.isAbsolute(path: `string`): `boolean`**<br />
  Tests if the specified path is absolute.

- **path.normalize(path: `string`): `string`**<br />
  Normalizes the specified path.

- **path.resolve(originPath: `string`, includePath: `string`, [alreadyNormalized=false: `boolean`]): `string`**<br />
  Resolves the specified include path against the specified origin path.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
@protobufjs/pool
================

[![npm](https://img.shields.io/npm/v/@protobufjs/pool.svg)](https://www.npmjs.com/package/@protobufjs/pool)

A general purpose buffer pool.

API
---

- **pool(alloc: `function(size: number): Uint8Array`, slice: `function(this: Uint8Array, start: number, end: number): Uint8Array`, [size=8192: `number`]): `function(size: number): Uint8Array`**<br />
  Creates a pooled allocator.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
@protobufjs/utf8
================

[![npm](https://img.shields.io/npm/v/@protobufjs/utf8.svg)](https://www.npmjs.com/package/@protobufjs/utf8)

A minimal UTF8 implementation for number arrays.

API
---

- **utf8.length(string: `string`): `number`**<br />
  Calculates the UTF8 byte length of a string.

- **utf8.read(buffer: `Uint8Array`, start: `number`, end: `number`): `string`**<br />
  Reads UTF8 bytes as a string.

- **utf8.write(string: `string`, buffer: `Uint8Array`, offset: `number`): `number`**<br />
  Writes a string as UTF8 bytes.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown

# Installation
>
> `npm install --save @types/node`

# Summary

This package contains type definitions for node (<https://nodejs.org/>).

# Details

Files were exported from <https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/node>.

### Additional Details

- Last updated: Fri, 19 Jun 2026 07:14:38 GMT
- Dependencies: [undici-types](https://npmjs.com/package/undici-types)

# Credits

These definitions were written by [Microsoft TypeScript](https://github.com/Microsoft), [Alberto Schiabel](https://github.com/jkomyno), [Andrew Makarov](https://github.com/r3nya), [Benjamin Toueg](https://github.com/btoueg), [David Junger](https://github.com/touffy), [Mohsen Azimi](https://github.com/mohsen1), [Nikita Galkin](https://github.com/galkin), [Sebastian Silbermann](https://github.com/eps1lon), [Wilco Bakker](https://github.com/WilcoBakker), [Marcin Kopacz](https://github.com/chyzwar), [Trivikram Kamat](https://github.com/trivikr), [Junxiao Shi](https://github.com/yoursunny), [Ilia Baryshnikov](https://github.com/qwelias), [ExE Boss](https://github.com/ExE-Boss), [Piotr Bإ‚aإ¼ejewicz](https://github.com/peterblazejewicz), [Anna Henningsen](https://github.com/addaleax), [Victor Perin](https://github.com/victorperin), [NodeJS Contributors](https://github.com/NodeJS), [Linus Unnebأ¤ck](https://github.com/LinusU), [wafuwafu13](https://github.com/wafuwafu13), [Matteo Collina](https://github.com/mcollina), [Dmitry Semigradsky](https://github.com/Semigradsky), [Renأ©](https://github.com/Renegade334), and [Yagiz Nizipli](https://github.com/anonrig).
`

### README.md

`markdown
![logo](https://flatbuffers.dev/assets/flatbuffers_logo.svg) FlatBuffers
===========

![Build status](https://github.com/google/flatbuffers/actions/workflows/build.yml/badge.svg?branch=master)
[![BuildKite status](https://badge.buildkite.com/7979d93bc6279aa539971f271253c65d5e8fe2fe43c90bbb25.svg)](https://buildkite.com/bazel/flatbuffers)
[![Fuzzing Status](https://oss-fuzz-build-logs.storage.googleapis.com/badges/flatbuffers.svg)](https://bugs.chromium.org/p/oss-fuzz/issues/list?sort=-opened&can=1&q=proj:flatbuffers)
[![Discord Chat](https://img.shields.io/discord/656202785926152206.svg)](https:///discord.gg/6qgKs3R)
[![Twitter Follow](https://img.shields.io/twitter/follow/wvo.svg?style=social)](https://twitter.com/wvo)
[![Twitter Follow](https://img.shields.io/twitter/follow/dbaileychess.svg?style=social)](https://twitter.com/dbaileychess)

**FlatBuffers** is a cross platform serialization library architected for
maximum memory efficiency. It allows you to directly access serialized data without parsing/unpacking it first, while still having great forwards/backwards compatibility.

## Quick Start

1. Build the compiler for flatbuffers (`flatc`)

    Use `cmake` to create the build files for your platform and then perform the compilation (Linux example).

    ```
    cmake -G "Unix Makefiles"
    make -j
    ```

2. Define your flatbuffer schema (`.fbs`)

    Write the [schema](https://flatbuffers.dev/flatbuffers_guide_writing_schema.html) to define the data you want to serialize. See [monster.fbs](https://github.com/google/flatbuffers/blob/master/samples/monster.fbs) for an example.

3. Generate code for your language(s)

    Use the `flatc` compiler to take your schema and generate language-specific code:

    ```
    ./flatc --cpp --rust monster.fbs
    ```

    Which generates `monster_generated.h` and `monster_generated.rs` files.

4. Serialize data

    Use the generated code, as well as the `FlatBufferBuilder` to construct your serialized buffer. ([`C++` example](https://github.com/google/flatbuffers/blob/master/samples/sample_binary.cpp#L24-L56))

5. Transmit/store/save Buffer

    Use your serialized buffer however you want. Send it to someone, save it for later, etc...

6. Read the data

    Use the generated accessors to read the data from the serialized buffer.

    It doesn't need to be the same language/schema version, FlatBuffers ensures the data is readable across languages and schema versions. See the [`Rust` example](https://github.com/google/flatbuffers/blob/master/samples/sample_binary.rs#L92-L106) reading the data written by `C++`.

## Documentation

**Go to our [landing page][] to browse our documentation.**

## Supported operating systems

- Windows
- macOS
- Linux
- Android
- And any others with a recent C++ compiler (C++ 11 and newer)

## Supported programming languages

Code generation and runtime libraries for many popular languages.

1. C
1. C++ - [snapcraft.io](https://snapcraft.io/flatbuffers)
1. C# - [nuget.org](https://www.nuget.org/packages/Google.FlatBuffers)
1. Dart - [pub.dev](https://pub.dev/packages/flat_buffers)
1. Go - [go.dev](https://pkg.go.dev/github.com/google/flatbuffers)
1. Java - [Maven](https://search.maven.org/artifact/com.google.flatbuffers/flatbuffers-java)
1. JavaScript - [NPM](https://www.npmjs.com/package/flatbuffers)
1. Kotlin
1. Lobster
1. Lua
1. PHP
1. Python - [PyPI](https://pypi.org/project/flatbuffers/)
1. Rust - [crates.io](https://crates.io/crates/flatbuffers)
1. Swift - [swiftpackageindex](https://swiftpackageindex.com/google/flatbuffers)
1. TypeScript - [NPM](https://www.npmjs.com/package/flatbuffers)
1. Nim

## Versioning

FlatBuffers does not follow traditional SemVer versioning (see [rationale](https://github.com/google/flatbuffers/wiki/Versioning)) but rather uses a format of the date of the release.

## Contribution

- [FlatBuffers Issues Tracker][] to submit an issue.
- [stackoverflow.com][] with [`flatbuffers` tag][] for any questions regarding FlatBuffers.

*To contribute to this project,* see [CONTRIBUTING][].

## Community

- [Discord Server](https:///discord.gg/6qgKs3R)

## Security

Please see our [Security Policy](SECURITY.md) for reporting vulnerabilities.

## Licensing

*Flatbuffers* is licensed under the Apache License, Version 2.0. See [LICENSE][] for the full license text.

<br>

   [CONTRIBUTING]: http://github.com/google/flatbuffers/blob/master/CONTRIBUTING.md
   [`flatbuffers` tag]: https://stackoverflow.com/questions/tagged/flatbuffers
   [FlatBuffers Issues Tracker]: http://github.com/google/flatbuffers/issues
   [stackoverflow.com]: http://stackoverflow.com/search?q=flatbuffers
   [landing page]: https://google.github.io/flatbuffers
   [LICENSE]: https://github.com/google/flatbuffers/blob/master/LICENSE
`

### README.md

`markdown

# Guid Typescript

Guid Typescript is library that let you generate guid code

## Instalation and usage

### Instalation

```
npm i guid-typescript --save
```

### Basic usage

```typescript
import { Guid } from "guid-typescript";

export class Example {
    public id: Guid;
    constructor() {
        this.id = Guid.create(); // ==> b77d409a-10cd-4a47-8e94-b0cd0ab50aa1
    }
}
```

## Props and Methods

| Method/Prop | Description | Test | Status |
|---|---|---|---|
| static isGuid (guid: any): boolean | Check if value is a guid code | OK | Ready |
| static create ( ): Guid | Create a new guid | OK | Ready |
| static createEmpty ( ): Guid | Create a guid empty | OK | Ready |
| static parse (guid: string): Guid | Given a guid code in string format, so create a guid instance  | OK | Ready |
| static raw ( ): string | Create a guid code in string format  | OK | Ready |
| equals (other: Guid): boolean | Compare a guid code | OK | Ready |
| isEmpty ( ): boolean | Validate if a guid is empty  | OK | Ready |
| toString ( ): string | Parse a guid instance to string format  | OK | Ready |
| toJSON ( ): any | Parse to JSON format  | OK | Ready |

`

### README.md

`markdown

# iota-array

Fills an array with sequential integers.  Just like [C++'s `std::iota()`](http://www.sgi.com/tech/stl/iota.html) or the similarly named function in [APL](http://en.wikipedia.org/wiki/Iota).

## Install

    npm install iota-array
    
## Example

```javascript

console.log(require("iota-array")(3))

//Prints:
//
//    [0,1,2]
//

```

## `require("iota-array")(n)`

Constructs an array of length `n` of `n` sequential integers starting from 0.

- `n` the length of the array to construct

**Returns:** An array of n sequential integers starting at 0

# Credits

(c) 2013 Mikola Lysenko. MIT License
`

### README.md

`markdown

# is-buffer [![travis][travis-image]][travis-url] [![npm][npm-image]][npm-url] [![downloads][downloads-image]][downloads-url] [![javascript style guide][standard-image]][standard-url]

[travis-image]: https://img.shields.io/travis/feross/is-buffer/master.svg
[travis-url]: https://travis-ci.org/feross/is-buffer
[npm-image]: https://img.shields.io/npm/v/is-buffer.svg
[npm-url]: https://npmjs.org/package/is-buffer
[downloads-image]: https://img.shields.io/npm/dm/is-buffer.svg
[downloads-url]: https://npmjs.org/package/is-buffer
[standard-image]: https://img.shields.io/badge/code_style-standard-brightgreen.svg
[standard-url]: https://standardjs.com

#### Determine if an object is a [`Buffer`](http://nodejs.org/api/buffer.html) (including the [browserify Buffer](https://github.com/feross/buffer))

[![saucelabs][saucelabs-image]][saucelabs-url]

[saucelabs-image]: https://saucelabs.com/browser-matrix/is-buffer.svg
[saucelabs-url]: https://saucelabs.com/u/is-buffer

## Why not use `Buffer.isBuffer`?

This module lets you check if an object is a `Buffer` without using `Buffer.isBuffer` (which includes the whole [buffer](https://github.com/feross/buffer) module in [browserify](http://browserify.org/)).

It's future-proof and works in node too!

## install

```bash
npm install is-buffer
```

## usage

```js
var isBuffer = require('is-buffer')

isBuffer(new Buffer(4)) // true

isBuffer(undefined) // false
isBuffer(null) // false
isBuffer('') // false
isBuffer(true) // false
isBuffer(false) // false
isBuffer(0) // false
isBuffer(1) // false
isBuffer(1.0) // false
isBuffer('string') // false
isBuffer({}) // false
isBuffer(function foo () {}) // false
```

## license

MIT. Copyright (C) [Feross Aboukhadijeh](http://feross.org).
`

### README.md

`markdown

# lodash-es v4.18.1

The [Lodash](https://lodash.com/) library exported as [ES](http://www.ecma-international.org/ecma-262/6.0/) modules.

Generated using [lodash-cli](https://www.npmjs.com/package/lodash-cli):

```shell
lodash modularize exports=es -o ./
```

See the [package source](https://github.com/lodash/lodash/tree/4.18.1-es) for more details.
`

### README.md

`markdown

# long.js

A Long class for representing a 64 bit two's-complement integer value derived from the [Closure Library](https://github.com/google/closure-library)
for stand-alone use and extended with unsigned support.

[![Build Status](https://img.shields.io/github/actions/workflow/status/dcodeIO/long.js/test.yml?branch=main&label=test&logo=github)](https://github.com/dcodeIO/long.js/actions/workflows/test.yml) [![Publish Status](https://img.shields.io/github/actions/workflow/status/dcodeIO/long.js/publish.yml?branch=main&label=publish&logo=github)](https://github.com/dcodeIO/long.js/actions/workflows/publish.yml) [![npm](https://img.shields.io/npm/v/long.svg?label=npm&color=007acc&logo=npm)](https://www.npmjs.com/package/long)

## Background

As of [ECMA-262 5th Edition](http://ecma262-5.com/ELS5_HTML.htm#Section_8.5), "all the positive and negative integers
whose magnitude is no greater than 2<sup>53</sup> are representable in the Number type", which is "representing the
doubleprecision 64-bit format IEEE 754 values as specified in the IEEE Standard for Binary Floating-Point Arithmetic".
The [maximum safe integer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
in JavaScript is 2<sup>53</sup>-1.

Example: 2<sup>64</sup>-1 is 1844674407370955**1615** but in JavaScript it evaluates to 1844674407370955**2000**.

Furthermore, bitwise operators in JavaScript "deal only with integers in the range âˆ’2<sup>31</sup> through
2<sup>31</sup>âˆ’1, inclusive, or in the range 0 through 2<sup>32</sup>âˆ’1, inclusive. These operators accept any value of
the Number type but first convert each such value to one of 2<sup>32</sup> integer values."

In some use cases, however, it is required to be able to reliably work with and perform bitwise operations on the full
64 bits. This is where long.js comes into play.

## Usage

The package exports an ECMAScript module with an UMD fallback.

```
$> npm install long
```

```js
import Long from "long";

var value = new Long(0xFFFFFFFF, 0x7FFFFFFF);
console.log(value.toString());
...
```

Note that mixing ESM and CommonJS is not recommended as it yields different classes, albeit with the same functionality.

### Usage with a CDN

- From GitHub via [jsDelivr](https://www.jsdelivr.com):<br />
  `https://cdn.jsdelivr.net/gh/dcodeIO/long.js@TAG/index.js` (ESM)
- From npm via [jsDelivr](https://www.jsdelivr.com):<br />
  `https://cdn.jsdelivr.net/npm/long@VERSION/index.js` (ESM)<br />
  `https://cdn.jsdelivr.net/npm/long@VERSION/umd/index.js` (UMD)
- From npm via [unpkg](https://unpkg.com):<br />
  `https://unpkg.com/long@VERSION/index.js` (ESM)<br />
  `https://unpkg.com/long@VERSION/umd/index.js` (UMD)

Replace `TAG` respectively `VERSION` with a [specific version](https://github.com/dcodeIO/long.js/releases) or omit it (not recommended in production) to use main/latest.

## API

### Constructor

- new **Long**(low: `number`, high?: `number`, unsigned?: `boolean`)<br />
  Constructs a 64 bit two's-complement integer, given its low and high 32 bit values as *signed* integers. See the from\* functions below for more convenient ways of constructing Longs.

### Fields

- Long#**low**: `number`<br />
  The low 32 bits as a signed value.

- Long#**high**: `number`<br />
  The high 32 bits as a signed value.

- Long#**unsigned**: `boolean`<br />
  Whether unsigned or not.

### Constants

- Long.**ZERO**: `Long`<br />
  Signed zero.

- Long.**ONE**: `Long`<br />
  Signed one.

- Long.**NEG_ONE**: `Long`<br />
  Signed negative one.

- Long.**UZERO**: `Long`<br />
  Unsigned zero.

- Long.**UONE**: `Long`<br />
  Unsigned one.

- Long.**MAX_VALUE**: `Long`<br />
  Maximum signed value.

- Long.**MIN_VALUE**: `Long`<br />
  Minimum signed value.

- Long.**MAX_UNSIGNED_VALUE**: `Long`<br />
  Maximum unsigned value.

### Utility

- type **LongLike**: `Long | number | bigint | string`<br />
  Any value or object that either is or can be converted to a Long.

- Long.**isLong**(obj: `any`): `boolean`<br />
  Tests if the specified object is a Long.

- Long.**fromBits**(lowBits: `number`, highBits: `number`, unsigned?: `boolean`): `Long`<br />
  Returns a Long representing the 64 bit integer that comes by concatenating the given low and high bits. Each is assumed to use 32 bits.

- Long.**fromBytes**(bytes: `number[]`, unsigned?: `boolean`, le?: `boolean`): `Long`<br />
  Creates a Long from its byte representation.

- Long.**fromBytesLE**(bytes: `number[]`, unsigned?: `boolean`): `Long`<br />
  Creates a Long from its little endian byte representation.

- Long.**fromBytesBE**(bytes: `number[]`, unsigned?: `boolean`): `Long`<br />
  Creates a Long from its big endian byte representation.

- Long.**fromInt**(value: `number`, unsigned?: `boolean`): `Long`<br />
  Returns a Long representing the given 32 bit integer value.

- Long.**fromNumber**(value: `number`, unsigned?: `boolean`): `Long`<br />
  Returns a Long representing the given value, provided that it is a finite number. Otherwise, zero is returned.

- Long.**fromBigInt**(value: `bigint`, unsigned?: `boolean`): `Long`<br />
  Returns a Long representing the given big integer.

- Long.**fromString**(str: `string`, unsigned?: `boolean`, radix?: `number`)<br />
  Long.**fromString**(str: `string`, radix: `number`)<br />
  Returns a Long representation of the given string, written using the specified radix.

- Long.**fromValue**(val: `LongLike`, unsigned?: `boolean`): `Long`<br />
  Converts the specified value to a Long using the appropriate from\* function for its type.

### Methods

- Long#**add**(addend: `LongLike`): `Long`<br />
  Returns the sum of this and the specified Long.

- Long#**and**(other: `LongLike`): `Long`<br />
  Returns the bitwise AND of this Long and the specified.

- Long#**compare**/**comp**(other: `LongLike`): `number`<br />
  Compares this Long's value with the specified's. Returns `0` if they are the same, `1` if the this is greater and `-1` if the given one is greater.

- Long#**divide**/**div**(divisor: `LongLike`): `Long`<br />
  Returns this Long divided by the specified.

- Long#**equals**/**eq**(other: `LongLike`): `boolean`<br />
  Tests if this Long's value equals the specified's.

- Long#**getHighBits**(): `number`<br />
  Gets the high 32 bits as a signed integer.

- Long#**getHighBitsUnsigned**(): `number`<br />
  Gets the high 32 bits as an unsigned integer.

- Long#**getLowBits**(): `number`<br />
  Gets the low 32 bits as a signed integer.

- Long#**getLowBitsUnsigned**(): `number`<br />
  Gets the low 32 bits as an unsigned integer.

- Long#**getNumBitsAbs**(): `number`<br />
  Gets the number of bits needed to represent the absolute value of this Long.

- Long#**greaterThan**/**gt**(other: `LongLike`): `boolean`<br />
  Tests if this Long's value is greater than the specified's.

- Long#**greaterThanOrEqual**/**gte**/**ge**(other: `LongLike`): `boolean`<br />
  Tests if this Long's value is greater than or equal the specified's.

- Long#**isEven**(): `boolean`<br />
  Tests if this Long's value is even.

- Long#**isNegative**(): `boolean`<br />
  Tests if this Long's value is negative.

- Long#**isOdd**(): `boolean`<br />
  Tests if this Long's value is odd.

- Long#**isPositive**(): `boolean`<br />
  Tests if this Long's value is positive or zero.

- Long#**isSafeInteger**(): `boolean`<br />
  Tests if this Long can be safely represented as a JavaScript number.

- Long#**isZero**/**eqz**(): `boolean`<br />
  Tests if this Long's value equals zero.

- Long#**lessThan**/**lt**(other: `LongLike`): `boolean`<br />
  Tests if this Long's value is less than the specified's.

- Long#**lessThanOrEqual**/**lte**/**le**(other: `LongLike`): `boolean`<br />
  Tests if this Long's value is less than or equal the specified's.

- Long#**modulo**/**mod**/**rem**(divisor: `LongLike`): `Long`<br />
  Returns this Long modulo the specified.

- Long#**multiply**/**mul**(multiplier: `LongLike`): `Long`<br />
  Returns the product of this and the specified Long.

- Long#**negate**/**neg**(): `Long`<br />
  Negates this Long's value.

- Long#**not**(): `Long`<br />
  Returns the bitwise NOT of this Long.

- Long#**countLeadingZeros**/**clz**(): `number`<br />
  Returns count leading zeros of this Long.

- Long#**countTrailingZeros**/**ctz**(): `number`<br />
  Returns count trailing zeros of this Long.

- Long#**notEquals**/**neq**/**ne**(other: `LongLike`): `boolean`<br />
  Tests if this Long's value differs from the specified's.

- Long#**or**(other: `LongLike`): `Long`<br />
  Returns the bitwise OR of this Long and the specified.

- Long#**shiftLeft**/**shl**(numBits: `Long | number`): `Long`<br />
  Returns this Long with bits shifted to the left by the given amount.

- Long#**shiftRight**/**shr**(numBits: `Long | number`): `Long`<br />
  Returns this Long with bits arithmetically shifted to the right by the given amount.

- Long#**shiftRightUnsigned**/**shru**/**shr_u**(numBits: `Long | number`): `Long`<br />
  Returns this Long with bits logically shifted to the right by the given amount.

- Long#**rotateLeft**/**rotl**(numBits: `Long | number`): `Long`<br />
  Returns this Long with bits rotated to the left by the given amount.

- Long#**rotateRight**/**rotr**(numBits: `Long | number`): `Long`<br />
  Returns this Long with bits rotated to the right by the given amount.

- Long#**subtract**/**sub**(subtrahend: `LongLike`): `Long`<br />
  Returns the difference of this and the specified Long.

- Long#**toBytes**(le?: `boolean`): `number[]`<br />
  Converts this Long to its byte representation.

- Long#**toBytesLE**(): `number[]`<br />
  Converts this Long to its little endian byte representation.

- Long#**toBytesBE**(): `number[]`<br />
  Converts this Long to its big endian byte representation.

- Long#**toInt**(): `number`<br />
  Converts the Long to a 32 bit integer, assuming it is a 32 bit integer.

- Long#**toNumber**(): `number`<br />
  Converts the Long to a the nearest floating-point representation of this value (double, 53 bit mantissa).

- Long#**toBigInt**(): `bigint`<br />
  Converts the Long to its big integer representation.

- Long#**toSigned**(): `Long`<br />
  Converts this Long to signed.

- Long#**toString**(radix?: `number`): `string`<br />
  Converts the Long to a string written in the specified radix.

- Long#**toUnsigned**(): `Long`<br />
  Converts this Long to unsigned.

- Long#**xor**(other: `Long | number | string`): `Long`<br />
  Returns the bitwise XOR of this Long and the given one.

## WebAssembly support

[WebAssembly](http://webassembly.org) supports 64-bit integer arithmetic out of the box, hence a [tiny WebAssembly module](./wasm.wat) is used to compute operations like multiplication, division and remainder more efficiently (slow operations like division are around twice as fast), falling back to floating point based computations in JavaScript where WebAssembly is not yet supported, e.g., in older versions of node.

## Building

Building the UMD fallback:

```
$> npm run build
```

Running the [tests](./tests):

```
$> npm test
```

`

### README.md

`markdown
ndarray
=======

Modular multidimensional arrays for JavaScript.

[![browser support](https://ci.testling.com/mikolalysenko/ndarray.png)
](https://ci.testling.com/mikolalysenko/ndarray)

[![build status](https://secure.travis-ci.org/scijs/ndarray.png)](http://travis-ci.org/scijs/ndarray)

[![stable](https://rawgithub.com/hughsk/stability-badges/master/dist/frozen.svg)](http://github.com/hughsk/stability-badges)

##### Browse a number of ndarray-compatible modules in the [scijs documentation](http://scijs.net/packages)

##### Coming from MATLAB or numpy? See: [scijs/ndarray for MATLAB users](https://github.com/scijs/scijs-ndarray-for-matlab-users)

##### [Big list of ndarray modules](https://github.com/scijs/ndarray/wiki/ndarray-module-list#core-module)

Introduction
============

`ndarrays` provide higher dimensional views of 1D arrays.  For example, here is how you can turn a length 4 typed array into an nd-array:

```javascript
var mat = ndarray(new Float64Array([1, 0, 0, 1]), [2,2])

//Now:
//
// mat = 1 0
//       0 1
//
```

Once you have an nd-array you can access elements using `.set` and `.get`.  For example, here is an implementation of [Conway's game of life](http://en.wikipedia.org/wiki/Conway's_Game_of_Life) using ndarrays:

```javascript
function stepLife(next_state, cur_state) {

  //Get array shape
  var nx = cur_state.shape[0], 
      ny = cur_state.shape[1]

  //Loop over all cells
  for(var i=1; i<nx-1; ++i) {
    for(var j=1; j<ny-1; ++j) {

      //Count neighbors
      var n = 0
      for(var dx=-1; dx<=1; ++dx) {
        for(var dy=-1; dy<=1; ++dy) {
          if(dx === 0 && dy === 0) {
            continue
          }
          n += cur_state.get(i+dx, j+dy)
        }
      }
      
      //Update state according to rule
      if(n === 3 || n === 3 + cur_state.get(i,j)) {
        next_state.set(i,j,1)
      } else {
        next_state.set(i,j,0)
      }
    }
  }
}
```

You can also pull out views of ndarrays without copying the underlying elements.  Here is an example showing how to update part of a subarray:

```javascript
var x = ndarray(new Float32Array(25), [5, 5])
var y = x.hi(4,4).lo(1,1)

for(var i=0; i<y.shape[0]; ++i) {
  for(var j=0; j<y.shape[1]; ++j) {
    y.set(i,j,1)
  }
}

//Now:
//    x = 0 0 0 0 0
//        0 1 1 1 0
//        0 1 1 1 0
//        0 1 1 1 0
//        0 0 0 0 0
```

ndarrays can be transposed, flipped, sheared and sliced in constant time per operation. They are useful for representing images, audio, volume graphics, matrices, strings and much more. They work both in node.js and with [browserify](http://browserify.org/).

Install
=======

Install the library using [npm](http://npmjs.org):

```sh
npm install ndarray
```

You can also use ndarrays in a browser with any tool that follows the CommonJS/node module conventions.  The most direct way to do this is to use [browserify](https://github.com/substack/node-browserify).  If you want live-reloading for faster debugging, check out [beefy](https://github.com/chrisdickinson/beefy).

API
===

Once you have ndarray installed, you can use it in your project as follows:

```javascript
var ndarray = require("ndarray")
```

## Constructor

### `ndarray(data[, shape, stride, offset])`

The default `module.exports` method is the constructor for ndarrays.  It creates an n-dimensional array view wrapping an underlying storage type

- `data` is a 1D array storage.  It is either an instance of `Array`, a typed array, or an object that implements `get(), set(), .length`
- `shape` is the shape of the view (Default: `data.length`)
- `stride` is the resulting stride of the new array.  (Default: row major)
- `offset` is the offset to start the view (Default: `0`)

**Returns** an n-dimensional array view of the buffer

## Members

The central concept in `ndarray` is the idea of a view.  The way these work is very similar to [SciPy's array slices](http://docs.scipy.org/doc/numpy/reference/arrays.indexing.html).  Views are affine projections to 1D storage types.  To better understand what this means, let's first look at the properties of the view object.  It has exactly 4 variables:

- `array.data` - The underlying 1D storage for the multidimensional array
- `array.shape` - The shape of the typed array
- `array.stride` - The layout of the typed array in memory
- `array.offset` - The starting offset of the array in memory

Keeping a separate stride means that we can use the same data structure to support both [row major and column major storage](http://en.wikipedia.org/wiki/Row-major_order)

## Element Access

To access elements of the array, you can use the `set/get` methods:

### `array.get(i,j,...)`

Retrieves element `i,j,...` from the array.  In psuedocode, this is implemented as follows:

```javascript
function get(i,j,...) {
  return this.data[this.offset + this.stride[0] * i + this.stride[1] * j + ... ]
}
```

### `array.set(i,j,...,v)`

Sets element `i,j,...` to `v`. Again, in psuedocode this works like this:

```javascript
function set(i,j,...,v) {
  return this.data[this.offset + this.stride[0] * i + this.stride[1] * j + ... ] = v
}
```

### `array.index(i,j, ...)`

Retrieves the index of the cell in the underlying ndarray.  In JS,

```javascript
function index(i,j, ...) {
  return this.offset + this.stride[0] * i + this.stride[1] * j + ...
}
```

## Properties

The following properties are created using Object.defineProperty and do not take up any physical memory.  They can be useful in calculations involving ndarrays

### `array.dtype`

Returns a string representing the undelying data type of the ndarray.  Excluding generic data stores these types are compatible with [`typedarray-pool`](https://github.com/mikolalysenko/typedarray-pool).  This is mapped according to the following rules:

Data type | String
--------: | :-----
`Int8Array` | "int8"
`Int16Array` | "int16"
`Int32Array` | "int32"
`Uint8Array` | "uint8"
`Uint16Array` | "uint16"
`Uint32Array` | "uint32"
`BigInt64Array` | "bigint64"
`BigUint64Array` | "biguint64"
`Float32Array` | "float32"
`Float64Array` | "float64"
`Array` | "array"
`Uint8ArrayClamped` | "uint8_clamped"
`Buffer` | "buffer"
Other | "generic"

Generic arrays access elements of the underlying 1D store using get()/set() instead of array accessors.

### `array.size`

Returns the size of the array in logical elements.

### `array.order`

Returns the order of the stride of the array, sorted in ascending length. The first element is the first index of the shortest stride and the last is the index the longest stride.

### `array.dimension`

Returns the dimension of the array.

## Slicing

Given a view, we can change the indexing by shifting, truncating or permuting the strides.  This lets us perform operations like array reversals or matrix transpose in **constant time** (well, technically `O(shape.length)`, but since shape.length is typically less than 4, it might as well be).  To make life simpler, the following interfaces are exposed:

### `array.lo(i,j,k,...)`

This creates a shifted view of the array.  Think of it as taking the upper left corner of the image and dragging it inward by an amount equal to `(i,j,k...)`.

### `array.hi(i,j,k,...)`

This does the dual of `array.lo()`.  Instead of shifting from the top-left, it truncates from the bottom-right of the array, returning a smaller array object.   Using `hi` and `lo` in combination lets you select ranges in the middle of an array.

**Note:**  `hi` and `lo` do not commute.   In general:

```javascript
a.hi(3,3).lo(3,3)  !=  a.lo(3,3).hi(3,3)
```

### `array.step(i,j,k...)`

Changes the stride length by rescaling.  Negative indices flip axes.  For example, here is how you create a reversed view of a 1D array:

```javascript
var reversed = a.step(-1)
```

You can also change the step size to be greater than 1 if you like, letting you skip entries of a list.  For example, here is how to split an array into even and odd components:

```javascript
var evens = a.step(2)
var odds = a.lo(1).step(2)
```

### `array.transpose(p0, p1, ...)`

Finally, for higher dimensional arrays you can transpose the indices without replicating the data.  This has the effect of permuting the shape and stride values and placing the result in a new view of the same data.  For example, in a 2D array you can calculate the matrix transpose by:

```javascript
M.transpose(1, 0)
```

Or if you have a 3D volume image, you can shift the axes using more generic transformations:

```javascript
volume.transpose(2, 0, 1)
```

### `array.pick(p0, p1, ...)`

You can also pull out a subarray from an ndarray by fixing a particular axis.  The way this works is you specify the direction you are picking by giving a list of values.  For example, if you have an image stored as an nxmx3 array you can pull out the channel as follows:

```javascript
var red   = image.pick(null, null, 0)
var green = image.pick(null, null, 1)
var blue  = image.pick(null, null, 2)
```

As the above example illustrates, passing a negative or non-numeric value to a coordinate in pick skips that index.

# More information

For more discussion about ndarrays, here are some talks, tutorials and articles about them:

- [ndarray presentation](http://mikolalysenko.github.io/ndarray-presentation/)
- [Implementing multidimensional arrays in JavaScript](http://0fps.wordpress.com/2013/05/22/implementing-multidimensional-arrays-in-javascript/)
- [Cache oblivious array operations](http://0fps.wordpress.com/2013/05/28/cache-oblivious-array-operations/)
- [Some experiments](https://github.com/mikolalysenko/ndarray-experiments)

License
=======

(c) 2013-2016 Mikola Lysenko. MIT License
`

### README.md

`markdown

# ONNX Runtime JavaScript API

ONNX Runtime JavaScript API is a unified API for all JavaScript usages. It's dependency of the following NPM packages:

- onnxruntime-node
- onnxruntime-web
- onnxruntime-react-native

This package (onnxruntime-common) is not designed for using directly. Please consider to install one of the NPM packages above according to target platform.

## License

License information can be found [here](https://github.com/microsoft/onnxruntime/blob/main/README.md#license).
`

### README.md

`markdown

# ONNX Runtime Web

ONNX Runtime Web is a Javascript library for running ONNX models on browsers and on Node.js.

ONNX Runtime Web has adopted WebAssembly and WebGL technologies for providing an optimized ONNX model inference runtime for both CPUs and GPUs.

### Why ONNX models

The [Open Neural Network Exchange](http://onnx.ai/) (ONNX) is an open standard for representing machine learning models. The biggest advantage of ONNX is that it allows interoperability across different open source AI frameworks, which itself offers more flexibility for AI frameworks adoption.

### Why ONNX Runtime Web

With ONNX Runtime Web, web developers can score models directly on browsers with various benefits including reducing server-client communication and protecting user privacy, as well as offering install-free and cross-platform in-browser ML experience.

ONNX Runtime Web can run on both CPU and GPU. On CPU side, [WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly) is adopted to execute the model at near-native speed. ONNX Runtime Web compiles the native ONNX Runtime CPU engine into WebAssembly backend by using Emscripten, so it supports most functionalities native ONNX Runtime offers, including full ONNX operator coverage, multi-threading, [ONNX Runtime Quantization](https://www.onnxruntime.ai/docs/how-to/quantization.html) as well as [ONNX Runtime Mobile](https://onnxruntime.ai/docs/tutorials/mobile/). For performance acceleration with GPUs, ONNX Runtime Web leverages WebGL, a popular standard for accessing GPU capabilities. We are keeping improving op coverage and optimizing performance in WebGL backend.

See [Compatibility](#compatibility) and [Operators Supported](#operators) for a list of platforms and operators ONNX Runtime Web currently supports.

## Usage

- See [Get started](https://onnxruntime.ai/docs/get-started/with-javascript/web.html) as a landing page for ONNX Runtime Web documentation.

- Refer to [ONNX Runtime JavaScript examples](https://github.com/microsoft/onnxruntime-inference-examples/tree/main/js) for samples and tutorials.

- See also [ONNX Runtime Web API reference](https://onnxruntime.ai/docs/api/js/index.html) for detailed API documentation.

## Documents

### Development

Refer to the following links for development information:

- [Development](../README.md#Development)
- [Build](../README.md#Build-2)
- [Test](../README.md#Test)
- [Debugging](../README.md#Debugging)
- [Generating Document](../README.md#Generating-Document)

### Compatibility

| EPs/Browsers      | Chrome/Edge (Windows) | Chrome/Edge (Android) | Chrome/Edge (MacOS) | Chrome/Edge (iOS) | Safari (MacOS)    | Safari (iOS)      | Firefox (Windows) | Node.js           |
| ----------------- | --------------------- | --------------------- | ------------------- | ----------------- | ----------------- | ----------------- | ----------------- | ----------------- |
| WebAssembly (CPU) | âœ”ï¸ڈ                    | âœ”ï¸ڈ                    | âœ”ï¸ڈ                  | âœ”ï¸ڈ                | âœ”ï¸ڈ                | âœ”ï¸ڈ                | âœ”ï¸ڈ                | âœ”ï¸ڈ<sup>\[1]</sup> |
| WebGPU            | âœ”ï¸ڈ<sup>\[2]</sup>     | âœ”ï¸ڈ<sup>\[3]</sup>     | âœ”ï¸ڈ                  | â‌Œ                | â‌Œ                | â‌Œ                | â‌Œ                | â‌Œ                |
| WebGL             | âœ”ï¸ڈ<sup>\[4]</sup>     | âœ”ï¸ڈ<sup>\[4]</sup>     | âœ”ï¸ڈ<sup>\[4]</sup>   | âœ”ï¸ڈ<sup>\[4]</sup> | âœ”ï¸ڈ<sup>\[4]</sup> | âœ”ï¸ڈ<sup>\[4]</sup> | âœ”ï¸ڈ<sup>\[4]</sup> | â‌Œ                |
| WebNN             | âœ”ï¸ڈ<sup>\[5]</sup>     | â‌Œ                    | â‌Œ                  | â‌Œ                | â‌Œ                | â‌Œ                | â‌Œ                | â‌Œ                |

- \[1]: Node.js only support single-threaded `wasm` EP.
- \[2]: WebGPU requires Chromium v113 or later on Windows. Float16 support requires Chrome v121 or later, and Edge v122 or later.
- \[3]: WebGPU requires Chromium v121 or later on Windows.
- \[4]: WebGL support is in maintenance mode. It is recommended to use WebGPU for better performance.
- \[5]: Requires to launch browser with commandline flag `--enable-features=WebMachineLearningNeuralNetwork`.

### Operators

#### WebAssembly backend

ONNX Runtime Web currently support all operators in [ai.onnx](https://github.com/onnx/onnx/blob/main/docs/Operators.md) and [ai.onnx.ml](https://github.com/onnx/onnx/blob/main/docs/Operators-ml.md).

#### WebGL backend

ONNX Runtime Web currently supports a subset of operators in [ai.onnx](https://github.com/onnx/onnx/blob/main/docs/Operators.md) operator set. See [webgl-operators.md](./docs/webgl-operators.md) for a complete, detailed list of which ONNX operators are supported by WebGL backend.

#### WebGPU backend

WebGPU backend is still an experimental feature. See [webgpu-operators.md](./docs/webgpu-operators.md) for a detailed list of which ONNX operators are supported by WebGPU backend.

#### WebNN backend

WebNN backend is still an experimental feature. See [webnn-operators.md](./docs/webnn-operators.md) for a detailed list of which ONNX operators are supported by WebNN backend.

## License

License information can be found [here](https://github.com/microsoft/onnxruntime/blob/main/README.md#license).
`

### webgl-operators.md

`markdown

## Operators Support Table

The following table shows [ai.onnx](https://github.com/onnx/onnx/blob/main/docs/Operators.md)  operators from which onnx opset version are currently supported by ONNX Runtime Web. For example, `4-6, 8+` means  ONNX Runtime Web currently support opset version 4 to 6, 8 and above.

See [Compatibility](../README.md#Compatibility) for a list of the supported platforms.

*This file is automatically generated from the  def files via [generate-webgl-operator-md.ts](../script/generate-webgl-operator-md.ts).  Do not modify directly.*

| Operator | WebGl Backend |
|:--------:|:-------------:|
| [Abs](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Abs) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Abs-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Abs-13) |
| [Acos](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Acos) | [7-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Acos-7), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Acos-22) |
| [Acosh](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Acosh) |  |
| [Add](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Add) | [7-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Add-7), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Add-13), [14+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Add-14) |
| [AffineGrid](https://github.com/onnx/onnx/blob/main/docs/Operators.md#AffineGrid) |  |
| [And](https://github.com/onnx/onnx/blob/main/docs/Operators.md#And) | [7+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#And-7) |
| [ArgMax](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ArgMax) |  |
| [ArgMin](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ArgMin) |  |
| [Asin](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Asin) | [7-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Asin-7), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Asin-22) |
| [Asinh](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Asinh) |  |
| [Atan](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Atan) | [7-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Atan-7), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Atan-22) |
| [Atanh](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Atanh) |  |
| [Attention](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Attention) |  |
| [AveragePool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#AveragePool) | [7-9](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#AveragePool-7), [10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#AveragePool-10), [11-18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#AveragePool-11), [19-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#AveragePool-19), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#AveragePool-22) |
| [BatchNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BatchNormalization) | [7-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#BatchNormalization-7), [9-13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#BatchNormalization-9), [14](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#BatchNormalization-14), [15+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#BatchNormalization-15) |
| [Bernoulli](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Bernoulli) |  |
| [BitCast](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BitCast) |  |
| [BitShift](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BitShift) |  |
| [BitwiseAnd](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BitwiseAnd) |  |
| [BitwiseNot](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BitwiseNot) |  |
| [BitwiseOr](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BitwiseOr) |  |
| [BitwiseXor](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BitwiseXor) |  |
| [BlackmanWindow](https://github.com/onnx/onnx/blob/main/docs/Operators.md#BlackmanWindow) |  |
| [Cast](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Cast) | [6-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-6), [9-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-9), [13-18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-13), [19-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-19), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cast-25) |
| [CastLike](https://github.com/onnx/onnx/blob/main/docs/Operators.md#CastLike) |  |
| [Ceil](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Ceil) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Ceil-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Ceil-13) |
| [Celu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Celu) |  |
| [CenterCropPad](https://github.com/onnx/onnx/blob/main/docs/Operators.md#CenterCropPad) |  |
| [Clip](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Clip) | [6-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Clip-6), [11](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Clip-11), [12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Clip-12), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Clip-13) |
| [Col2Im](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Col2Im) |  |
| [Compress](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Compress) |  |
| [Concat](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Concat) | [4-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Concat-4), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Concat-11), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Concat-13) |
| [ConcatFromSequence](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ConcatFromSequence) |  |
| [Constant](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Constant) |  |
| [ConstantOfShape](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ConstantOfShape) |  |
| [Conv](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Conv) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Conv-1), [11-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Conv-11), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Conv-22) |
| [ConvInteger](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ConvInteger) |  |
| [ConvTranspose](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ConvTranspose) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ConvTranspose-1), [11-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ConvTranspose-11), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ConvTranspose-22) |
| [Cos](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Cos) | [7-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cos-7), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Cos-22) |
| [Cosh](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Cosh) |  |
| [CumProd](https://github.com/onnx/onnx/blob/main/docs/Operators.md#CumProd) |  |
| [CumSum](https://github.com/onnx/onnx/blob/main/docs/Operators.md#CumSum) |  |
| [DFT](https://github.com/onnx/onnx/blob/main/docs/Operators.md#DFT) |  |
| [DeformConv](https://github.com/onnx/onnx/blob/main/docs/Operators.md#DeformConv) |  |
| [DepthToSpace](https://github.com/onnx/onnx/blob/main/docs/Operators.md#DepthToSpace) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#DepthToSpace-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#DepthToSpace-11), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#DepthToSpace-13) |
| [DequantizeLinear](https://github.com/onnx/onnx/blob/main/docs/Operators.md#DequantizeLinear) |  |
| [Det](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Det) |  |
| [Div](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Div) | [7-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Div-7), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Div-13), [14+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Div-14) |
| [Dropout](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Dropout) | [7-9](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Dropout-7), [10-11](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Dropout-10), [12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Dropout-12), [13-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Dropout-13), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Dropout-22) |
| [DynamicQuantizeLinear](https://github.com/onnx/onnx/blob/main/docs/Operators.md#DynamicQuantizeLinear) |  |
| [Einsum](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Einsum) |  |
| [Elu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Elu) | [6-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Elu-6), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Elu-22) |
| [Equal](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Equal) | [7-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Equal-7), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Equal-11), [13-18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Equal-13), [19+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Equal-19) |
| [Erf](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Erf) |  |
| [Exp](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Exp) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Exp-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Exp-13) |
| [Expand](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Expand) |  |
| [EyeLike](https://github.com/onnx/onnx/blob/main/docs/Operators.md#EyeLike) |  |
| [Flatten](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Flatten) | [1-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-1), [9-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-9), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-11), [13-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-13), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Flatten-25) |
| [Floor](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Floor) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Floor-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Floor-13) |
| [GRU](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GRU) |  |
| [Gather](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Gather) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gather-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gather-11), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gather-13) |
| [GatherElements](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GatherElements) |  |
| [GatherND](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GatherND) |  |
| [Gelu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Gelu) |  |
| [Gemm](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Gemm) | [7-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gemm-7), [9-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gemm-9), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gemm-11), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Gemm-13) |
| [GlobalAveragePool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GlobalAveragePool) | [1-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#GlobalAveragePool-1), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#GlobalAveragePool-22) |
| [GlobalLpPool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GlobalLpPool) |  |
| [GlobalMaxPool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GlobalMaxPool) | [1-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#GlobalMaxPool-1), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#GlobalMaxPool-22) |
| [Greater](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Greater) | [7-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Greater-7), [9-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Greater-9), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Greater-13) |
| [GreaterOrEqual](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GreaterOrEqual) |  |
| [GridSample](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GridSample) |  |
| [GroupNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#GroupNormalization) |  |
| [HammingWindow](https://github.com/onnx/onnx/blob/main/docs/Operators.md#HammingWindow) |  |
| [HannWindow](https://github.com/onnx/onnx/blob/main/docs/Operators.md#HannWindow) |  |
| [HardSigmoid](https://github.com/onnx/onnx/blob/main/docs/Operators.md#HardSigmoid) |  |
| [HardSwish](https://github.com/onnx/onnx/blob/main/docs/Operators.md#HardSwish) |  |
| [Hardmax](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Hardmax) |  |
| [Identity](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Identity) | [1-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-1), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-13), [14-15](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-14), [16-18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-16), [19-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-19), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Identity-25) |
| [If](https://github.com/onnx/onnx/blob/main/docs/Operators.md#If) |  |
| [ImageDecoder](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ImageDecoder) |  |
| [InstanceNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#InstanceNormalization) | [6-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#InstanceNormalization-6), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#InstanceNormalization-22) |
| [IsInf](https://github.com/onnx/onnx/blob/main/docs/Operators.md#IsInf) |  |
| [IsNaN](https://github.com/onnx/onnx/blob/main/docs/Operators.md#IsNaN) |  |
| [LRN](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LRN) | [1-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#LRN-1), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#LRN-13) |
| [LSTM](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LSTM) |  |
| [LayerNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LayerNormalization) |  |
| [LeakyRelu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LeakyRelu) | [6-15](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#LeakyRelu-6), [16+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#LeakyRelu-16) |
| [Less](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Less) | [7-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Less-7), [9-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Less-9), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Less-13) |
| [LessOrEqual](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LessOrEqual) |  |
| [Log](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Log) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Log-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Log-13) |
| [LogSoftmax](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LogSoftmax) |  |
| [Loop](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Loop) |  |
| [LpNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LpNormalization) |  |
| [LpPool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#LpPool) |  |
| [MatMul](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MatMul) | [1-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MatMul-1), [9-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MatMul-9), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MatMul-13) |
| [MatMulInteger](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MatMulInteger) |  |
| [Max](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Max) |  |
| [MaxPool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MaxPool) | [1-7](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MaxPool-1), [8-9](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MaxPool-8), [10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MaxPool-10), [11](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MaxPool-11), [12-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MaxPool-12), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#MaxPool-22) |
| [MaxRoiPool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MaxRoiPool) |  |
| [MaxUnpool](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MaxUnpool) |  |
| [Mean](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Mean) |  |
| [MeanVarianceNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MeanVarianceNormalization) |  |
| [MelWeightMatrix](https://github.com/onnx/onnx/blob/main/docs/Operators.md#MelWeightMatrix) |  |
| [Min](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Min) |  |
| [Mish](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Mish) |  |
| [Mod](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Mod) |  |
| [Mul](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Mul) | [7-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Mul-7), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Mul-13), [14+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Mul-14) |
| [Multinomial](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Multinomial) |  |
| [Neg](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Neg) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Neg-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Neg-13) |
| [NegativeLogLikelihoodLoss](https://github.com/onnx/onnx/blob/main/docs/Operators.md#NegativeLogLikelihoodLoss) |  |
| [NonMaxSuppression](https://github.com/onnx/onnx/blob/main/docs/Operators.md#NonMaxSuppression) |  |
| [NonZero](https://github.com/onnx/onnx/blob/main/docs/Operators.md#NonZero) |  |
| [Not](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Not) | [1+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Not-1) |
| [OneHot](https://github.com/onnx/onnx/blob/main/docs/Operators.md#OneHot) |  |
| [Optional](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Optional) |  |
| [OptionalGetElement](https://github.com/onnx/onnx/blob/main/docs/Operators.md#OptionalGetElement) |  |
| [OptionalHasElement](https://github.com/onnx/onnx/blob/main/docs/Operators.md#OptionalHasElement) |  |
| [Or](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Or) | [7+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Or-7) |
| [PRelu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#PRelu) | [7-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#PRelu-7), [9-15](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#PRelu-9), [16+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#PRelu-16) |
| [Pad](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Pad) | [2-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-2), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-11), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-13), [18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-18), [19-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-19), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pad-25) |
| [Pow](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Pow) | [7-11](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pow-7), [12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pow-12), [13-14](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pow-13), [15+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Pow-15) |
| [QLinearConv](https://github.com/onnx/onnx/blob/main/docs/Operators.md#QLinearConv) |  |
| [QLinearMatMul](https://github.com/onnx/onnx/blob/main/docs/Operators.md#QLinearMatMul) |  |
| [QuantizeLinear](https://github.com/onnx/onnx/blob/main/docs/Operators.md#QuantizeLinear) |  |
| [RMSNormalization](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RMSNormalization) |  |
| [RNN](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RNN) |  |
| [RandomNormal](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RandomNormal) |  |
| [RandomNormalLike](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RandomNormalLike) |  |
| [RandomUniform](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RandomUniform) |  |
| [RandomUniformLike](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RandomUniformLike) |  |
| [Range](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Range) |  |
| [Reciprocal](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Reciprocal) |  |
| [ReduceL1](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceL1) |  |
| [ReduceL2](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceL2) |  |
| [ReduceLogSum](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceLogSum) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceLogSum-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceLogSum-11), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceLogSum-13), [18+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceLogSum-18) |
| [ReduceLogSumExp](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceLogSumExp) |  |
| [ReduceMax](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceMax) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMax-1), [11](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMax-11), [12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMax-12), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMax-13), [18-19](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMax-18), [20+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMax-20) |
| [ReduceMean](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceMean) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMean-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMean-11), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMean-13), [18+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMean-18) |
| [ReduceMin](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceMin) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMin-1), [11](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMin-11), [12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMin-12), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMin-13), [18-19](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMin-18), [20+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceMin-20) |
| [ReduceProd](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceProd) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceProd-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceProd-11), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceProd-13), [18+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceProd-18) |
| [ReduceSum](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceSum) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceSum-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceSum-11) |
| [ReduceSumSquare](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReduceSumSquare) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceSumSquare-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceSumSquare-11), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceSumSquare-13), [18+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#ReduceSumSquare-18) |
| [RegexFullMatch](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RegexFullMatch) |  |
| [Relu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Relu) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Relu-6), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Relu-13), [14+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Relu-14) |
| [Reshape](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Reshape) | [5-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-5), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-13), [14-18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-14), [19-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-19), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Reshape-25) |
| [Resize](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Resize) | [10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Resize-10), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Resize-11), [13-17](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Resize-13), [18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Resize-18), [19+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Resize-19) |
| [ReverseSequence](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ReverseSequence) |  |
| [RoiAlign](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RoiAlign) |  |
| [RotaryEmbedding](https://github.com/onnx/onnx/blob/main/docs/Operators.md#RotaryEmbedding) |  |
| [Round](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Round) |  |
| [STFT](https://github.com/onnx/onnx/blob/main/docs/Operators.md#STFT) |  |
| [Scan](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Scan) |  |
| [Scatter](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Scatter) |  |
| [ScatterElements](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ScatterElements) |  |
| [ScatterND](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ScatterND) |  |
| [Selu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Selu) |  |
| [SequenceAt](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceAt) |  |
| [SequenceConstruct](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceConstruct) |  |
| [SequenceEmpty](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceEmpty) |  |
| [SequenceErase](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceErase) |  |
| [SequenceInsert](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceInsert) |  |
| [SequenceLength](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceLength) |  |
| [SequenceMap](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SequenceMap) |  |
| [Shape](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Shape) | [1-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-1), [13-14](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-13), [15-18](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-15), [19-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-19), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Shape-25) |
| [Shrink](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Shrink) |  |
| [Sigmoid](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sigmoid) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sigmoid-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sigmoid-13) |
| [Sign](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sign) |  |
| [Sin](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sin) | [7-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sin-7), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sin-22) |
| [Sinh](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sinh) |  |
| [Size](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Size) |  |
| [Slice](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Slice) | [1-9](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Slice-1), [10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Slice-10), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Slice-11), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Slice-13) |
| [Softmax](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Softmax) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Softmax-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Softmax-11), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Softmax-13) |
| [SoftmaxCrossEntropyLoss](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SoftmaxCrossEntropyLoss) |  |
| [Softplus](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Softplus) |  |
| [Softsign](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Softsign) |  |
| [SpaceToDepth](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SpaceToDepth) |  |
| [Split](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Split) | [2-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Split-2), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Split-11) |
| [SplitToSequence](https://github.com/onnx/onnx/blob/main/docs/Operators.md#SplitToSequence) |  |
| [Sqrt](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sqrt) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sqrt-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sqrt-13) |
| [Squeeze](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Squeeze) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-11), [13-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-13), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Squeeze-25) |
| [StringConcat](https://github.com/onnx/onnx/blob/main/docs/Operators.md#StringConcat) |  |
| [StringNormalizer](https://github.com/onnx/onnx/blob/main/docs/Operators.md#StringNormalizer) |  |
| [StringSplit](https://github.com/onnx/onnx/blob/main/docs/Operators.md#StringSplit) |  |
| [Sub](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sub) | [7-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sub-7), [13](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sub-13), [14+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sub-14) |
| [Sum](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Sum) | [6-7](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sum-6), [8-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sum-8), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Sum-13) |
| [Swish](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Swish) |  |
| [Tan](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Tan) | [7-21](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Tan-7), [22+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Tan-22) |
| [Tanh](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Tanh) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Tanh-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Tanh-13) |
| [TensorScatter](https://github.com/onnx/onnx/blob/main/docs/Operators.md#TensorScatter) |  |
| [TfIdfVectorizer](https://github.com/onnx/onnx/blob/main/docs/Operators.md#TfIdfVectorizer) |  |
| [ThresholdedRelu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#ThresholdedRelu) |  |
| [Tile](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Tile) | [6-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Tile-6), [13+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Tile-13) |
| [TopK](https://github.com/onnx/onnx/blob/main/docs/Operators.md#TopK) |  |
| [Transpose](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Transpose) | [1-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Transpose-1), [13-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Transpose-13), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Transpose-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Transpose-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Transpose-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Transpose-25) |
| [Trilu](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Trilu) |  |
| [Unique](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Unique) |  |
| [Unsqueeze](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Unsqueeze) | [1-10](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-1), [11-12](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-11), [13-20](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-13), [21-22](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-21), [23](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-23), [24](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-24), [25+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Unsqueeze-25) |
| [Upsample](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Upsample) | [7-8](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Upsample-7), [9](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Upsample-9) |
| [Where](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Where) |  |
| [Xor](https://github.com/onnx/onnx/blob/main/docs/Operators.md#Xor) | [7+](https://github.com/onnx/onnx/blob/main/docs/Changelog.md#Xor-7) |
`

### webgpu-operators.md

`markdown

## Operators Support Table

The following table shows ONNX
operators and the supported opset domain/versions in WebGPU EP by ONNX Runtime Web. For example,
`4-6, 8+` means ONNX Runtime Web currently support opset version 4 to 6, 8 and above.

*This file is automatically generated from the
def files via [this script](../script/generate-webgpu-operator-md.ts).
Do not modify directly.*

| Operator | Opset | Comments |
|:--------:|:-------------:|-----|
| Abs | ai.onnx(6-12,13+) |  |
| Acos | ai.onnx(7+) |  |
| Acosh | ai.onnx(9+) |  |
| Add | ai.onnx(7-12,13,14+) |  |
| ArgMax | ai.onnx(1-10,11-12,13+) |  |
| ArgMin | ai.onnx(1-10,11-12,13+) |  |
| Asin | ai.onnx(7+) |  |
| Asinh | ai.onnx(9+) |  |
| Atan | ai.onnx(7+) |  |
| Atanh | ai.onnx(9+) |  |
| Attention | com.microsoft(1+) | need implementing mask and past/present |
| AveragePool | ai.onnx(7-9,10,11-18,19+); com.ms.internal.nhwc(7-9,10,11-18,19+) | need perf optimization; need implementing activation |
| BatchNormalization | ai.onnx(7-8,9-13,14,15+); com.ms.internal.nhwc(7-8,9-13,14,15+) |  |
| BiasAdd | com.microsoft(1+) |  |
| BiasSplitGelu | com.microsoft(1+) |  |
| Cast | ai.onnx(6-8,9-12,13-18,19-20,21+) |  |
| Ceil | ai.onnx(6-12,13+) |  |
| Clip | ai.onnx(6-10,11,12,13+) |  |
| Concat | ai.onnx(1-3,4-10,11-12,13+) |  |
| Conv | ai.onnx(1-10,11+); com.ms.internal.nhwc(1-10,11+) | need perf optimization; conv3d is not supported; need implementing activation |
| ConvTranspose | ai.onnx(1-10,11+); com.ms.internal.nhwc(1-10,11+) | need perf optimization; ConvTranspose3d is not supported; need implementing activation |
| Cos | ai.onnx(7+) |  |
| Cosh | ai.onnx(9+) |  |
| CumSum | ai.onnx(11-13,14+) |  |
| DepthToSpace | ai.onnx(11-12,13+); com.ms.internal.nhwc(11-12,13+) |  |
| DequantizeLinear | ai.onnx(10-12,13-18,19-20,21+) |  |
| Div | ai.onnx(7-12,13,14+) |  |
| Einsum | ai.onnx(12+) |  |
| Elu | ai.onnx(6+) |  |
| Equal | ai.onnx(7-10,11-12,13-18,19+) |  |
| Erf | ai.onnx(9-12,13+) |  |
| Exp | ai.onnx(6-12,13+) |  |
| Expand | ai.onnx(8-12,13+) |  |
| FastGelu | com.microsoft(1+) |  |
| Flatten | ai.onnx(1-8,9-10,11-12,13-20,21+) |  |
| Floor | ai.onnx(6-12,13+) |  |
| FusedConv | com.microsoft(1+) |  |
| Gather | ai.onnx(1-10,11-12,13+) |  |
| GatherBlockQuantized | com.microsoft(1+) |  |
| GatherElements | ai.onnx(11-12,13+) |  |
| GatherND | ai.onnx(11,12,13+) |  |
| Gelu | ai.onnx(20+); com.microsoft(1+) |  |
| Gemm | ai.onnx(7-8,9-10,11-12,13+) |  |
| GlobalAveragePool | ai.onnx(1+); com.ms.internal.nhwc(1+) |  |
| GlobalMaxPool | ai.onnx(1+); com.ms.internal.nhwc(1+) |  |
| Greater | ai.onnx(7-8,9-12,13+) |  |
| GreaterOrEqual | ai.onnx(12-15,16+) |  |
| GridSample | ai.onnx(16-19); com.ms.internal.nhwc(16-19) |  |
| GroupQueryAttention | com.microsoft(1+) |  |
| HardSigmoid | ai.onnx(6+) |  |
| If | ai.onnx(1-10,11-12,13-18,19-20,21+) |  |
| InstanceNormalization | ai.onnx(6+); com.ms.internal.nhwc(6+) |  |
| LayerNormalization | ai.onnx(1-16,17+) |  |
| LeakyRelu | ai.onnx(6-15,16+) |  |
| Less | ai.onnx(7-8,9-12,13+) |  |
| LessOrEqual | ai.onnx(12-15,16+) |  |
| Log | ai.onnx(6-12,13+) |  |
| MatMul | ai.onnx(1-12,13+) |  |
| MatMulNBits | com.microsoft(1+) |  |
| MaxPool | ai.onnx(1-7,8-9,10,11,12+); com.ms.internal.nhwc(1-7,8-9,10,11,12+) | need perf optimization; need implementing activation |
| MemcpyFromHost | ai.onnx(1+) |  |
| MemcpyToHost | ai.onnx(1+) |  |
| Mul | ai.onnx(7-12,13,14+) |  |
| MultiHeadAttention | com.microsoft(1+) | need implementing mask and past/present |
| Neg | ai.onnx(6-12,13+) |  |
| Not | ai.onnx(1+) |  |
| Pad | ai.onnx(2-10,11-12,13-17,18,19-20,21+) |  |
| Pow | ai.onnx(7-11,12,13-14,15+) |  |
| QuickGelu | com.microsoft(1+) |  |
| Range | ai.onnx(11+) |  |
| Reciprocal | ai.onnx(6-12,13+) |  |
| ReduceL1 | ai.onnx(1-10,11-12,13-17,18+) |  |
| ReduceL2 | ai.onnx(1-10,11-12,13-17,18+) |  |
| ReduceLogSum | ai.onnx(1-10,11-12,13-17,18+) |  |
| ReduceLogSumExp | ai.onnx(1-10,11-12,13-17,18+) |  |
| ReduceMax | ai.onnx(1-10,11,12,13-17,18-19,20+) |  |
| ReduceMean | ai.onnx(1-10,11-12,13-17,18+) |  |
| ReduceMin | ai.onnx(1-10,11,12,13-17,18-19,20+) |  |
| ReduceProd | ai.onnx(1-10,11-12,13-17,18+) |  |
| ReduceSum | ai.onnx(1-10,11-12,13+) |  |
| ReduceSumSquare | ai.onnx(1-10,11-12,13-17,18+) |  |
| Relu | ai.onnx(6-12,13,14+) |  |
| Reshape | ai.onnx(5-12,13,14-18,19-20,21+) | no GPU kernel |
| Resize | ai.onnx(10,11-12,13-17,18,19+); com.ms.internal.nhwc(10,11-12,13-17,18,19+) | CoordinateTransformMode align_corners is not supported with downsampling |
| RotaryEmbedding | com.microsoft(1+) |  |
| ScatterND | ai.onnx(11-12,13-15,16-17,18+) |  |
| Shape | ai.onnx(1-12,13-14,15-18,19-20,21+) | no GPU kernel; an ORT warning is generated - need to fix |
| Sigmoid | ai.onnx(6-12,13+) |  |
| SimplifiedLayerNormalization | ai.onnx(1+) |  |
| Sin | ai.onnx(7+) |  |
| Sinh | ai.onnx(9+) |  |
| SkipLayerNormalization | com.microsoft(1+) |  |
| SkipSimplifiedLayerNormalization | com.microsoft(1+) |  |
| Slice | ai.onnx(1-9,10,11-12,13+) |  |
| Softmax | ai.onnx(1-10,11-12,13+) |  |
| Split | ai.onnx(1,2-10,11-12,13-17,18+) |  |
| Sqrt | ai.onnx(6-12,13+) |  |
| Squeeze | ai.onnx(1-10,11-12,13-20,21+) |  |
| Sub | ai.onnx(7-12,13,14+) |  |
| Tan | ai.onnx(7+) |  |
| Tanh | ai.onnx(6-12,13+) |  |
| ThresholdedRelu | ai.onnx(10+) |  |
| Tile | ai.onnx(6-12,13+) |  |
| Transpose | ai.onnx(1-12,13-20,21+) | need perf optimization |
| Unsqueeze | ai.onnx(1-10,11-12,13-20,21+) |  |
| Where | ai.onnx(9-15,16+) |  |
`

### webnn-operators.md

`markdown

## Operators Support Table

The following table shows ONNX
operators and the supported opset domain/versions in **WebNN EP** by ONNX Runtime Web. For example,
`7-12, 13+` means ONNX Runtime Web currently supports opset version 7 to 12, 13 and above.

(**Note**: ONNX Runtime only *guarantees* support for models stamped with opset version 7 or above for opset domain 'ai.onnx'.)

The [WebNN API](https://webmachinelearning.github.io/webnn) is available in the latest versions of Chrome and Edge on Windows,
Linux, macOS, Android, and ChromeOS behind an <i>"Enables WebNN API"</i> flag. The operator support status may vary across these
platforms. Check the [WebNN status](https://webmachinelearning.github.io/webnn-status/) for the latest implementation details.

| Operator | Opset | WebNN API | Comments |
|:------:|:------:|:------:|:------|
| Abs | ai.onnx(7-12, 13+) | abs | |
| Add | ai.onnx(7-12, 13, 14+) | add | |
| And | ai.onnx(7+) | logicalAnd | |
| ArgMax | ai.onnx(7-10, 11, 12, 13+) | argMax | |
| ArgMin | ai.onnx(7-10, 11, 12, 13+) | argMin | |
| AveragePool | ai.onnx(7-9, 10, 11, 12-18, 19+) | averagePool2d | Only supports 4-D input, 2-D 'kernel_shape' |
| BatchNormalization | ai.onnx(7-8, 9-13, 14, 15+) | batchNormalization | Only supports 'training_mode' value is 0, one output |
| Cast | ai.onnx(7-8, 9-12, 13-18, 19-20, 21+) | cast | |
| Ceil | ai.onnx(7-12, 13+) | ceil | |
| Clip | ai.onnx(7-10, 11, 12, 13+) | clamp | |
| Concat | ai.onnx(7-10, 11-12, 13+) | concat | |
| Conv | ai.onnx(7-10, 11+) | conv2d | Only supports 3-D or 4-D input and 'W' (weight) |
| ConvInteger | ai.onnx(10+) | cast, conv2d, dequantizeLinear | Only supports 3-D or 4-D input and 'W' (weight) |
| ConvTranspose | ai.onnx(7-10, 11+) | convTranspose2d | Only supports 3-D or 4-D input and 'W' (weight) |
| Cos | ai.onnx(7+) | cos | |
| CumSum | ai.onnx(11-13, 14+) | cumulativeSum | 'axis' input should be a constant |
| Div | ai.onnx(7-12, 13, 14+) | div | |
| DepthToSpace | ai.onnx(7-10, 11-12, 13+) | reshape, transpose | |
| DequantizeLinear | ai.onnx(10-12, 13-18, 19-20, 21-22, 23+) | dequantizeLinear, reshape | |
| Dropout | ai.onnx(7-9, 10-11, 12, 13-21, 22+) | identity | Only supports test mode |
| DynamicQuantizeLinear | ai.onnx(11+) | cast, clamp, div, div, max, min, quantizeLinear, reduceMax, reduceMin, reshape, roundEven, sub | |
| Einsum | ai.onnx(12+) | reshape, transpose, matmul, reduceSum, mul, triangular | |
| Elu | ai.onnx(7+) | elu | |
| Equal | ai.onnx(7-10, 11-12, 13-18, 19+) | equal | |
| Erf | ai.onnx(7-9, 10-12, 13+) | erf | |
| Exp | ai.onnx(7-12, 13+) | exp | |
| Expand | ai.onnx(8-12, 13+) | expand | 'shape' input should be a constant |
| Flatten | ai.onnx(7-8, 9-10, 11-12, 13-20, 21+) | reshape | |
| Floor | ai.onnx(7-12, 13+) | floor | |
| Gather | ai.onnx(7-10, 11-12, 13+) | gather | |
| GatherBlockQuantized | com.microsoft(1+) | dequantizeLinear, gather | |
| GatherElements | ai.onnx(11-12, 13+) | gatherElements | |
| GatherND | ai.onnx(11, 12, 13+) | gatherND | Only supports 'batch_dims' == 0 |
| Gelu | ai.onnx(20+) | gelu | |
| Gemm | ai.onnx(7-8, 9-10, 11-12, 13+) | gemm | |
| GlobalAveragePool | ai.onnx(7+) | averagePool2d | Only supports 4-D input |
| GlobalMaxPool | ai.onnx(7+) | maxPool2d | Only supports 4-D input |
| GlobalLpPool| ai.onnx(7+) | l2Pool2d | Only supports 4-D input, 'p' value is 2 |
| Greater | ai.onnx(7-8, 9-12, 13+) | greater | |
| GreaterOrEqual | ai.onnx(12-15, 16+) | greaterOrEqual | |
| GroupQueryAttention | com.microsoft(1+) | add, cast, concat, constant, cumulativeSum, div, expand, lesser, matmul, reshape, scatterND, softmax, transpose, where | Only supports input total_sequence_length is constant and past_sequence_length of past kv equals to present_sequence_length of present kv. |
| GRU | ai.onnx(7-13, 14-21, 22+) | gru | Only supports 'layout' == 0. 'clip' is not supported. The activation functions in 'activations' must be one of 'Relu', 'Tanh', 'Sigmoid'. Forward and backward activations must be the same if bidirectional. 'sequence_lens' if present should be constant with values equal to the first dimension length of input 'X' |
| HardSigmoid | ai.onnx(7+) | hardSigmoid | |
| HardSwish | ai.onnx(14+) | hardSwish | |
| Identity | ai.onnx(7-13, 14-15, 16-18, 19-20, 21+) | identity | |
| InstanceNormalization | ai.onnx(7+) | instanceNormalization | |
| IsNaN | ai.onnx(9-12, 13-19, 20+) | isNaN | |
| IsInf | ai.onnx(10-19, 20+) | isInfinite, equal, greater | |
| LayerNormalization | ai.onnx(7-16, 17+) | layerNormalization | |
| LeakyRelu | ai.onnx(7-15, 16+) | leakyRelu | |
| Less | ai.onnx(7-8, 9-12, 13+) | lesser | |
| LessOrEqual | ai.onnx(12-15, 16+) | lesserOrEqual | |
| Log | ai.onnx(7-12, 13+) | log | |
| LpPool | ai.onnx(7-10, 11-17, 18+) | l2Pool2d | Only supports 4-D input, 2-D 'kernel_shape', 'p' value is 2 |
| LRN | ai.onnx(7-12, 13+) | pad, averagePool2d, transpose, add, mul, pow, div | |
| LSTM | ai.onnx(7-13, 14-21, 22+) | lstm | Only supports 'layout' == 0, 'input_forget' == 0. 'clip' is not supported. The activation functions in 'activations' must be one of 'Relu', 'Tanh', 'Sigmoid'. Forward and backward activations must be the same if bidirectional. 'sequence_lens' if present should be constant with values equal to the first dimension length of input 'X' |
| MatMul | ai.onnx(7-8, 9-12, 13+) | matmul | |
| MatMulInteger | ai.onnx(10+) | cast, dequantizeLinear, matmul | |
| MatMulNBits | com.microsoft(1+) | add, dequantizeLinear, matmul, reshape, transpose | Inputs 'B' and 'zero_points' (if present) should be constants, input 'g_idx' is not supported, only bits=4 is supported |
| Max | ai.onnx(7, 8-11, 12, 13+) | max | |
| MaxPool | ai.onnx(7, 8-9, 10, 11, 12+) | maxPool2d | Only supports 4-D input, 2-D 'kernel_shape', 'storage_order' != 1, one output |
| Min | ai.onnx(7, 8-11, 12, 13+) | min | |
| Mul | ai.onnx(7-12, 13, 14+) | mul | |
| MultiHeadAttention | com.microsoft(1+) | add, cast, concat, constant, div, matmul, reshape, softmax, transpose | Does not support inputs bias, key_padding_mask, past_sequence_length, or cache_indirection. Does not support output qk |
| Neg | ai.onnx(7-12, 13+) | neg | |
| Not | ai.onnx(7+) | logicalNot | |
| Or | ai.onnx(7+) | logicalOr | |
| Pad | ai.onnx(7-10, 11-12, 13-17, 18, 19-20, 21+) | pad | modes == 'wrap' is not supported |
| Pow | ai.onnx(7-11, 12, 13-14, 15+) | pow | |
| PRelu | ai.onnx(7-8, 9-15, 16+) | prelu | |
| QuantizeLinear | ai.onnx(10-12, 13-18, 19-20, 21-22, 23+) | quantizeLinear, reshape | |
| Reciprocal | ai.onnx(7-12, 13+) | reciprocal | |
| Round | ai.onnx(11-21, 22+) | roundEven | |
| ReduceL1 | ai.onnx(7-10, 11-12, 13-17, 18+) | reduceL1 | Input 'axes' if present should be a constant |
| ReduceL2 | ai.onnx(7-10, 11-12, 13-17, 18+) | reduceL2 | Input 'axes' if present should be a constant |
| ReduceLogSum| ai.onnx(7-10, 11-12, 13-17, 18+) | reduceLogSum | Input 'axes' if present should be a constant |
| ReduceLogSumExp | ai.onnx(7-10, 11-12, 13-17, 18+) | reduceLogSumExp | Input 'axes' if present should be a constant |
| ReduceMax | ai.onnx(7-10, 11, 12, 13-17, 18-19, 20+) | reduceMax | Input 'axes' if present should be a constant |
| ReduceMean | ai.onnx(7-10, 11-12, 13-17, 18+) | reduceMean | Input 'axes' if present should be a constant |
| ReduceMin | ai.onnx(7-10, 11, 12, 13-17, 18-19, 20+) | reduceMin | Input 'axes' if present should be a constant |
| ReduceProd | ai.onnx(7-10, 11-12, 13-17, 18+) | reduceProduct | Input 'axes' if present should be a constant |
| ReduceSum | ai.onnx(7-10, 11-12, 13+) | reduceSum | Input 'axes' if present should be a constant |
| ReduceSumSquare | ai.onnx(7-10, 11-12, 13-17, 18+) | reduceSumSquare | Input 'axes' if present should be a constant |
| Relu | ai.onnx(7-12, 13, 14+) | relu | |
| Reshape | ai.onnx(7-12, 13, 14-18, 19-20, 21+) | reshape | Input 'shape' should be a constant, 0 dimension value in 'shape' is not supported |
| Resize | ai.onnx(11-12, 13-17, 18, 19+) | resample2d | Only supports 4-D input, antialias == 0, exclude_outside == 0, keep_aspect_ratio_policy == 'stretch', 'linear' and 'nearest' modes, input 'scales' and 'sizes' if present must be a constant |
| RotaryEmbedding | ai.onnx(23+), com.microsoft(1+) | add, concat, gather, mul, reshape, slice, split | |
| ScatterElements | ai.onnx(11-12, 13-15, 16-17, 18+) | scatterElements | Only supports 'reduction' == 'none' |
| ScatterND | ai.onnx(11-12, 13-15, 16-17, 18+) | scatterND | Only supports 'reduction' == 'none' |
| Shape | ai.onnx(7-12, 13-14, 15-18, 19-20, 21+) | slice | |
| SimplifiedLayerNormalization | ai.onnx(1+) | pow, reduceMean, add, sqrt, div, mul | |
| Sigmoid | ai.onnx(7-12, 13+) | sigmoid | |
| Sign | ai.onnx(9-12, 13+) | sign | |
| SkipSimplifiedLayerNormalization | com.microsoft(1+) | pow, reduceMean, add, sqrt, div, mul | |
| Softplus | ai.onnx(7+) | softplus | |
| Softsign | ai.onnx(7+) | softsign | |
| Sin | ai.onnx(7+) | sin | |
| Slice | ai.onnx(7-9, 10, 11-12, 13+) | slice, reverse | Input 'starts', 'ends', 'axes', and 'steps' if present must be a constant |
| Softmax | ai.onnx(7-10, 11-12, 13+) | softmax | |
| Split | ai.onnx(7-10, 11-12, 13-17, 18+) | split | Input 'split' if present should be a constant |
| Sqrt | ai.onnx(7-12, 13+) | sqrt | |
| Squeeze | ai.onnx(7-10, 11-12, 13-20, 21+) | reshape | Input 'axes' if present should be a constant |
| Sub | ai.onnx(7-12, 13, 14+) | sub | |
| Tan | ai.onnx(7+) | tan | |
| Tanh | ai.onnx(7-12, 13+) | tanh | |
| Tile | ai.onnx(7-12, 13+) | tile | Input 'repeats' should be a constant |
| Transpose | ai.onnx(7-12, 13-20, 21+) | transpose | |
| Trilu | ai.onnx(14+) | triangular | Input 'k' (option 'diagonal' for WebNN) if present should be a constant |
| Unsqueeze | ai.onnx(7-10, 11-12, 13-20, 21+) | reshape | |
| Where | ai.onnx(7-8, 9-15, 16+) | where | |
| Xor | ai.onnx(7+) | logicalXor | |
`

### README.md

`markdown

# ORT Format File

This directory contains [the generated ts file](ort-generated.ts) necessary to support the ORT file format. The file is generated from [the ORT file format schema](https://github.com/microsoft/onnxruntime/blob/main/onnxruntime/core/flatbuffers/schema/ort.fbs). Please do not directly modify [the generated ts header file](ort-generated.ts).

[The ORT file format schema](https://github.com/microsoft/onnxruntime/blob/main/onnxruntime/core/flatbuffers/schema/ort.fbs) uses [FlatBuffers](https://github.com/google/flatbuffers) serialization library. To update [its generated ts file](ort-generated.ts),

1. Download or locate the [ort.fbs](https://github.com/microsoft/onnxruntime/blob/main/onnxruntime/core/flatbuffers/schema/ort.fbs) file.
2. Download FlatBuffers compiler: Download the latest flatc tool (Windows.flatc.binary.zip) from [Flatbuffers Release Page](https://github.com/google/flatbuffers/releases). Unzip and run

`> flatc.exe --ts ort.fbs`

copy the generated folder `onnxruntime` to `js/web/lib/onnxjs/ort-schema/flatbuffers/` directory.

Update ort-generated.ts to re-export from the generated file fbs.ts under the onnxruntime directory.
`

### README.md

`markdown

# ONNX protobuf

This directory contains generated protobuf definition for onnx:

- onnx.js
- onnx.d.ts

These files are generated from [a fork of onnx-proto](https://github.com/fs-eire/onnx-proto/tree/update-v9).

The ONNX protobuf uses protobufjs@7.2.4, which depends on long@5.2.3, the version contains 2 bugs:

- type export does not work with commonjs. described in <https://github.com/dcodeIO/long.js/pull/124>. added a "postinstall" script to fix.
- in the generated typescript declaration file 'onnx.d.ts', the following line:

  ```ts
  import Long = require('long');
  ```

  need to be replaced to fix type import error:

  ```ts
  import Long from 'long';
  ```

  this replacement is done and code format is also applied to file 'onnx.d.ts'.
`

### README.md

`markdown

# Platform.js v1.3.5

A platform detection library that works on nearly all JavaScript platforms.

## Disclaimer

Platform.js is for informational purposes only & **not** intended as a substitution for feature detection/inference checks.

## Documentation

- [doc/README.md](https://github.com/bestiejs/platform.js/blob/master/doc/README.md#readme)
- [wiki/Changelog](https://github.com/bestiejs/platform.js/wiki/Changelog)
- [wiki/Roadmap](https://github.com/bestiejs/platform.js/wiki/Roadmap)
- [platform.js demo](https://bestiejs.github.io/platform.js/) (See also [whatsmyua.info](https://www.whatsmyua.info/) for comparisons between platform.js and other platform detection libraries)

## Installation

In a browser:

```html
<script src="platform.js"></script>
```

In an AMD loader:

```js
require(['platform'], function(platform) {/*â€¦*/});
```

Using npm:

```shell
npm i --save platform
```

In Node.js:

```js
var platform = require('platform');
```

Usage example:

```js
// on IE10 x86 platform preview running in IE7 compatibility mode on Windows 7 64 bit edition
platform.name; // 'IE'
platform.version; // '10.0'
platform.layout; // 'Trident'
platform.os; // 'Windows Server 2008 R2 / 7 x64'
platform.description; // 'IE 10.0 x86 (platform preview; running in IE 7 mode) on Windows Server 2008 R2 / 7 x64'

// or on an iPad
platform.name; // 'Safari'
platform.version; // '5.1'
platform.product; // 'iPad'
platform.manufacturer; // 'Apple'
platform.layout; // 'WebKit'
platform.os; // 'iOS 5.0'
platform.description; // 'Safari 5.1 on Apple iPad (iOS 5.0)'

// or parsing a given UA string
var info = platform.parse('Mozilla/5.0 (Macintosh; Intel Mac OS X 10.7.2; en; rv:2.0) Gecko/20100101 Firefox/4.0 Opera 11.52');
info.name; // 'Opera'
info.version; // '11.52'
info.layout; // 'Presto'
info.os; // 'Mac OS X 10.7.2'
info.description; // 'Opera 11.52 (identifying as Firefox 4.0) on Mac OS X 10.7.2'
```

## Support

Tested in Chrome 82-83, Firefox 77-78, IE 11, Edge 82-83, Safari 12-13, Node.js 4-14, & PhantomJS 2.1.1.

## BestieJS

Platform.js is part of the BestieJS *â€œBest in Classâ€‌* module collection. This means we promote solid browser/environment support, ES5+ precedents, unit testing, & plenty of documentation.
`

### README.md

`markdown
<h1><p align="center"><img alt="protobuf.js" src="https://github.com/protobufjs/protobuf.js/raw/master/pbjs.svg" height="100" /><br/>protobuf.js</p></h1>
<p align="center">
  <a href="https://github.com/protobufjs/protobuf.js/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/protobufjs/protobuf.js/test.yml?branch=master&label=build&logo=github" alt=""></a>
  <a href="https://github.com/protobufjs/protobuf.js/actions/workflows/release.yaml"><img src="https://img.shields.io/github/actions/workflow/status/protobufjs/protobuf.js/release.yaml?branch=master&label=release&logo=github" alt=""></a>
  <a href="https://npmjs.org/package/protobufjs"><img src="https://img.shields.io/npm/v/protobufjs.svg?logo=npm" alt=""></a>
  <a href="https://npmjs.org/package/protobufjs"><img src="https://img.shields.io/npm/dm/protobufjs.svg?label=downloads&logo=npm" alt=""></a>
  <a href="https://www.jsdelivr.com/package/npm/protobufjs"><img src="https://img.shields.io/jsdelivr/npm/hm/protobufjs?label=requests&logo=jsdelivr" alt=""></a>
</p>

**Protocol Buffers** are a language-neutral, platform-neutral, extensible way of serializing structured data for use in communications protocols, data storage, and more, originally designed at Google ([see](https://protobuf.dev/)).

**protobuf.js** is a pure JavaScript implementation with [TypeScript](https://www.typescriptlang.org) support for [Node.js](https://nodejs.org) and the browser. It's easy to use, does not sacrifice on performance, has good conformance and works out of the box with [.proto](https://protobuf.dev/programming-guides/proto3/) files!

Contents
--------

- [Installation](#installation)<br />
  How to include protobuf.js in your project.

- [Usage](#usage)<br />
  A brief introduction to using the toolset.

  - [Valid Message](#valid-message)
  - [Toolset](#toolset)<br />

- [Examples](#examples)<br />
  A few examples to get you started.

  - [Using .proto files](#using-proto-files)
  - [Using JSON descriptors](#using-json-descriptors)
  - [Using reflection only](#using-reflection-only)
  - [Using custom classes](#using-custom-classes)
  - [Using services](#using-services)
  - [Usage with TypeScript](#usage-with-typescript)<br />

- [Additional documentation](#additional-documentation)<br />
  A list of available documentation resources.

- [Performance](#performance)<br />
  A few internals and a benchmark on performance.

- [Compatibility](#compatibility)<br />
  Notes on compatibility regarding browsers and optional libraries.

- [Building](#building)<br />
  How to build the library and its components yourself.

Installation
---------------

### Node.js

```sh
npm install protobufjs --save
```

```js
// Static code + Reflection + .proto parser
var protobuf = require("protobufjs");

// Static code + Reflection
var protobuf = require("protobufjs/light");

// Static code only
var protobuf = require("protobufjs/minimal");
```

The optional [command line utility](./cli/) to generate static code and reflection bundles lives in the `protobufjs-cli` package and can be installed separately:

```sh
npm install protobufjs-cli --save-dev
```

### Browsers

Pick the variant matching your needs and replace the version tag with the exact [release](https://github.com/protobufjs/protobuf.js/tags) your project depends upon. For example, to use the minified full variant:

```html
<script src="//cdn.jsdelivr.net/npm/protobufjs@7.X.X/dist/protobuf.min.js"></script>
```

| Distribution | Location
|--------------|--------------------------------------------------------
| Full         | <https://cdn.jsdelivr.net/npm/protobufjs/dist/>
| Light        | <https://cdn.jsdelivr.net/npm/protobufjs/dist/light/>
| Minimal      | <https://cdn.jsdelivr.net/npm/protobufjs/dist/minimal/>

All variants support CommonJS and AMD loaders and export globally as `window.protobuf`.

Usage
-----

Because JavaScript is a dynamically typed language, protobuf.js utilizes the concept of a **valid message** in order to provide the best possible [performance](#performance) (and, as a side product, proper typings):

### Valid message

> A valid message is an object (1) not missing any required fields and (2) exclusively composed of JS types understood by the wire format writer.

There are two possible types of valid messages and the encoder is able to work with both of these for convenience:

- **Message instances** (explicit instances of message classes with default values on their prototype) naturally satisfy the requirements of a valid message and
- **Plain JavaScript objects** that just so happen to be composed in a way satisfying the requirements of a valid message as well.

In a nutshell, the wire format writer understands the following types:

| Field type | Expected JS type (create, encode) | Conversion (fromObject)
|------------|-----------------------------------|------------------------
| s-/u-/int32<br />s-/fixed32 | `number` (32 bit integer) | <code>value &#124; 0</code> if signed<br />`value >>> 0` if unsigned
| s-/u-/int64<br />s-/fixed64 | `Long`-like (optimal)<br />`number` (53 bit integer) | `Long.fromValue(value)` with long.js<br />`parseInt(value, 10)` otherwise
| float<br />double | `number` | `Number(value)`
| bool | `boolean` | `Boolean(value)`
| string | `string` | `String(value)`
| bytes | `Uint8Array` (optimal)<br />`Buffer` (optimal under node)<br />`Array.<number>` (8 bit integers) | `base64.decode(value)` if a `string`<br />`Object` with non-zero `.length` is assumed to be buffer-like
| enum | `number` (32 bit integer) | Looks up the numeric id if a `string`
| message | Valid message | `Message.fromObject(value)`
| repeated T | `Array<T>` | Copy
| map<K, V> | `Object<K,V>` | Copy

- Explicit `undefined` and `null` are considered as not set if the field is optional.
- Maps are objects where the key is the string representation of the respective value or an 8 characters long hash string for `Long`-likes.

### Toolset

With that in mind and again for performance reasons, each message class provides a distinct set of methods with each method doing just one thing. This avoids unnecessary assertions / redundant operations where performance is a concern but also forces a user to perform verification (of plain JavaScript objects that *might* just so happen to be a valid message) explicitly where necessary - for example when dealing with user input.

**Note** that `Message` below refers to any message class.

- **Message.verify**(message: `Object`): `null|string`<br />
  verifies that a **plain JavaScript object** satisfies the requirements of a valid message and thus can be encoded without issues. Instead of throwing, it returns the error message as a string, if any.

  ```js
  var payload = "invalid (not an object)";
  var err = AwesomeMessage.verify(payload);
  if (err)
    throw Error(err);
  ```

- **Message.encode**(message: `Message|Object` [, writer: `Writer`]): `Writer`<br />
  encodes a **message instance** or valid **plain JavaScript object**. This method does not implicitly verify the message and it's up to the user to make sure that the payload is a valid message.

  ```js
  var buffer = AwesomeMessage.encode(message).finish();
  ```

- **Message.encodeDelimited**(message: `Message|Object` [, writer: `Writer`]): `Writer`<br />
  works like `Message.encode` but additionally prepends the length of the message as a varint.

- **Message.decode**(reader: `Reader|Uint8Array`): `Message`<br />
  decodes a buffer to a **message instance**. If required fields are missing, it throws a `util.ProtocolError` with an `instance` property set to the so far decoded message. If the wire format is invalid, it throws an `Error`.

  ```js
  try {
    var decodedMessage = AwesomeMessage.decode(buffer);
  } catch (e) {
      if (e instanceof protobuf.util.ProtocolError) {
        // e.instance holds the so far decoded message with missing required fields
      } else {
        // wire format is invalid
      }
  }
  ```

- **Message.decodeDelimited**(reader: `Reader|Uint8Array`): `Message`<br />
  works like `Message.decode` but additionally reads the length of the message prepended as a varint.

- **Message.create**(properties: `Object`): `Message`<br />
  creates a new **message instance** from a set of properties that satisfy the requirements of a valid message. Where applicable, it is recommended to prefer `Message.create` over `Message.fromObject` because it doesn't perform possibly redundant conversion.

  ```js
  var message = AwesomeMessage.create({ awesomeField: "AwesomeString" });
  ```

- **Message.fromObject**(object: `Object`): `Message`<br />
  converts any non-valid **plain JavaScript object** to a **message instance** using the conversion steps outlined within the table above.

  ```js
  var message = AwesomeMessage.fromObject({ awesomeField: 42 });
  // converts awesomeField to a string
  ```

- **Message.toObject**(message: `Message` [, options: `ConversionOptions`]): `Object`<br />
  converts a **message instance** to an arbitrary **plain JavaScript object** for interoperability with other libraries or storage. The resulting plain JavaScript object *might* still satisfy the requirements of a valid message depending on the actual conversion options specified, but most of the time it does not.

  ```js
  var object = AwesomeMessage.toObject(message, {
    enums: String,  // enums as string names
    longs: String,  // longs as strings (or BigInt for bigint values)
    bytes: String,  // bytes as base64 encoded strings
    defaults: true, // includes default values
    arrays: true,   // populates empty arrays (repeated fields) even if defaults=false
    objects: true,  // populates empty objects (map fields) even if defaults=false
    oneofs: true    // includes virtual oneof fields set to the present field's name
  });
  ```

For reference, the following diagram aims to display relationships between the different methods and the concept of a valid message:

<p align="center"><img alt="Toolset Diagram" src="https://protobufjs.github.io/protobuf.js/toolset.svg" /></p>

> In other words: `verify` indicates that calling `create` or `encode` directly on the plain object will [result in a valid message respectively] succeed. `fromObject`, on the other hand, does conversion from a broader range of plain objects to create valid messages. ([ref](https://github.com/protobufjs/protobuf.js/issues/748#issuecomment-291925749))

Examples
--------

### Using .proto files

It is possible to load existing .proto files using the full library, which parses and compiles the definitions to ready to use (reflection-based) message classes:

```protobuf
// awesome.proto
package awesomepackage;
syntax = "proto3";

message AwesomeMessage {
    string awesome_field = 1; // becomes awesomeField
}
```

```js
protobuf.load("awesome.proto", function(err, root) {
    if (err)
        throw err;

    // Obtain a message type
    var AwesomeMessage = root.lookupType("awesomepackage.AwesomeMessage");

    // Exemplary payload
    var payload = { awesomeField: "AwesomeString" };

    // Verify the payload if necessary (i.e. when possibly incomplete or invalid)
    var errMsg = AwesomeMessage.verify(payload);
    if (errMsg)
        throw Error(errMsg);

    // Create a new message
    var message = AwesomeMessage.create(payload); // or use .fromObject if conversion is necessary

    // Encode a message to an Uint8Array (browser) or Buffer (node)
    var buffer = AwesomeMessage.encode(message).finish();
    // ... do something with buffer

    // Decode an Uint8Array (browser) or Buffer (node) to a message
    var message = AwesomeMessage.decode(buffer);
    // ... do something with message

    // If the application uses length-delimited buffers, there is also encodeDelimited and decodeDelimited.

    // Maybe convert the message back to a plain object
    var object = AwesomeMessage.toObject(message, {
        longs: String,
        enums: String,
        bytes: String,
        // see ConversionOptions
    });
});
```

Additionally, promise syntax can be used by omitting the callback, if preferred:

```js
protobuf.load("awesome.proto")
    .then(function(root) {
       ...
    });
```

### Using JSON descriptors

The library utilizes JSON descriptors that are equivalent to a .proto definition. For example, the following is identical to the .proto definition seen above:

```json
// awesome.json
{
  "nested": {
    "awesomepackage": {
      "nested": {
        "AwesomeMessage": {
          "fields": {
            "awesomeField": {
              "type": "string",
              "id": 1
            }
          }
        }
      }
    }
  }
}
```

JSON descriptors closely resemble the internal reflection structure:

| Type (T)           | Extends            | Type-specific properties
|--------------------|--------------------|-------------------------
| *ReflectionObject* |                    | options
| *Namespace*        | *ReflectionObject* | nested
| Root               | *Namespace*        | **nested**
| Type               | *Namespace*        | **fields**
| Enum               | *ReflectionObject* | **values**
| Field              | *ReflectionObject* | rule, **type**, **id**
| MapField           | Field              | **keyType**
| OneOf              | *ReflectionObject* | **oneof** (array of field names)
| Service            | *Namespace*        | **methods**
| Method             | *ReflectionObject* | type, **requestType**, **responseType**, requestStream, responseStream

- **Bold properties** are required. *Italic types* are abstract.
- `T.fromJSON(name, json)` creates the respective reflection object from a JSON descriptor
- `T#toJSON()` creates a JSON descriptor from the respective reflection object (its name is used as the key within the parent)

Exclusively using JSON descriptors instead of .proto files enables the use of just the light library (the parser isn't required in this case).

A JSON descriptor can either be loaded the usual way:

```js
protobuf.load("awesome.json", function(err, root) {
    if (err) throw err;

    // Continue at "Obtain a message type" above
});
```

Or it can be loaded inline:

```js
var jsonDescriptor = require("./awesome.json"); // exemplary for node

var root = protobuf.Root.fromJSON(jsonDescriptor);

// Continue at "Obtain a message type" above
```

### Using reflection only

Both the full and the light library include full reflection support. One could, for example, define the .proto definitions seen in the examples above using just reflection:

```js
...
var Root  = protobuf.Root,
    Type  = protobuf.Type,
    Field = protobuf.Field;

var AwesomeMessage = new Type("AwesomeMessage").add(new Field("awesomeField", 1, "string"));

var root = new Root().define("awesomepackage").add(AwesomeMessage);

// Continue at "Create a new message" above
...
```

Detailed information on the reflection structure is available within the [API documentation](#additional-documentation).

### Using custom classes

Message classes can also be extended with custom functionality and it is also possible to register a custom constructor with a reflected message type:

```js
...

// Define a custom constructor
function AwesomeMessage(properties) {
    // custom initialization code
    ...
}

// Register the custom constructor with its reflected type (*)
root.lookupType("awesomepackage.AwesomeMessage").ctor = AwesomeMessage;

// Define custom functionality
AwesomeMessage.customStaticMethod = function() { ... };
AwesomeMessage.prototype.customInstanceMethod = function() { ... };

// Continue at "Create a new message" above
```

(*) Besides referencing its reflected type through `AwesomeMessage.$type` and `AwesomeMesage#$type`, the respective custom class is automatically populated with:

- `AwesomeMessage.create`
- `AwesomeMessage.encode` and `AwesomeMessage.encodeDelimited`
- `AwesomeMessage.decode` and `AwesomeMessage.decodeDelimited`
- `AwesomeMessage.verify`
- `AwesomeMessage.fromObject`, `AwesomeMessage.toObject` and `AwesomeMessage#toJSON`

Afterwards, decoded messages of this type are `instanceof AwesomeMessage`.

Alternatively, it is also possible to reuse and extend the internal constructor if custom initialization code is not required:

```js
...

// Reuse the internal constructor
var AwesomeMessage = root.lookupType("awesomepackage.AwesomeMessage").ctor;

// Define custom functionality
AwesomeMessage.customStaticMethod = function() { ... };
AwesomeMessage.prototype.customInstanceMethod = function() { ... };

// Continue at "Create a new message" above
```

### Using services

The library also supports consuming services but it doesn't make any assumptions about the actual transport channel. Instead, a user must provide a suitable RPC implementation, which is an asynchronous function that takes the reflected service method, the binary request and a node-style callback as its parameters:

```js
function rpcImpl(method, requestData, callback) {
    // perform the request using an HTTP request or a WebSocket for example
    var responseData = ...;
    // and call the callback with the binary response afterwards:
    callback(null, responseData);
}
```

Below is a working example with a typescript implementation using grpc npm package.

```ts
const grpc = require('grpc')

const Client = grpc.makeGenericClientConstructor({})
const client = new Client(
  grpcServerUrl,
  grpc.credentials.createInsecure()
)

const rpcImpl = function(method, requestData, callback) {
  client.makeUnaryRequest(
    method.name,
    arg => arg,
    arg => arg,
    requestData,
    callback
  )
}
```

Example:

```protobuf
// greeter.proto
syntax = "proto3";

service Greeter {
    rpc SayHello (HelloRequest) returns (HelloReply) {}
}

message HelloRequest {
    string name = 1;
}

message HelloReply {
    string message = 1;
}
```

```js
...
var Greeter = root.lookup("Greeter");
var greeter = Greeter.create(/* see above */ rpcImpl, /* request delimited? */ false, /* response delimited? */ false);

greeter.sayHello({ name: 'you' }, function(err, response) {
    console.log('Greeting:', response.message);
});
```

Services also support promises:

```js
greeter.sayHello({ name: 'you' })
    .then(function(response) {
        console.log('Greeting:', response.message);
    });
```

There is also an [example for streaming RPC](https://github.com/protobufjs/protobuf.js/blob/master/examples/streaming-rpc.js).

Note that the service API is meant for clients. Implementing a server-side endpoint pretty much always requires transport channel (i.e. http, websocket, etc.) specific code with the only common denominator being that it decodes and encodes messages.

### Usage with TypeScript

The library ships with its own [type definitions](https://github.com/protobufjs/protobuf.js/blob/master/index.d.ts) and modern editors like [Visual Studio Code](https://code.visualstudio.com/) will automatically detect and use them for code completion.

The npm package depends on [@types/node](https://www.npmjs.com/package/@types/node) because of `Buffer` and [@types/long](https://www.npmjs.com/package/@types/long) because of `Long`. If you are not building for node and/or not using long.js, it should be safe to exclude them manually.

#### Using the JS API

The API shown above works pretty much the same with TypeScript. However, because everything is typed, accessing fields on instances of dynamically generated message classes requires either using bracket-notation (i.e. `message["awesomeField"]`) or explicit casts. Alternatively, it is possible to use a [typings file generated for its static counterpart](#pbts-for-typescript).

```ts
import { load } from "protobufjs"; // respectively "./node_modules/protobufjs"

load("awesome.proto", function(err, root) {
  if (err)
    throw err;

  // example code
  const AwesomeMessage = root.lookupType("awesomepackage.AwesomeMessage");

  let message = AwesomeMessage.create({ awesomeField: "hello" });
  console.log(`message = ${JSON.stringify(message)}`);

  let buffer = AwesomeMessage.encode(message).finish();
  console.log(`buffer = ${Array.prototype.toString.call(buffer)}`);

  let decoded = AwesomeMessage.decode(buffer);
  console.log(`decoded = ${JSON.stringify(decoded)}`);
});
```

#### Using generated static code

If you generated static code to `bundle.js` using the CLI and its type definitions to `bundle.d.ts`, then you can just do:

```ts
import { AwesomeMessage } from "./bundle.js";

// example code
let message = AwesomeMessage.create({ awesomeField: "hello" });
let buffer  = AwesomeMessage.encode(message).finish();
let decoded = AwesomeMessage.decode(buffer);
```

#### Using decorators

The library also includes an early implementation of [decorators](https://www.typescriptlang.org/docs/handbook/decorators.html).

**Note** that decorators are an experimental feature in TypeScript and that declaration order is important depending on the JS target. For example, `@Field.d(2, AwesomeArrayMessage)` requires that `AwesomeArrayMessage` has been defined earlier when targeting `ES5`.

```ts
import { Message, Type, Field, OneOf } from "protobufjs/light"; // respectively "./node_modules/protobufjs/light.js"

export class AwesomeSubMessage extends Message<AwesomeSubMessage> {

  @Field.d(1, "string")
  public awesomeString: string;

}

export enum AwesomeEnum {
  ONE = 1,
  TWO = 2
}

@Type.d("SuperAwesomeMessage")
export class AwesomeMessage extends Message<AwesomeMessage> {

  @Field.d(1, "string", "optional", "awesome default string")
  public awesomeField: string;

  @Field.d(2, AwesomeSubMessage)
  public awesomeSubMessage: AwesomeSubMessage;

  @Field.d(3, AwesomeEnum, "optional", AwesomeEnum.ONE)
  public awesomeEnum: AwesomeEnum;

  @OneOf.d("awesomeSubMessage", "awesomeEnum")
  public which: string;

}

// example code
let message = new AwesomeMessage({ awesomeField: "hello" });
let buffer  = AwesomeMessage.encode(message).finish();
let decoded = AwesomeMessage.decode(buffer);
```

Supported decorators are:

- **Type.d(typeName?: `string`)** &nbsp; *(optional)*<br />
  annotates a class as a protobuf message type. If `typeName` is not specified, the constructor's runtime function name is used for the reflected type.

- **Field.d&lt;T>(fieldId: `number`, fieldType: `string | Constructor<T>`, fieldRule?: `"optional" | "required" | "repeated"`, defaultValue?: `T`)**<br />
  annotates a property as a protobuf field with the specified id and protobuf type.

- **MapField.d&lt;T extends { [key: string]: any }>(fieldId: `number`, fieldKeyType: `string`, fieldValueType. `string | Constructor<{}>`)**<br />
  annotates a property as a protobuf map field with the specified id, protobuf key and value type.

- **OneOf.d&lt;T extends string>(...fieldNames: `string[]`)**<br />
  annotates a property as a protobuf oneof covering the specified fields.

Other notes:

- Decorated types reside in `protobuf.roots["decorated"]` using a flat structure, so no duplicate names.
- Enums are copied to a reflected enum with a generic name on decorator evaluation because referenced enum objects have no runtime name the decorator could use.
- Default values must be specified as arguments to the decorator instead of using a property initializer for proper prototype behavior.
- Property names on decorated classes must not be renamed on compile time (i.e. by a minifier) because decorators just receive the original field name as a string.

**ProTip!** Not as pretty, but you can [use decorators in plain JavaScript](https://github.com/protobufjs/protobuf.js/blob/master/examples/js-decorators.js) as well.

Additional documentation
------------------------

#### Protocol Buffers

* [Google's Developer Guide](https://protobuf.dev/overview/)

#### protobuf.js

* [API Documentation](https://protobufjs.github.io/protobuf.js)
- [CHANGELOG](https://github.com/protobufjs/protobuf.js/blob/master/CHANGELOG.md)
- [Frequently asked questions](https://github.com/protobufjs/protobuf.js/wiki) on our wiki

#### Community

* [Questions and answers](http://stackoverflow.com/search?tab=newest&q=protobuf.js) on StackOverflow

Performance
-----------

The package includes a benchmark that compares protobuf.js performance to native JSON (as far as this is possible) and [Google's JS implementation](https://github.com/google/protobuf/tree/master/js). On an i7-2600K running node 6.9.1 it yields:

```
benchmarking encoding performance ...

protobuf.js (reflect) x 541,707 ops/sec آ±1.13% (87 runs sampled)
protobuf.js (static) x 548,134 ops/sec آ±1.38% (89 runs sampled)
JSON (string) x 318,076 ops/sec آ±0.63% (93 runs sampled)
JSON (buffer) x 179,165 ops/sec آ±2.26% (91 runs sampled)
google-protobuf x 74,406 ops/sec آ±0.85% (86 runs sampled)

   protobuf.js (static) was fastest
  protobuf.js (reflect) was 0.9% ops/sec slower (factor 1.0)
          JSON (string) was 41.5% ops/sec slower (factor 1.7)
          JSON (buffer) was 67.6% ops/sec slower (factor 3.1)
        google-protobuf was 86.4% ops/sec slower (factor 7.3)

benchmarking decoding performance ...

protobuf.js (reflect) x 1,383,981 ops/sec آ±0.88% (93 runs sampled)
protobuf.js (static) x 1,378,925 ops/sec آ±0.81% (93 runs sampled)
JSON (string) x 302,444 ops/sec آ±0.81% (93 runs sampled)
JSON (buffer) x 264,882 ops/sec آ±0.81% (93 runs sampled)
google-protobuf x 179,180 ops/sec آ±0.64% (94 runs sampled)

  protobuf.js (reflect) was fastest
   protobuf.js (static) was 0.3% ops/sec slower (factor 1.0)
          JSON (string) was 78.1% ops/sec slower (factor 4.6)
          JSON (buffer) was 80.8% ops/sec slower (factor 5.2)
        google-protobuf was 87.0% ops/sec slower (factor 7.7)

benchmarking combined performance ...

protobuf.js (reflect) x 275,900 ops/sec آ±0.78% (90 runs sampled)
protobuf.js (static) x 290,096 ops/sec آ±0.96% (90 runs sampled)
JSON (string) x 129,381 ops/sec آ±0.77% (90 runs sampled)
JSON (buffer) x 91,051 ops/sec آ±0.94% (90 runs sampled)
google-protobuf x 42,050 ops/sec آ±0.85% (91 runs sampled)

   protobuf.js (static) was fastest
  protobuf.js (reflect) was 4.7% ops/sec slower (factor 1.0)
          JSON (string) was 55.3% ops/sec slower (factor 2.2)
          JSON (buffer) was 68.6% ops/sec slower (factor 3.2)
        google-protobuf was 85.5% ops/sec slower (factor 6.9)
```

These results are achieved by

- generating type-specific encoders, decoders, verifiers and converters at runtime
- configuring the reader/writer interface according to the environment
- using node-specific functionality where beneficial and, of course
- avoiding unnecessary operations through splitting up [the toolset](#toolset).

You can also run [the benchmark](https://github.com/protobufjs/protobuf.js/blob/master/bench/index.js) ...

```
$> npm run bench
```

and [the profiler](https://github.com/protobufjs/protobuf.js/blob/master/bench/prof.js) yourself (the latter requires a recent version of node):

```
$> npm run prof <encode|decode|encode-browser|decode-browser> [iterations=10000000]
```

Note that as of this writing, the benchmark suite performs significantly slower on node 7.2.0 compared to 6.9.1 because moths.

Compatibility
-------------

- Works in all modern and not-so-modern browsers except IE8.
- Because the internals of this package do not rely on `google/protobuf/descriptor.proto`, options are parsed and presented literally.
- If typed arrays are not supported by the environment, plain arrays will be used instead.
- Support for pre-ES5 environments (except IE8) can be achieved by [using a polyfill](https://github.com/protobufjs/protobuf.js/blob/master/lib/polyfill.js).
- Support for [Content Security Policy](https://w3c.github.io/webappsec-csp/)-restricted environments (like Chrome extensions without unsafe-eval) can be achieved by generating and using static code instead.
- If a proper way to work with 64 bit values (uint64, int64 etc.) is required, just install [long.js](https://github.com/dcodeIO/long.js) alongside this library. All 64 bit numbers will then be returned as a `Long` instance instead of a possibly unsafe JavaScript number ([see](https://github.com/dcodeIO/long.js)).
- For descriptor.proto interoperability, see [ext/descriptor](https://github.com/protobufjs/protobuf.js/tree/master/ext/descriptor)

Building
--------

To build the library or its components yourself, clone it from GitHub and install the development dependencies:

```
$> git clone https://github.com/protobufjs/protobuf.js.git
$> cd protobuf.js
$> npm install
```

Building the respective development and production versions with their respective source maps to `dist/`:

```
$> npm run build
```

Building the documentation to `docs/`:

```
$> npm run docs
```

Building the TypeScript definition to `index.d.ts`:

```
$> npm run build:types
```

### Browserify integration

By default, protobuf.js integrates into any browserify build-process without requiring any optional modules. Hence:

- If int64 support is required, explicitly require the `long` module somewhere in your project as it will be excluded otherwise. This assumes that a global `require` function is present that protobuf.js can call to obtain the long module.

  If there is no global `require` function present after bundling, it's also possible to assign the long module programmatically:

  ```js
  var Long = ...;

  protobuf.util.Long = Long;
  protobuf.configure();
  ```

- If you have any special requirements, there is [the bundler](https://github.com/protobufjs/protobuf.js/blob/master/scripts/bundle.js) for reference.

**License:** [BSD 3-Clause License](https://opensource.org/licenses/BSD-3-Clause)
`

### README.md

`markdown
protobufjs/ext/debug
=========================

Experimental debugging extension.
`

### README.md

`markdown
protobufjs/ext/descriptor
=========================

Experimental extension for interoperability with [descriptor.proto](https://github.com/google/protobuf/blob/master/src/google/protobuf/descriptor.proto) types.

Usage
-----

```js
var protobuf   = require("protobufjs"), // requires the full library
    descriptor = require("protobufjs/ext/descriptor");

var root = ...;

// convert any existing root instance to the corresponding descriptor type
var descriptorMsg = root.toDescriptor("proto2");
// ^ returns a FileDescriptorSet message, see table below

// encode to a descriptor buffer
var buffer = descriptor.FileDescriptorSet.encode(descriptorMsg).finish();

// decode from a descriptor buffer
var decodedDescriptor = descriptor.FileDescriptorSet.decode(buffer);

// convert any existing descriptor to a root instance
root = protobuf.Root.fromDescriptor(decodedDescriptor);
// ^ expects a FileDescriptorSet message or buffer, see table below

// and start all over again
```

API
---

The extension adds `.fromDescriptor(descriptor[, syntax])` and `#toDescriptor([syntax])` methods to reflection objects and exports the `.google.protobuf` namespace of the internally used `Root` instance containing the following types present in descriptor.proto:

| Descriptor type               | protobuf.js type | Remarks
|-------------------------------|------------------|---------
| **FileDescriptorSet**         | Root             |
| FileDescriptorProto           |                  | dependencies are not supported
| FileOptions                   |                  |
| FileOptionsOptimizeMode       |                  |
| SourceCodeInfo                |                  | not supported
| SourceCodeInfoLocation        |                  |
| GeneratedCodeInfo             |                  | not supported
| GeneratedCodeInfoAnnotation   |                  |
| **DescriptorProto**           | Type             |
| MessageOptions                |                  |
| DescriptorProtoExtensionRange |                  |
| DescriptorProtoReservedRange  |                  |
| **FieldDescriptorProto**      | Field            |
| FieldDescriptorProtoLabel     |                  |
| FieldDescriptorProtoType      |                  |
| FieldOptions                  |                  |
| FieldOptionsCType             |                  |
| FieldOptionsJSType            |                  |
| **OneofDescriptorProto**      | OneOf            |
| OneofOptions                  |                  |
| **EnumDescriptorProto**       | Enum             |
| EnumOptions                   |                  |
| EnumValueDescriptorProto      |                  |
| EnumValueOptions              |                  | not supported
| **ServiceDescriptorProto**    | Service          |
| ServiceOptions                |                  |
| **MethodDescriptorProto**     | Method           |
| MethodOptions                 |                  |
| UninterpretedOption           |                  | not supported
| UninterpretedOptionNamePart   |                  |

Note that not all features of descriptor.proto translate perfectly to a protobuf.js root instance. A root instance has only limited knowlege of packages or individual files for example, which is then compensated by guessing and generating fictional file names.

When using TypeScript, the respective interface types can be used to reference specific message instances (i.e. `protobuf.Message<IDescriptorProto>`).
`

### README.md

`markdown
This folder contains stripped and pre-parsed definitions of common Google types. These files are not used by protobuf.js directly but are here so you can use or include them where required.
`

### README.md

`markdown

# undici-types

This package is a dual-publish of the [undici](https://www.npmjs.com/package/undici) library types. The `undici` package **still contains types**. This package is for users who *only* need undici types (such as for `@types/node`). It is published alongside every release of `undici`, so you can always use the same version.

- [GitHub nodejs/undici](https://github.com/nodejs/undici)
- [Undici Documentation](https://undici.nodejs.org/#/)
`

### README.md

`markdown
<p align="center">
  <img src="logo.svg" width="200px" align="center" alt="Zod logo" />
  <h1 align="center">Zod</h1>
  <p align="center">
    TypeScript-first schema validation with static type inference
    <br/>
    by <a href="https://x.com/colinhacks">@colinhacks</a>
  </p>
</p>
<br/>

<p align="center">
<a href="https://github.com/colinhacks/zod/actions?query=branch%3Amaster"><img src="https://github.com/colinhacks/zod/actions/workflows/test.yml/badge.svg?event=push&branch=master" alt="Zod CI status" /></a>
<a href="https://opensource.org/licenses/MIT" rel="nofollow"><img src="https://img.shields.io/github/license/colinhacks/zod" alt="License"></a>
<a href="https://www.npmjs.com/package/zod" rel="nofollow"><img src="https://img.shields.io/npm/dw/zod.svg" alt="npm"></a>
<a href="https://discord.gg/KaSRdyX2vc" rel="nofollow"><img src="https://img.shields.io/discord/893487829802418277?label=Discord&logo=discord&logoColor=white" alt="discord server"></a>
<a href="https://github.com/colinhacks/zod" rel="nofollow"><img src="https://img.shields.io/github/stars/colinhacks/zod" alt="stars"></a>
</p>

<div align="center">
  <a href="https://zod.dev/api">Docs</a>
  <span>&nbsp;&nbsp;â€¢&nbsp;&nbsp;</span>
  <a href="https://discord.gg/RcG33DQJdf">Discord</a>
  <span>&nbsp;&nbsp;â€¢&nbsp;&nbsp;</span>
  <a href="https://twitter.com/colinhacks">ً‌•ڈ</a>
  <span>&nbsp;&nbsp;â€¢&nbsp;&nbsp;</span>
  <a href="https://bsky.app/profile/zod.dev">Bluesky</a>
  <br />
</div>

<br/>
<br/>

<h2 align="center">Featured sponsor: Jazz</h2>

<div align="center">
  <a href="https://jazz.tools/?utm_source=zod">
    <picture width="85%" >
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/garden-co/jazz/938f6767e46cdfded60e50d99bf3b533f4809c68/homepage/homepage/public/Zod%20sponsor%20message.png">
      <img alt="jazz logo" src="https://raw.githubusercontent.com/garden-co/jazz/938f6767e46cdfded60e50d99bf3b533f4809c68/homepage/homepage/public/Zod%20sponsor%20message.png" width="85%">
    </picture>
  </a>
  <br/>
  <p><sub>Learn more about <a target="_blank" rel="noopener noreferrer" href="mailto:sponsorship@colinhacks.com">featured sponsorships</a></sub></p>
</div>

<br/>
<br/>
<br/>

### [Read the docs â†’](https://zod.dev/api)

<br/>
<br/>

## What is Zod?

Zod is a TypeScript-first validation library. Define a schema and parse some data with it. You'll get back a strongly typed, validated result.

```ts
import * as z from "zod/v4";

const User = z.object({
  name: z.string(),
});

// some untrusted data...
const input = {
  /* stuff */
};

// the parsed result is validated and type safe!
const data = User.parse(input);

// so you can use it with confidence :)
console.log(data.name);
```

<br/>

## Features

- Zero external dependencies
- Works in Node.js and all modern browsers
- Tiny: `2kb` core bundle (gzipped)
- Immutable API: methods return a new instance
- Concise interface
- Works with TypeScript and plain JS
- Built-in JSON Schema conversion
- Extensive ecosystem

<br/>

## Installation

```sh
npm install zod
```

<br/>

## Basic usage

Before you can do anything else, you need to define a schema. For the purposes of this guide, we'll use a simple object schema.

```ts
import * as z from "zod/v4";

const Player = z.object({
  username: z.string(),
  xp: z.number(),
});
```

### Parsing data

Given any Zod schema, use `.parse` to validate an input. If it's valid, Zod returns a strongly-typed *deep clone* of the input.

```ts
Player.parse({ username: "billie", xp: 100 });
// => returns { username: "billie", xp: 100 }
```

**Note** â€” If your schema uses certain asynchronous APIs like `async` [refinements](#refine) or [transforms](#transform), you'll need to use the `.parseAsync()` method instead.

```ts
const schema = z.string().refine(async (val) => val.length <= 8);

await schema.parseAsync("hello");
// => "hello"
```

### Handling errors

When validation fails, the `.parse()` method will throw a `ZodError` instance with granular information about the validation issues.

```ts
try {
  Player.parse({ username: 42, xp: "100" });
} catch (err) {
  if (err instanceof z.ZodError) {
    err.issues;
    /* [
      {
        expected: 'string',
        code: 'invalid_type',
        path: [ 'username' ],
        message: 'Invalid input: expected string'
      },
      {
        expected: 'number',
        code: 'invalid_type',
        path: [ 'xp' ],
        message: 'Invalid input: expected number'
      }
    ] */
  }
}
```

To avoid a `try/catch` block, you can use the `.safeParse()` method to get back a plain result object containing either the successfully parsed data or a `ZodError`. The result type is a [discriminated union](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions), so you can handle both cases conveniently.

```ts
const result = Player.safeParse({ username: 42, xp: "100" });
if (!result.success) {
  result.error; // ZodError instance
} else {
  result.data; // { username: string; xp: number }
}
```

**Note** â€” If your schema uses certain asynchronous APIs like `async` [refinements](#refine) or [transforms](#transform), you'll need to use the `.safeParseAsync()` method instead.

```ts
const schema = z.string().refine(async (val) => val.length <= 8);

await schema.safeParseAsync("hello");
// => { success: true; data: "hello" }
```

### Inferring types

Zod infers a static type from your schema definitions. You can extract this type with the `z.infer<>` utility and use it however you like.

```ts
const Player = z.object({
  username: z.string(),
  xp: z.number(),
});

// extract the inferred type
type Player = z.infer<typeof Player>;

// use it in your code
const player: Player = { username: "billie", xp: 100 };
```

In some cases, the input & output types of a schema can diverge. For instance, the `.transform()` API can convert the input from one type to another. In these cases, you can extract the input and output types independently:

```ts
const mySchema = z.string().transform((val) => val.length);

type MySchemaIn = z.input<typeof mySchema>;
// => string

type MySchemaOut = z.output<typeof mySchema>; // equivalent to z.infer<typeof mySchema>
// number
```

`

## 6. Current State Object (state.js)

`javascript
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Mockup Studio â€” State
//
// Single source of truth â€” Figma-style: viewport + frames + layers.
// bgGradient/bgLayer/bgNoise/bgBlur/shadowScene/vfx live per-frame.
//
// This is a singleton: every module that imports { state } gets the same
// object reference. Mutations are visible across all modules immediately.
//
// Extraction step 2 of the modular refactor.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

import { DEFAULT_ZOOM } from './constants.js';

export const SCHEMA_VERSION = 2;

export const state = {
  schema_version: SCHEMA_VERSION,

  // Infinite canvas viewport
  viewport: { panX: 0, panY: 0, zoom: DEFAULT_ZOOM },

  // Frames (artboards) â€” empty on start, user creates them
  frames: [],

  // All layers â€” each belongs to a frame via frameId
  layers: [],

  selectedId: null,
  selectedIds: [],
  selectedFrameId: null, // No frame selected on start

  availableImages: [],
  availableFonts: [],
  activeTool: 'SELECT_MOVE',
  zoom: DEFAULT_ZOOM,           // kept for backward compat, mirrors viewport.zoom
  fitToWindow: true,

  // On-canvas crop mode
  cropMode: false,
  cropTargetId: null,
  cropSnapshot: null,

  // Export
  exportScale: 1,

  // Undo/Redo & Clipboard
  history: { past: [], future: [] },
  clipboard: null,
  };

import { currentFrame } from './frames.js';

// âڑ ï¸ڈ TEMPORARY COMPATIBILITY SHIM â€” ظٹظڈط­ط°ظپ ط¨ط¹ط¯ Step 9D
// ط§ظ„ظ‡ط¯ظپ: legacy script (v1 shape) ظٹظ‚ط±ط£/ظٹظƒطھط¨ ط¹ظ„ظ‰ ظ†ظپط³ v2 singleton ظ…ط¨ط§ط´ط±ط©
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
`
