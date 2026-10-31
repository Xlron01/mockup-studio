// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Main entry point
//
// During the modular refactor, this file bridges ES module exports to the
// legacy inline <script> by assigning them onto `window`. The legacy script
// (which is NOT a module yet) reads them as plain globals.
//
// This bridge will be removed once the legacy script itself is converted
// to ES modules (step 8+ of the refactor).
// ─────────────────────────────────────────────────────────────────────────────

import {
  GRADIENTS,
  CANVAS_PRESETS,
  DEVICE_SKINS,
  DROP_SHADOW_PRESETS,
  SHADOW_PRESETS,
  STYLE_PRESET_KEYS,
  STYLE_PRESETS,
  BORDER_PRESETS,
  SHADOW_SCENE_OPTIONS,
  VFX_OPTIONS,
  SNAP_THRESHOLD,
  ZOOM_MIN,
  ZOOM_MAX,
  DEFAULT_ZOOM,
  FRAME_PADDING,
  MIN_LAYER_SIZE,
  DEFAULT_SHAPE_SIZE,
  DEFAULT_TEXT_SIZE,
} from './constants.js';

import { state, SCHEMA_VERSION } from './state.js';
import { saveHistorySnapshot, undo, redo } from './history.js';
import {
  addSelectLayer,
  clearSelection,
  getSelectedIds,
  getTransformTargets,
  getLayerBounds,
  getSelectionBounds,
  selectLayer,
} from './selection.js';
import {
  cleanupStaleGroupBounds,
  groupSelectedLayers,
  ungroupSelectedLayers,
  createGroupFromSelection,
  ungroupLayer,
  frameSelection,
  addLayer,
  addShape,
  addTextLayer,
  deleteLayer,
  duplicateLayer,
  bringToFront,
  sendToBack,
  moveLayerZ,
  moveLayerToFront,
  moveLayerToBack,
  selectedLayerObj,
  isLayerLocked,
  centerLayer,
  _autoName,
  renameLayer,
  toggleLayerLock,
  toggleLayerVisibility,
} from './layers.js';
import {
  currentFrame,
  upgradeStateToV2,
  setGradientBg,
  setImageBg,
  autoUpgradeState,
  cleanupGroupsOnLoad,
  ensureInitialFrame,
} from './frames.js';
import {
  composeTransform,
  fitZoom,
  setZoom,
  updateZoomTransform,
  getCanvasBrightness,
  isVideoSrc,
  mediaTag,
  syncInputs,
  renderAll,
} from './render.js';
import {
  renderLayerEl,
  applyLayerVisuals,
  _textLayerHTML,
  _shapeLayerHTML,
  frameHTML,
} from './render-layer.js';
import {
  showPopup,
  hidePopup,
  closeAllPopups,
  isPopupOpen,
  getOpenPopupId,
} from './ui/popups.js';
import {
  showContextMenu,
  hideContextMenu,
  initContextMenu,
} from './ui/context-menu.js';
import { _enterTextEdit, _exitTextEdit } from './ui/text-layer.js';
import {
  startDrag,
  attachResizeHandles,
  enterCropMode,
  exitCropMode,
  attachCropHandles,
  bakeCrop,
  updateSelectedLayerStage,
  updateCanvasSelection,
  computeSnap,
} from './transform.js';
import { _esc } from './utils.js';
import { _serializeCanvasState, _applyCanvasState, _syncCanvasFxInputs } from './state-io.js';
import { _noiseDataUrl, _sceneDataUrl, _applyVfxStyle } from './canvas-fx.js';
import { _updateMatchBgResButton, renderGradientGrid, _resizeLayerToMedia, _buildPickerThumb, renderBgImagePicker, renderLayerControls, _wireCanvasFxControls } from './ui/panel.js';
import { renderCanvas, renderLayerList } from './render-canvas.js';
import { _captureThumbnail, withFullSizeCanvas, snapshotCanvasElement } from './canvas-utils.js';
import {
  _api,
  loadDraftIndex,
  loadDraftById,
  saveCurrentAsDraft,
  createFolder,
} from './drafts.js';
import { loadImages, loadFonts } from './assets.js';
import { getLayerCapabilities } from './capabilities.js';

ensureInitialFrame();

// ─── ID generator — shared across modules and boot script ────────────────────
// layers.js, context-menu.js, etc. call window.newId() at runtime to get
// unique layer IDs. Defined here (in the first module that executes) so it
// is available the moment any module function is invoked.
let _nextId = 1;
export function newId() { return `L${_nextId++}`; }

// Bridge: expose all module exports as globals for the boot <script type="module">.

// Because BOTH scripts are type="module", the browser executes them in document
// order — main.js first, then the inline boot script. This guarantees
// window.state, window.GRADIENTS, window.newId, etc. are ready before boot runs.
Object.assign(window, {
  newId,
  GRADIENTS,
  CANVAS_PRESETS,
  DEVICE_SKINS,
  DROP_SHADOW_PRESETS,
  SHADOW_PRESETS,
  STYLE_PRESET_KEYS,
  STYLE_PRESETS,
  BORDER_PRESETS,
  SHADOW_SCENE_OPTIONS,
  VFX_OPTIONS,
  SNAP_THRESHOLD,
  ZOOM_MIN,
  ZOOM_MAX,
  DEFAULT_ZOOM,
  FRAME_PADDING,
  MIN_LAYER_SIZE,
  DEFAULT_SHAPE_SIZE,
  DEFAULT_TEXT_SIZE,
  state,
  SCHEMA_VERSION,
  saveHistorySnapshot,
  undo,
  redo,
  addSelectLayer,
  clearSelection,
  getSelectedIds,
  getTransformTargets,
  getLayerBounds,
  getSelectionBounds,
  selectLayer,
  getLayerCapabilities,
  cleanupStaleGroupBounds,
  groupSelectedLayers,
  ungroupSelectedLayers,
  createGroupFromSelection,
  ungroupLayer,
  frameSelection,
  addLayer,
  addShape,
  addTextLayer,
  deleteLayer,
  duplicateLayer,
  bringToFront,
  sendToBack,
  moveLayerZ,
  moveLayerToFront,
  moveLayerToBack,
  selectedLayerObj,
  isLayerLocked,
  centerLayer,
  _autoName,
  renameLayer,
  toggleLayerLock,
  toggleLayerVisibility,
  currentFrame,
  upgradeStateToV2,
  setGradientBg,
  setImageBg,
  autoUpgradeState,
  cleanupGroupsOnLoad,
  showPopup,
  hidePopup,
  closeAllPopups,
  isPopupOpen,
  getOpenPopupId,
  showContextMenu,
  hideContextMenu,
  initContextMenu,
  composeTransform,
  fitZoom,
  setZoom,
  updateZoomTransform,
  getCanvasBrightness,
  isVideoSrc,
  mediaTag,
  syncInputs,
  renderAll,
  renderLayerEl,
  applyLayerVisuals,
  _textLayerHTML,
  _shapeLayerHTML,
  frameHTML,
  startDrag,
  attachResizeHandles,
  enterCropMode,
  exitCropMode,
  attachCropHandles,
  bakeCrop,
  updateSelectedLayerStage,
  updateCanvasSelection,
  computeSnap,
  _enterTextEdit,
  _exitTextEdit,
  _api,
  loadDraftIndex,
  loadDraftById,
  saveCurrentAsDraft,
  createFolder,
  loadImages,
  loadFonts,
  _esc,
  _serializeCanvasState,
  _applyCanvasState,
  _syncCanvasFxInputs,
  _noiseDataUrl,
  _sceneDataUrl,
  _applyVfxStyle,
  _updateMatchBgResButton,
  renderGradientGrid,
  _resizeLayerToMedia,
  _buildPickerThumb,
  renderBgImagePicker,
  renderLayerControls,
  _wireCanvasFxControls,
  renderCanvas,
  renderLayerList,
  _captureThumbnail,
  withFullSizeCanvas,
  snapshotCanvasElement,
});
