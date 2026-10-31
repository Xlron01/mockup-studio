// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Frames (Artboards)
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
// ─────────────────────────────────────────────────────────────────────────────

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

// ─── currentFrame() ───────────────────────────────────────────────────────────
// Returns the currently selected frame, or the first frame, or a default
// placeholder when no frames exist.

export function currentFrame() {
  const f = state.frames.find(f => f.id === state.selectedFrameId) || state.frames[0];
  if (f) return f;
  // No frames exist — return a default (not stored in state)
  return {
    id: null, name: 'Untitled',
    x: 0, y: 0, width: 1600, height: 1200,
    bgGradient: null, bgLayer: null,
    bgNoise: 0, bgBlur: 0,
    shadowScene: 'none', shadowScenePosition: 'underlay', shadowSceneStrength: 50,
    vfx: 'none', clipContent: true,
  };
}

// ─── upgradeStateToV2() ───────────────────────────────────────────────────────
// Migrate v1 (single canvas) → v2 (viewport + frames).

export function upgradeStateToV2(old) {
  // Migrate v1 (single canvas) → v2 (viewport + frames)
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

// ─── Background helpers ──────────────────────────────────────────────────────

export function setGradientBg(value) {
  saveHistorySnapshot();
  currentFrame().bgGradient = value;
  currentFrame().bgLayer = null;  // image bg removed when gradient picked
  if (state.selectedId === 'BG') window.clearSelection();
  window.renderAll();
  // Stage 19h — no bg image, hide the resolution-match button.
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
  // Don't clear gradient — it shows through transparent areas if the
  // user shrinks the bg image. That's a feature, not a bug.
  window.renderAll();
  // Stage 19h — refresh the "Match BG resolution" hint with the
  // image's true natural size so the user knows what they'll get.
  _updateMatchBgResButton();
}

// ─── Stage 19h — Match BG resolution helper ──────────────────────────────────
//
// The canvas defaults to 1600×1200 but the user often drops in 4K
// (3840×2160) or higher screenshots. object-fit:cover then shrinks
// the bg to fit the canvas, losing ~75% of source pixels — hence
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
    hint.textContent = `Match BG resolution (${probe.naturalWidth}×${probe.naturalHeight})`;
  };
  probe.onerror = () => { btn.style.display = 'none'; };
  probe.src = url;
}

// ─── Auto-upgrade on load ────────────────────────────────────────────────────

export function autoUpgradeState() {
  if (!state.schema_version || state.schema_version < 2) {
    const upgraded = upgradeStateToV2(state);
    Object.assign(state, upgraded);
  }
}

// ─── Cleanup stale Group geometry from old drafts (idempotent) ───────────────

import { cleanupStaleGroupBounds } from './layers.js';

export function cleanupGroupsOnLoad() {
  cleanupStaleGroupBounds(state);
}
