// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — State
//
// Single source of truth — Figma-style: viewport + frames + layers.
// bgGradient/bgLayer/bgNoise/bgBlur/shadowScene/vfx live per-frame.
//
// This is a singleton: every module that imports { state } gets the same
// object reference. Mutations are visible across all modules immediately.
//
// Extraction step 2 of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { DEFAULT_ZOOM } from './constants.js';

export const SCHEMA_VERSION = 2;

export const state = {
  schema_version: SCHEMA_VERSION,

  // Infinite canvas viewport
  viewport: { panX: 0, panY: 0, zoom: DEFAULT_ZOOM },

  // Frames (artboards) — empty on start, user creates them
  frames: [],

  // All layers — each belongs to a frame via frameId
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
