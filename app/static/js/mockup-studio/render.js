// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Render Helpers
//
// Pure-ish helper functions used by the render pipeline. The heavy render
// functions (renderCanvas, renderLayerList, renderLayerControls, renderLayerEl)
// remain in the legacy <script> for now — they are too deeply interconnected
// with DOM event wiring and inline closures to move cleanly in one step.
//
// This module extracts the self-contained helpers that other modules
// might also need, reducing the window.* bridge surface.
//
// Extraction step 8 (partial) of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from './state.js';
import {
  GRADIENTS,
  SHADOW_PRESETS,
  STYLE_PRESETS,
  SNAP_THRESHOLD,
  ZOOM_MIN,
  ZOOM_MAX,
  FRAME_PADDING,
  MIN_LAYER_SIZE,
} from './constants.js';

// ─── composeTransform — canonical CSS transform string ──────────────────────

export function composeTransform(layer, extraTranslateX = 0, extraTranslateY = 0) {
  const x = (layer.x || 0) + extraTranslateX;
  const y = (layer.y || 0) + extraTranslateY;
  return `translate3d(${x}px, ${y}px, 0) rotate(${layer.rotate || 0}deg) scale(${layer.scale || 1})`;
}

// ─── fitZoom — compute zoom that fits the current frame in the viewport ─────

export function fitZoom() {
  const vp = document.getElementById('canvasViewport');
  const pad = 80 * 2 + 40;
  const availW = vp.clientWidth - pad;
  const availH = vp.clientHeight - pad;
  const zw = availW / window.currentFrame().width;
  const zh = availH / window.currentFrame().height;
  return Math.max(0.05, Math.min(zw, zh, 4));
}

// ─── setZoom — set zoom level and re-render ─────────────────────────────────

export function setZoom(z, keepFit = false) {
  state.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
  state.viewport.zoom = state.zoom;
  state.fitToWindow = keepFit;
  window.renderCanvas();
}

// ─── updateZoomTransform — lightweight zoom CSS update (no DOM rebuild) ─────

export function updateZoomTransform() {
  const canvas = document.getElementById('canvas');
  const outer = document.getElementById('canvasOuter');
  if (!canvas || !outer) return;
  outer.style.width = (window.currentFrame().width * state.zoom) + 'px';
  outer.style.height = (window.currentFrame().height * state.zoom) + 'px';
  canvas.style.transform = `scale(${state.zoom})`;
  const zc = document.getElementById('zoomChip');
  if (zc) zc.textContent = Math.round(state.zoom * 100) + '%';
}

// ─── getCanvasBrightness — detect light/dark background for text contrast ──

export function getCanvasBrightness() {
  if (window.currentFrame().bgLayer && window.currentFrame().bgLayer.image) {
    return 'dark';
  }
  const bg = window.currentFrame().bgGradient || '#f5f5f5';
  if (bg.startsWith('#')) {
    const hex = bg.slice(1);
    let r, g, b;
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      return 'dark';
    }
    const brightness = (r * 0.2126 + g * 0.7152 + b * 0.0722);
    return brightness > 128 ? 'light' : 'dark';
  }
  return 'dark';
}

// ─── isVideoSrc — detect video URLs ─────────────────────────────────────────

export function isVideoSrc(src) {
  if (!src) return false;
  const lower = src.toLowerCase();
  if (lower.startsWith('data:video/')) return true;
  const path = lower.split('?')[0];
  return /\.(mp4|webm|mov|m4v)$/.test(path);
}

// ─── mediaTag — inline <img> or <video> element ─────────────────────────────

export function mediaTag(src) {
  if (!src) return `<div class="ph">drop / pick a screenshot or video</div>`;
  if (isVideoSrc(src)) {
    return `<video src="${src}" autoplay muted loop playsinline
               crossorigin="anonymous" referrerpolicy="no-referrer"></video>`;
  }
  return `<img src="${src}" crossorigin="anonymous" referrerpolicy="no-referrer">`;
}

// ─── syncInputs — live-update right-panel inputs during drag/resize ─────────

export function syncInputs(layer) {
  ['lc_x', 'lc_y', 'lc_w', 'lc_h'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const key = id.slice(3);
    const map = { x: 'x', y: 'y', w: 'width', h: 'height' };
    el.value = layer[map[key]];
  });
}

// ─── renderGradientGrid — build gradient swatches (lazy, dirty-flag) ───────

let _gradientGridBuilt = false;

export function renderGradientGrid() {
  const grid = document.getElementById('gradientGrid');
  if (!grid) return;
  if (!_gradientGridBuilt) {
    grid.innerHTML = '';
    GRADIENTS.forEach(bg => {
      const sw = document.createElement('div');
      sw.className = 'bg-swatch';
      sw.style.background = bg.value;
      sw.dataset.name = bg.name;
      sw.dataset.value = bg.value;
      sw.onclick = () => window.setGradientBg(bg.value);
      grid.appendChild(sw);
    });
    _gradientGridBuilt = true;
  }
  grid.querySelectorAll('.bg-swatch').forEach(sw => {
    sw.classList.toggle('active', window.currentFrame().bgGradient === sw.dataset.value && !window.currentFrame().bgLayer);
  });
}

// ─── renderBgImagePicker — build image picker (lazy, dirty-flag) ───────────

let _bgImagePickerBuilt = false;
let _bgImagePickerCount = 0;

export function _buildPickerThumb(media, onClick, isActive) {
  const t = document.createElement('div');
  t.className = 'pick-thumb' + (isActive ? ' active' : '') + (media.type === 'video' ? ' is-video' : '');
  t.title = media.name + (media.type === 'video' ? ' (video)' : '');
  if (media.type === 'video') {
    t.innerHTML = `<video src="${media.url}" muted preload="metadata"></video>`;
  } else {
    t.style.backgroundImage = `url("${media.url}")`;
  }
  t.onclick = onClick;
  return t;
}

export function renderBgImagePicker() {
  const picker = document.getElementById('bgImagePicker');
  if (!picker) return;
  if (!_bgImagePickerBuilt || _bgImagePickerCount !== state.availableImages.length) {
    picker.innerHTML = '';
    if (!state.availableImages.length) {
      picker.innerHTML = '<div class="pick-loading">drop images/videos into ControlRoom/images/</div>';
      _bgImagePickerBuilt = true;
      _bgImagePickerCount = 0;
      return;
    }
    state.availableImages.forEach(media => {
      const thumb = _buildPickerThumb(media, () => window.setImageBg(media.url), false);
      thumb.dataset.imageUrl = media.url;
      picker.appendChild(thumb);
    });
    _bgImagePickerBuilt = true;
    _bgImagePickerCount = state.availableImages.length;
  }
  picker.querySelectorAll('.pick-thumb').forEach(thumb => {
    const isActive = window.currentFrame().bgLayer && window.currentFrame().bgLayer.image === thumb.dataset.imageUrl;
    thumb.classList.toggle('active', isActive);
  });
}

// ─── renderAll — orchestrator (calls heavy render functions via window.*) ──

export function renderAll() {
  window.renderCanvas();
  window.renderLayerList();
  renderGradientGrid();
  renderBgImagePicker();
  window.renderLayerControls();
}
