// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — State Serialization & Restore
//
// _serializeCanvasState: converts current state to a JSON-safe blob.
// _applyCanvasState: restores state from a saved blob.
// _syncCanvasFxInputs: syncs sidebar FX controls to match state.
//
// Dependencies:
//   - state (singleton)
//   - renderAll (via window)
//
// Extraction step 10C of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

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
