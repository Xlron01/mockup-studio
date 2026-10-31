// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Layers
//
// CRUD (create/delete/duplicate), group/ungroup, z-order, lock/visibility,
// capabilities matrix, and auto-naming.
//
// Dependencies:
//   - state (singleton from state.js)
//   - selection: getSelectedIds, selectLayer, clearSelection (from selection.js)
//   - history: saveHistorySnapshot (from history.js)
//   - window.* bridge: newId, currentFrame, renderAll, renderCanvas,
//     renderLayerList, renderLayerControls (still in legacy <script>)
//
// Extraction step 5 of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from './state.js';
import { getSelectedIds, selectLayer, clearSelection } from './selection.js';
import { saveHistorySnapshot } from './history.js';

// ─── Capabilities matrix ────────────────────────────────────────────────────

export function getLayerCapabilities(layer) {
  if (!layer) return {};
  const kind = layer.textLayer ? 'text' : layer.isGroup ? 'group' : layer.image ? 'image' : (layer.shapeType ? 'shape' : 'frame');
  const shape = layer.shapeType;

  const caps = {
    fill: kind === 'shape' && shape !== 'line',
    fillOpacity: kind === 'shape' && shape !== 'line',
    strokeWidth: kind === 'shape',
    strokeColor: kind === 'shape',
    cornerRadius: kind === 'shape' && shape === 'rectangle',
    perCornerRadius: kind === 'shape' && shape === 'rectangle',
    vertexRadius: kind === 'shape' && shape === 'triangle',
    resizeHandleStyle: (kind === 'shape' && shape === 'line') ? 'endpoints' : '8-point',
    cropMode: kind === 'image' || kind === 'frame',
    shadow: kind !== 'group',
    opacity: kind !== 'group',
    effects: kind !== 'group',
    textEdit: kind === 'text',
    textFill: kind === 'text',
    textStroke: false,
    textFont: kind === 'text',
    deviceSkin: kind === 'image' || (kind === 'frame' && !layer.shapeType),
  };
  return caps;
}

// ─── Group cleanup (migration helper) ───────────────────────────────────────

export function cleanupStaleGroupBounds(st) {
  st.layers.forEach(layer => {
    if (layer.isGroup) {
      delete layer.x;
      delete layer.y;
      delete layer.width;
      delete layer.height;
      delete layer.rotate;
      delete layer.scale;
    }
  });
}

// ─── Group / Ungroup ────────────────────────────────────────────────────────

export function groupSelectedLayers() {
  const ids = getSelectedIds().filter(id => id !== 'BG');
  if (ids.length < 2) return;
  saveHistorySnapshot();

  const groupId = window.newId();
  const firstChild = state.layers.find(l => l.id === ids[0]);

  const groupLayer = {
    id: groupId,
    name: 'Group',
    isGroup: true,
    frameId: firstChild ? firstChild.frameId : state.selectedFrameId,
    groupId: null,
    locked: false,
    hidden: false,
    z: 0,
    expanded: true,
  };

  ids.forEach(id => {
    const layer = state.layers.find(l => l.id === id);
    if (layer) layer.groupId = groupId;
  });

  state.layers.push(groupLayer);
  selectLayer(groupId);
  window.renderAll();
}

export function ungroupSelectedLayers() {
  const ids = getSelectedIds().filter(id => id !== 'BG');
  if (ids.length === 0) return;
  saveHistorySnapshot();

  let newSelection = [];
  ids.forEach(id => {
    const layer = state.layers.find(l => l.id === id);
    if (!layer) return;
    if (layer.isGroup) {
      state.layers.forEach(child => {
        if (child.groupId === id) {
          child.groupId = null;
          newSelection.push(child.id);
        }
      });
      state.layers = state.layers.filter(l => l.id !== id);
    } else if (layer.groupId) {
      layer.groupId = null;
      newSelection.push(layer.id);
    }
  });

  state.selectedIds = newSelection;
  state.selectedId = newSelection[0] || null;
  window.renderAll();
}

export function createGroupFromSelection() {
  if (!state.selectedIds || state.selectedIds.length === 0) return;
  const selectedLayers = state.layers.filter(l => state.selectedIds.includes(l.id));
  if (selectedLayers.length === 0) return;

  const groupId = window.newId();
  const groupLayer = {
    id: groupId,
    isGroup: true,
    groupName: 'Group',
    expanded: true,
    groupId: null,
    z: state.layers.length + 1,
    locked: false,
    hidden: false,
    name: '',
    frameId: state.selectedFrameId,
  };

  selectedLayers.forEach(l => { l.groupId = groupId; });
  state.layers.push(groupLayer);
  selectLayer(groupId);
  window.renderAll();
}

export function ungroupLayer(groupId) {
  const group = state.layers.find(l => l.id === groupId);
  if (!group || !group.isGroup) return;

  saveHistorySnapshot();

  state.layers.forEach(l => {
    if (l.groupId === groupId) {
      l.groupId = group.groupId;
    }
  });

  state.layers = state.layers.filter(l => l.id !== groupId);
  if (state.selectedId === groupId) clearSelection();
  if (state.selectedIds) state.selectedIds = state.selectedIds.filter(x => x !== groupId);

  window.renderAll();
}

export function frameSelection() {
  if (!state.selectedIds || state.selectedIds.length === 0) return;
  const selectedLayers = state.layers.filter(l => state.selectedIds.includes(l.id));
  if (selectedLayers.length === 0) return;

  saveHistorySnapshot();

  const groupId = window.newId();
  const groupLayer = {
    id: groupId,
    isGroup: true,
    groupName: 'Frame',
    expanded: true,
    groupId: null,
    z: state.layers.length + 1,
    locked: false,
    hidden: false,
    name: '',
    frameId: state.selectedFrameId,
  };

  selectedLayers.forEach(l => { l.groupId = groupId; });
  state.layers.push(groupLayer);
  selectLayer(groupId);
  window.renderAll();
}

// ─── CRUD ───────────────────────────────────────────────────────────────────

export function addLayer() {
  saveHistorySnapshot();
  const id = window.newId();
  const w = Math.round(window.currentFrame().width * 0.4);
  const h = Math.round(window.currentFrame().height * 0.5);
  state.layers.push({
    id, deviceSkin: 'browser', image: null,
    x: Math.round((window.currentFrame().width - w) / 2),
    y: Math.round((window.currentFrame().height - h) / 2),
    rotate: 0, scale: 1, width: w, height: h,
    z: state.layers.length + 1,
    locked: false,
    radius: 0, shadow: 'none', style: 'default',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    radiusCorners: null, borderWidth: 0, borderColor: '#000000', imageBox: null,
    opacity: 100, textLayer: false, text: '',
    fontFamily: 'Inter', fontWeight: '400', fontSize: 16,
    lineHeight: 1.5, letterSpacing: 0, textAlign: 'left', verticalAlign: 'top',
    fillColor: '#ffffff', fillOpacity: 100, fillVisible: true, fillType: 'solid',
    effects: [], hidden: false, name: '',
  });
  selectLayer(id);
  window.renderAll();
}

export function deleteLayer(id) {
  if (id === 'BG') return;
  saveHistorySnapshot();
  state.layers = state.layers.filter(l => l.id !== id);
  if (state.selectedId === id) clearSelection();
  if (state.selectedIds) state.selectedIds = state.selectedIds.filter(x => x !== id);
  window.renderAll();
}

export function duplicateLayer(id) {
  const src = state.layers.find(l => l.id === id);
  if (!src) return;
  saveHistorySnapshot();

  if (src.isGroup) {
    const newGroupId = window.newId();

    function duplicateChildren(groupId, newParentId) {
      state.layers
        .filter(l => l.groupId === groupId)
        .forEach(child => {
          const copy = { ...child, id: window.newId(), groupId: newParentId, z: state.layers.length + 1 };
          copy.crop = { ...(child.crop || { top: 0, right: 0, bottom: 0, left: 0 }) };
          copy.imageBox = child.imageBox ? { ...child.imageBox } : null;
          copy.radiusCorners = child.radiusCorners ? { ...child.radiusCorners } : null;
          copy.effects = Array.isArray(child.effects) ? child.effects.map(fx => ({ ...fx })) : [];
          state.layers.push(copy);
          if (child.isGroup) duplicateChildren(child.id, copy.id);
        });
    }
    duplicateChildren(src.id, newGroupId);

    const copy = { ...src, id: newGroupId, z: state.layers.length + 1 };
    state.layers.push(copy);
    selectLayer(newGroupId);
  } else {
    const copy = { ...src, id: window.newId(), x: src.x + 40, y: src.y + 40, z: state.layers.length + 1 };
    copy.crop = { ...(src.crop || { top: 0, right: 0, bottom: 0, left: 0 }) };
    copy.imageBox = src.imageBox ? { ...src.imageBox } : null;
    copy.radiusCorners = src.radiusCorners ? { ...src.radiusCorners } : null;
    copy.effects = Array.isArray(src.effects) ? src.effects.map(fx => ({ ...fx })) : [];
    state.layers.push(copy);
    selectLayer(copy.id);
  }

  window.renderAll();
}

// ─── Z-order ────────────────────────────────────────────────────────────────

export function bringToFront(id) {
  saveHistorySnapshot();
  const l = state.layers.find(x => x.id === id);
  if (!l) return;
  state.layers.sort((a, b) => a.z - b.z);
  state.layers = state.layers.filter(x => x.id !== id);
  state.layers.push(l);
  state.layers.forEach((x, i) => x.z = i + 1);
  window.renderAll();
}

export function sendToBack(id) {
  saveHistorySnapshot();
  const l = state.layers.find(x => x.id === id);
  if (!l) return;
  state.layers.sort((a, b) => a.z - b.z);
  state.layers = state.layers.filter(x => x.id !== id);
  state.layers.unshift(l);
  state.layers.forEach((x, i) => x.z = i + 1);
  window.renderAll();
}

export function moveLayerZ(id, dir) {
  saveHistorySnapshot();
  const idx = state.layers.findIndex(l => l.id === id);
  if (idx < 0) return;
  const swap = idx + dir;
  if (swap < 0 || swap >= state.layers.length) return;
  [state.layers[idx], state.layers[swap]] = [state.layers[swap], state.layers[idx]];
  state.layers.forEach((l, i) => l.z = i + 1);
  window.renderAll();
}

export function moveLayerToFront(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  const maxZ = Math.max(...state.layers.map(l => l.z));
  layer.z = maxZ + 1;
  state.layers.sort((a, b) => a.z - b.z).forEach((l, i) => l.z = i + 1);
  window.renderAll();
}

export function moveLayerToBack(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  const minZ = Math.min(...state.layers.map(l => l.z));
  layer.z = minZ - 1;
  state.layers.sort((a, b) => a.z - b.z).forEach((l, i) => l.z = i + 1);
  window.renderAll();
}

// ─── Helpers ────────────────────────────────────────────────────────────────

export function selectedLayerObj() {
  if (state.selectedId === 'BG') return window.currentFrame().bgLayer;
  return state.layers.find(l => l.id === state.selectedId) || null;
}

export function isLayerLocked(id) {
  if (id === 'BG') return false;
  const l = state.layers.find(x => x.id === id);
  return l ? !!l.locked : false;
}

export function centerLayer(id) {
  const l = id === 'BG' ? window.currentFrame().bgLayer : state.layers.find(x => x.id === id);
  if (!l) return;
  saveHistorySnapshot();
  l.x = Math.round((window.currentFrame().width - l.width) / 2);
  l.y = Math.round((window.currentFrame().height - l.height) / 2);
  window.renderAll();
}

export function _autoName(layer) {
  if (layer.isGroup) return layer.groupName || 'Group';
  if (layer.textLayer) return 'Text · "' + (layer.text || '').substring(0, 12) + '"';
  if (layer.shapeType) return layer.shapeType.charAt(0).toUpperCase() + layer.shapeType.slice(1);
  return (layer.deviceSkin || 'Layer') + ' · L' + layer.id.slice(1);
}

export function renameLayer(id) {
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  const item = document.querySelector(`.layer-item[data-id="${id}"] .layer-name`);
  if (!item) return;

  const currentName = layer.name || _autoName(layer);
  item.innerHTML = '';
  const input = document.createElement('input');
  input.className = 'layer-rename-input';
  input.value = currentName;
  input.style.width = Math.max(60, currentName.length * 7 + 10) + 'px';
  item.appendChild(input);
  input.focus();
  input.select();

  const commit = () => {
    saveHistorySnapshot();
    const val = input.value.trim();
    layer.name = (val === currentName) ? layer.name : val;
    window.renderLayerList();
  };
  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
    if (e.key === 'Escape') { e.preventDefault(); input.value = ''; input.blur(); }
  });
}

export function toggleLayerLock(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  layer.locked = !layer.locked;
  window.renderAll();
}

export function toggleLayerVisibility(id) {
  saveHistorySnapshot();
  const layer = state.layers.find(l => l.id === id);
  if (!layer) return;
  layer.hidden = !layer.hidden;
  window.renderCanvas();
  window.renderLayerList();
}

export function addShape(shapeType) {
  saveHistorySnapshot();
  const id = window.newId();
  const w = Math.round(window.currentFrame().width * 0.2);
  const h = (shapeType === 'line') ? 4 : w;
  
  state.layers.push({
    id, deviceSkin: 'none', image: null,
    shapeType: shapeType, // 'rectangle', 'circle', 'triangle', 'line'
    x: Math.round((window.currentFrame().width - w) / 2),
    y: Math.round((window.currentFrame().height - h) / 2),
    rotate: 0, scale: 1, width: w, height: h,
    z: state.layers.length + 1,
    locked: false,
    radius: (shapeType === 'circle') ? w / 2 : 0, 
    shadow: 'none', style: 'default',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    radiusCorners: null, borderWidth: 2, borderColor: '#000000', imageBox: null,
    opacity: 100, textLayer: false, text: '',
    fontFamily: 'Inter', fontWeight: '400', fontSize: 16,
    lineHeight: 1.5, letterSpacing: 0, textAlign: 'left', verticalAlign: 'top',
    fillColor: '#cfcfd6', fillOpacity: 100, fillVisible: true, fillType: 'solid',
    effects: [], hidden: false, name: shapeType.charAt(0).toUpperCase() + shapeType.slice(1),
  });
  selectLayer(id);
  window.renderAll();
}

export function addTextLayer() {
  saveHistorySnapshot();
  const id = window.newId();
  const w = Math.round(window.currentFrame().width * 0.4);
  const h = 60;
  
  state.layers.push({
    id, deviceSkin: 'none', image: null,
    x: Math.round((window.currentFrame().width - w) / 2),
    y: Math.round((window.currentFrame().height - h) / 2),
    rotate: 0, scale: 1, width: w, height: h,
    z: state.layers.length + 1,
    locked: false,
    radius: 0, shadow: 'none', style: 'none',
    crop: { top: 0, right: 0, bottom: 0, left: 0 },
    radiusCorners: null, borderWidth: 0, borderColor: '#000000', imageBox: null,
    opacity: 100, textLayer: true, text: 'Double click to edit',
    fontFamily: 'Inter', fontWeight: '400', fontSize: 48,
    lineHeight: 1.2, letterSpacing: 0, textAlign: 'center', verticalAlign: 'middle',
    fillColor: '#1d1d1f', fillOpacity: 100, fillVisible: true, fillType: 'solid',
    effects: [], hidden: false, name: 'Text Layer',
  });
  selectLayer(id);
  window.renderAll();
}
