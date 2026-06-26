// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Asset Loading
//
// Fetches available images and fonts from the Flask API and populates
// state.availableImages / state.availableFonts for the UI pickers.
//
// Dependencies:
//   - state (singleton)
//   - renderBgImagePicker, renderLayerControls (via window — legacy)
//
// Extraction step 10B of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from './state.js';

// ─── loadImages — fetch available images from /api/images ───────────────────

export async function loadImages() {
  try {
    const r = await fetch('/mockup-studio/api/images');
    const json = await r.json();
    state.availableImages = json.images || [];
  } catch (e) {
    console.error('Failed to load images', e);
    state.availableImages = [];
  }
  window.renderBgImagePicker();
  window.renderLayerControls();
}

// ─── loadFonts — fetch available fonts from /api/fonts ─────────────────────

export async function loadFonts() {
  try {
    const r = await fetch('/mockup-studio/api/fonts');
    const json = await r.json();
    state.availableFonts = json.fonts || [];
  } catch (e) {
    console.error('Failed to load fonts', e);
    state.availableFonts = [];
  }
}
