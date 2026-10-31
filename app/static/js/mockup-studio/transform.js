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
import { selectLayer, getTransformTargets } from './selection.js';
import { isLayerLocked, selectedLayerObj } from './layers.js';
import { currentFrame } from './frames.js';
import { saveHistorySnapshot } from './history.js';

// ─── Drag ──────────────────────────────────────────────────────────────────
// Called from render-layer.js on mousedown.  Handles the full drag
// gesture: RAF-loop position mutation, class toggling, input sync.

export function startDrag(layer, stage, e) {
  const startX = e.clientX, startY = e.clientY;
  
  let targets = getTransformTargets(state.selectedIds || []);
  if (!targets.includes(layer.id)) {
    targets = [layer.id];
  }

  // P5-4: Alt+Drag → duplicate-drag (originals stay, copies move)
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

      // Horizontal alignments (same x-coord → vertical line on screen)
      [[mx, ox], [mx, ox+ow], [mx+mw, ox], [mx+mw, ox+ow], [mx+mw/2, ox+ow/2]].forEach(([a, b]) => {
        if (Math.abs(a - b) < threshold) {
          const screenX = vpRect.left + (b + fx + px) * z;
          const line = document.createElement('div');
          line.style.cssText = `position:fixed;left:${screenX}px;top:${vpRect.top}px;width:1px;height:${vpRect.height}px;background:var(--accent-on-dark);z-index:9999;pointer-events:none;opacity:0.8;`;
          document.body.appendChild(line);
          guideLines.push(line);
        }
      });

      // Vertical alignments (same y-coord → horizontal line on screen)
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

// ─── Resize Handles ────────────────────────────────────────────────────────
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
        // P5-1: Shift held on a corner handle → lock aspect ratio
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
