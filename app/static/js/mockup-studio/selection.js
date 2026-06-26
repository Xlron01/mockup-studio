// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Selection & Bounds
//
// Single/multi/range selection state management, plus rotation-aware
// bounding-box computation for layers, groups, and multi-selection.
//
// Dependencies:
//   - state (singleton from state.js)
//   - window.currentFrame() — bridge to legacy (will become frames.js import)
//   - window.renderLayerList() / renderLayerControls() / updateCanvasSelection()
//     — bridge to legacy (will become render.js imports)
//
// Extraction step 4 of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from './state.js';

// ─── Selection helpers ──────────────────────────────────────────────────────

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

// ─── Transform targets — flatten Groups to leaf layers ──────────────────────

export function getTransformTargets(ids) {
  const result = new Set();
  function collect(id) {
    const layer = state.layers.find(l => l.id === id);
    if (!layer) return;
    if (layer.isGroup) {
      state.layers.filter(l => l.parentId === id).forEach(c => collect(c.id));
    } else {
      result.add(id);
    }
  }
  ids.forEach(collect);
  return Array.from(result);
}

// ─── Layer bounds — rotation-aware AABB, Group recursion ────────────────────

export function getLayerBounds(layer) {
  if (!layer) return null;

  // Group: compute live bounds from children (no stored geometry)
  if (layer.isGroup) {
    const childIds = state.layers
      .filter(l => l.parentId === layer.id)
      .map(l => l.id);
    if (childIds.length === 0) return null;
    return getSelectionBounds(childIds);
  }

  // Regular layer: rotation-aware AABB
  const { x, y, width, height, rotate = 0 } = layer;
  if (!rotate) return { x, y, width, height };

  const cx = x + width / 2, cy = y + height / 2;
  const rad = (rotate * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const corners = [
    { x, y }, { x: x + width, y },
    { x: x + width, y: y + height }, { x, y: y + height },
  ].map(p => {
    const dx = p.x - cx, dy = p.y - cy;
    return { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos };
  });
  const xs = corners.map(c => c.x), ys = corners.map(c => c.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  return { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
}

// ─── Selection bounds — union AABB of multiple layers ───────────────────────

export function getSelectionBounds(ids) {
  if (!ids || ids.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  ids.forEach(id => {
    if (id === 'BG') {
      // window.currentFrame() — bridge to legacy (will become frames.js import)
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

// ─── Select layer — single / multi (Ctrl) / range (Shift) ───────────────────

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

  // window.* bridge — render functions still in legacy <script>
  // Stage 18.5 — surgical update on the canvas (don't rebuild).
  // The previous renderCanvas() call here was killing in-flight drags:
  // it removed and re-created every .layer-stage element, orphaning
  // the `stage` reference the drag closure was mutating, so the user
  // saw nothing move until mouseup triggered the next render.
  window.renderLayerList();
  window.renderLayerControls();
  window.updateCanvasSelection();
}
