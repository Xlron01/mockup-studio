// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Canvas Utilities
//
// _captureThumbnail, withFullSizeCanvas, snapshotCanvasElement.
// Used by the export pipeline and the draft thumbnail capture.
//
// Dependencies:
//   - state (singleton)
//   - renderCanvas — via window.* (legacy, not yet extracted)
//   - updateCanvasSelection — via window.* (transform module)
//   - htmlToImage — global (loaded from CDN)
//
// Extraction step 3a of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from '../state.js';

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
