// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — History (Undo / Redo)
//
// Snapshot-based undo/redo: takes a deep clone of the relevant state slices
// (viewport, frames, layers, selectedFrameId) and restores them on undo/redo.
//
// No dependency on any other module except `state` — fully isolated logic.
// The `clearSelection()` and `renderAll()` calls use `window.*` explicitly
// because those functions still live in the legacy <script>. Once they are
// extracted to selection.js and render.js respectively, the `window.`
// prefix will be replaced with proper imports.
//
// Extraction step 3 of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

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
  // window.* bridge — clearSelection & renderAll still in legacy <script>
  window.clearSelection();
  window.renderAll();
}

export function redo() {
  if (state.history.future.length === 0) return;
  state.history.past.push(_snapshot());
  const next = state.history.future.pop();
  Object.assign(state, next);
  // window.* bridge — clearSelection & renderAll still in legacy <script>
  window.clearSelection();
  window.renderAll();
}
