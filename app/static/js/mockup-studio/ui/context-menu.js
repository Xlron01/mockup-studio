// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Context Menu
//
// Builds context menu content, handles visibility filtering by type (layer/frame/bg),
// and dispatches actions. Uses popups.js for show/hide.
//
// Extraction step 7b of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from '../state.js';
import { showPopup, hidePopup, closeAllPopups } from './popups.js';
import { selectLayer } from '../selection.js';
import { saveHistorySnapshot } from '../history.js';
import {
  createGroupFromSelection,
  ungroupLayer,
  frameSelection,
  addLayer,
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
} from '../layers.js';
import {
  currentFrame,
  setGradientBg,
  setImageBg,
  autoUpgradeState,
  cleanupGroupsOnLoad,
} from '../frames.js';

let _ctxLayerId = null;
let _ctxType = 'layer';

export function showContextMenu(e, layerId, type) {
  _ctxLayerId = layerId;
  _ctxType = type || 'layer';
  // Bridge: selectLayer is in selection.js
  window.selectLayer(type === 'frame' ? null : layerId);

  // Position snapshot before any DOM mutation
  const mx = e.clientX, my = e.clientY;

  requestAnimationFrame(() => {
    const menu = document.getElementById('layerContextMenu');
    if (!menu) return;
    // Toggle visibility of items based on type
    menu.querySelectorAll('.ctx-menu-item').forEach(item => {
      const a = item.dataset.action;
      if (_ctxType === 'bg') {
        // BG layer: only rename + delete
        item.style.display = (a === 'rename' || a === 'delete') ? '' : 'none';
      } else if (_ctxType === 'frame') {
        // Frame: hide layer-only items
        const layerOnly = ['group','ungroup','frameSelection','bringFront','bringForward','sendBack','sendBackward','lock','hide'];
        item.style.display = layerOnly.includes(a) ? 'none' : '';
      } else {
        item.style.display = '';
      }
    });
    showPopup('layerContextMenu');
    let x = mx, y = my;
    const mw = menu.offsetWidth || 210;
    const mh = menu.offsetHeight || 260;
    if (x + mw > window.innerWidth) x = window.innerWidth - mw - 4;
    if (y + mh > window.innerHeight) y = window.innerHeight - mh - 4;
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
  });
}

export function hideContextMenu() {
  hidePopup('layerContextMenu');
  _ctxLayerId = null;
  _ctxType = 'layer';
}

export function initContextMenu() {
  // Global click to dismiss context menu
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('layerContextMenu');
    if (menu && !menu.contains(e.target)) hideContextMenu();
  });
  // Global contextmenu to prevent browser default on layer items
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.layer-item')) {
      e.preventDefault();
      return;
    }
    if (!e.target.closest('.layer-item')) hideContextMenu();
  });

  // Context menu item click handler
  document.querySelectorAll('#layerContextMenu .ctx-menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = item.dataset.action;
      const id = _ctxLayerId;
      const type = _ctxType;
      hideContextMenu();

      if (type === 'bg') {
        const frame = state.frames.find(f => f.bgLayer);
        if (!frame) return;
        switch (action) {
          case 'rename': {
            const current = frame.bgLayer.name || 'background';
            const name = prompt('Layer name:', current);
            if (name !== null && name.trim()) { frame.bgLayer.name = name.trim(); window.renderAll(); }
            break;
          }
          case 'delete': {
            window.saveHistorySnapshot();
            frame.bgLayer = null;
            window.clearSelection();
            window.renderAll();
            break;
          }
        }
        return;
      }

      if (type === 'frame') {
        const frame = state.frames.find(f => f.id === id);
        if (!frame) return;
        switch (action) {
          case 'rename': {
            const name = prompt('Frame name:', frame.name);
            if (name !== null && name.trim()) { frame.name = name.trim(); window.renderAll(); }
            break;
          }
          case 'duplicate': {
            window.saveHistorySnapshot();
            const newFrame = JSON.parse(JSON.stringify(frame));
            newFrame.id = window.newId();
            newFrame.name = frame.name + ' copy';
            const frameLayers = state.layers.filter(l => l.frameId === frame.id);
            const idMap = {};
            frameLayers.forEach(l => { idMap[l.id] = window.newId(); });
            frameLayers.forEach(l => {
              const clone = JSON.parse(JSON.stringify(l));
              clone.id = idMap[l.id];
              clone.frameId = newFrame.id;
              if (clone.parentId && idMap[clone.parentId]) clone.parentId = idMap[clone.parentId];
              state.layers.push(clone);
            });
            state.frames.push(newFrame);
            state.selectedFrameId = newFrame.id;
            window.renderAll();
            break;
          }
          case 'delete': {
            if (state.frames.length <= 1) return;
            window.saveHistorySnapshot();
            state.layers = state.layers.filter(l => l.frameId !== frame.id);
            state.frames = state.frames.filter(f => f.id !== frame.id);
            if (state.selectedFrameId === frame.id) state.selectedFrameId = state.frames[0]?.id || null;
            window.clearSelection();
            window.renderAll();
            break;
          }
        }
        return;
      }

      if (!id && id !== 'BG') return;
      switch (action) {
        case 'group':
          window.createGroupFromSelection();
          break;
        case 'ungroup': {
          const layer = state.layers.find(l => l.id === id);
          if (layer && layer.isGroup) window.ungroupLayer(id);
          break;
        }
        case 'frameSelection':
          window.frameSelection();
          break;
        case 'bringFront':
          window.bringToFront(id);
          break;
        case 'bringForward':
          window.moveLayerZ(id, 'up');
          break;
        case 'sendBack':
          window.sendToBack(id);
          break;
        case 'sendBackward':
          window.moveLayerZ(id, 'down');
          break;
        case 'rename':
          window.renameLayer(id);
          break;
        case 'duplicate':
          window.duplicateLayer(id);
          break;
        case 'delete':
          window.saveHistorySnapshot();
          window.deleteLayer(id);
          break;
        case 'lock':
          window.toggleLayerLock(id);
          break;
        case 'hide':
          window.toggleLayerVisibility(id);
          break;
      }
    });
  });
}
