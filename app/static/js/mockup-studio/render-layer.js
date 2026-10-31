// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Layer Rendering
//
// DOM factory for layer elements on the canvas.  Each layer is a
// <div class="layer-stage"> whose position is set via CSS transform.
// Inside it, a <div class="layer-content"> holds the actual visual
// (frame chrome + media, shape, or text) and carries clip-path,
// border-radius, and STYLE preset styling — so resize/crop handles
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
// Window bridges (temporary — will become proper imports in later steps):
//   - window.newId           — ID generator (legacy)
//   - window._enterTextEdit  — text editing (→ ui/text-layer.js in Step 9C)
//   - window.deleteLayer     — layer deletion (legacy bridge)
//   - window.renderAll       — full re-render orchestrator
//
// Extraction step 9A of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from './state.js';
import { composeTransform, mediaTag } from './render.js';
import { SHADOW_PRESETS, STYLE_PRESETS } from './constants.js';
import { getLayerBounds, selectLayer } from './selection.js';
import { isLayerLocked } from './layers.js';
import { saveHistorySnapshot } from './history.js';
import { currentFrame } from './frames.js';
import { startDrag, attachResizeHandles } from './transform.js';

// ─── _textLayerHTML — inline text layer markup ──────────────────────────────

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

// ─── _shapeLayerHTML — shape layer markup ───────────────────────────────────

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

// ─── frameHTML — device-skin wrapper ────────────────────────────────────────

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

// ─── applyLayerVisuals — CSS application on .layer-content ──────────────────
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
  // Stage 20 — compose effects from layer.effects array.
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

  // border-radius on content → clips frame chrome + media + bg.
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
      media.style.left = (box.x * 100) + '%';
      media.style.top = (box.y * 100) + '%';
      media.style.width = (box.w * 100) + '%';
      media.style.height = (box.h * 100) + '%';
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

  // Fill (background colour) — skip for text layers and shape layers
  // (shapes handle their own fill inside _shapeLayerHTML element,
  //  so applying backgroundColor here would double-paint behind them)
  if (!layer.textLayer && !layer.shapeType && layer.fillColor && layer.fillVisible !== false) {
    const alpha = Math.round(255 * (layer.fillOpacity != null ? layer.fillOpacity : 100) / 100).toString(16).padStart(2, '0');
    target.style.backgroundColor = layer.fillColor + alpha;
  } else if (!layer.shapeType) {
    if (layer.fillVisible === false) target.style.backgroundColor = 'transparent';
  }
}

// ─── renderLayerEl — DOM factory for one layer ──────────────────────────────
//
// Creates the <div class="layer-stage"> element for a single layer
// (or the BG backdrop).  Sets positioning, builds inner content HTML,
// applies visuals, and wires up event handlers (dblclick → text edit,
// mousedown → drag via window.startDrag).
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
    if (!bounds) return null; // empty group — skip rendering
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
    layerContent = _shapeLayerHTML(layer);
  } else {
    layerContent = frameHTML(layer);
  }
  stage.innerHTML = `<div class="layer-content">${layerContent}</div>`;
  if (!isBg) applyLayerVisuals(stage, layer);

  // Double-click to enter inline text-editing mode
  if (layer.textLayer && !isBg) {
    stage.addEventListener('dblclick', e => {
      e.preventDefault(); e.stopPropagation();
      // Bridge to _enterTextEdit (→ ui/text-layer.js in Step 9C)
      if (typeof window._enterTextEdit === 'function') window._enterTextEdit(layer);
    });
  }

  // BG layer is rendered but NOT interactive — no drag, no resize handles.
  if (isBg) return stage;

  // Mousedown → select + start drag in one gesture.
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
