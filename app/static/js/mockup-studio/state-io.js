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

  // v2 schema
  if (blob.frames) {
    state.frames = Array.isArray(blob.frames) ? blob.frames : [];
    state.viewport = blob.viewport || { panX: 0, panY: 0, zoom: 1 };
    state.layers = Array.isArray(blob.layers) ? blob.layers : [];
    state.selectedFrameId = blob.selectedFrameId || null;
  } else if (blob.canvas) {
    // v1 legacy: migrate on the fly
    const f = state.frames[0];
    if (f) {
      f.width = blob.canvas.width || 1600;
      f.height = blob.canvas.height || 1200;
      f.bgGradient = blob.bgGradient ?? null;
      f.bgLayer = blob.bgLayer ?? null;
      f.bgNoise = blob.bgNoise ?? 0;
      f.bgBlur = blob.bgBlur ?? 0;
      f.shadowScene = blob.shadowScene ?? 'none';
      f.shadowScenePosition = blob.shadowScenePosition ?? 'underlay';
      f.shadowSceneStrength = blob.shadowSceneStrength ?? 50;
      f.vfx = blob.vfx ?? 'none';
    }
    state.layers = Array.isArray(blob.layers) ? blob.layers : [];
  }

  state.zoom = blob.zoom ?? state.zoom;
  state.fitToWindow = blob.fitToWindow ?? false;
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
