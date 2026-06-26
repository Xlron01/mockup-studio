// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Transform & Interaction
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
// Window bridges (temporary — will become proper imports in Step 10):
//   - window.renderAll       — full re-render orchestrator
//   - window.applyLayerVisuals — visual styling applied to stage
//   - window.SNAP_THRESHOLD  — snap distance constant
//
// Extraction step 9B of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from './state.js';
import { composeTransform, syncInputs } from './render.js';
import { selectLayer } from './selection.js';
import { isLayerLocked, selectedLayerObj } from './layers.js';
import { currentFrame } from './frames.js';
import { saveHistorySnapshot } from './history.js';

// ─── Drag ──────────────────────────────────────────────────────────────────
// Called from render-layer.js on mousedown.  Handles the full drag
// gesture: RAF-loop position mutation, class toggling, input sync.

export function startDrag(layer, stage, e) {
  const startX = e.clientX, startY = e.clientY;
  const origX = layer.x, origY = layer.y;
  let dx = 0, dy = 0, rafPending = false;
  stage.classList.add('dragging');

  const flush = () => {
    layer.x = Math.round(origX + dx);
    layer.y = Math.round(origY + dy);
    stage.style.transform = composeTransform(layer);
    rafPending = false;
  };
  const onMove = (ev) => {
    dx = (ev.clientX - startX) / state.zoom;
    dy = (ev.clientY - startY) / state.zoom;
    if (!rafPending) { rafPending = true; requestAnimationFrame(flush); }
  };
  const onUp = () => {
    stage.classList.remove('dragging');
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    syncInputs(layer);
  };
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
  e.preventDefault();
}

// ─── Resize Handles ────────────────────────────────────────────────────────
// 8-point resize handles positioned relative to the visible (post-crop)
// region of the layer.  Handles are DOM children of the stage div.

export function attachResizeHandles(stage, layer) {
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
      let rafPending = false;
      const flush = () => { rafPending = false; };
      const onMove = (ev) => {
        const dx = (ev.clientX - startX) / state.zoom;
        const dy = (ev.clientY - startY) / state.zoom;
        let nx = o.x, ny = o.y, nw = o.w, nh = o.h;
        if (dir.includes('e')) nw = Math.max(40, o.w + dx);
        if (dir.includes('w')) { nw = Math.max(40, o.w - dx); nx = o.x + (o.w - nw); }
        if (dir.includes('s')) nh = Math.max(30, o.h + dy);
        if (dir.includes('n')) { nh = Math.max(30, o.h - dy); ny = o.y + (o.h - nh); }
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

// ─── Crop Mode ─────────────────────────────────────────────────────────────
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
  const cropLeftPx = oldW * L / 100;
  const cropTopPx  = oldH * T / 100;
  const newW = Math.max(40, Math.round(oldW * (1 - L / 100 - R / 100)));
  const newH = Math.max(30, Math.round(oldH * (1 - T / 100 - B / 100)));

  layer.x = Math.round(layer.x + cropLeftPx);
  layer.y = Math.round(layer.y + cropTopPx);
  layer.width = newW;
  layer.height = newH;

  const prev = layer.imageBox || { x: 0, y: 0, w: 1, h: 1 };
  layer.imageBox = {
    x: ((prev.x * oldW) - cropLeftPx) / newW,
    y: ((prev.y * oldH) - cropTopPx) / newH,
    w: (prev.w * oldW) / newW,
    h: (prev.h * oldH) / newH,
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

// ─── Selection Outline & Handles ───────────────────────────────────────────
// Surgical DOM update for the selected layer only — no full re-render.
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
  stage.style.width = layer.width + 'px';
  stage.style.height = layer.height + 'px';
  stage.style.transform = composeTransform(layer);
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

// ─── Snap ──────────────────────────────────────────────────────────────────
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
