// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Canvas & Layer-List Rendering
//
// renderCanvas: the main canvas rendering orchestrator. Rebuilds every
//   layer-stage + canvas overlays on every call.
// renderLayerList: renders the layer panel on the left sidebar.
//
// Dependencies:
//   - state (singleton)
//   - currentFrame, selectedLayerObj, selectLayer, deleteLayer,
//     moveLayerZ — via window.* (modules)
//   - renderAll — via window.* (render module)
//   - renderLayerEl — via window.* (render-layer module)
//   - fitZoom — via window.* (render module)
//   - _noiseDataUrl, _sceneDataUrl, _applyVfxStyle — via window.* (canvas-fx)
//
// Extraction step 3b of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from '../state.js';

export function renderCanvas() {
  const canvas = document.getElementById('canvas');
  const outer = document.getElementById('canvasOuter');
  if (state.fitToWindow) state.zoom = window.fitZoom();

  outer.style.width = (state.canvas.width * state.zoom) + 'px';
  outer.style.height = (state.canvas.height * state.zoom) + 'px';

  canvas.style.width = state.canvas.width + 'px';
  canvas.style.height = state.canvas.height + 'px';
  canvas.style.transform = `scale(${state.zoom})`;
  canvas.style.background = state.bgGradient || '#0a0a0c';

  const empty = document.getElementById('emptyHint');
  if (empty) empty.style.display = (state.layers.length === 0 && !state.bgLayer) ? 'block' : 'none';

  Array.from(canvas.querySelectorAll('.layer-stage, .canvas-bg-fx, .canvas-scene-overlay, .canvas-vfx-overlay')).forEach(el => el.remove());

  if (state.bgNoise > 0) {
    const fx = document.createElement('div');
    fx.className = 'canvas-bg-fx';
    fx.style.opacity = (state.bgNoise / 100).toFixed(2);
    fx.style.backgroundImage = `url("${window._noiseDataUrl()}")`;
    fx.style.backgroundRepeat = 'repeat';
    fx.style.zIndex = '1';
    canvas.appendChild(fx);
  }

  if (state.shadowScene && state.shadowScene !== 'none') {
    const sc = document.createElement('div');
    sc.className = 'canvas-scene-overlay';
    sc.style.opacity = (state.shadowSceneStrength / 100).toFixed(2);
    sc.style.backgroundImage = `url("${window._sceneDataUrl(state.shadowScene)}")`;
    sc.style.backgroundSize = 'cover';
    sc.style.backgroundPosition = 'center';
    sc.style.zIndex = state.shadowScenePosition === 'overlay' ? '999' : '1';
    canvas.appendChild(sc);
  }

  if (state.vfx && state.vfx !== 'none') {
    const vx = document.createElement('div');
    vx.className = 'canvas-vfx-overlay';
    vx.style.zIndex = '1000';
    window._applyVfxStyle(vx, state.vfx);
    canvas.appendChild(vx);
  }

  if (state.bgLayer) {
    canvas.appendChild(window.renderLayerEl({ ...state.bgLayer, id: 'BG', frame: 'bg', z: 0 }, true));
  }

  state.layers.forEach(layer => canvas.appendChild(window.renderLayerEl(layer, false)));

  document.getElementById('dimChip').textContent = `${state.canvas.width}×${state.canvas.height}`;
  document.getElementById('zoomChip').textContent = Math.round(state.zoom * 100) + '%';
}

export function renderLayerList() {
  const list = document.getElementById('layerList');
  list.innerHTML = '';

  if (state.bgLayer) {
    const bgItem = document.createElement('div');
    bgItem.className = 'layer-item bg-layer' + (state.selectedId === 'BG' ? ' active' : '');
    bgItem.innerHTML = `
      <div class="layer-thumb" style="background-image:url('${state.bgLayer.image}')"></div>
      <div class="layer-meta">
        <div class="layer-name">background</div>
        <div class="layer-frame">x:${state.bgLayer.x} y:${state.bgLayer.y} · z0</div>
      </div>
      <div class="layer-actions">
        <button class="layer-btn" data-act="bg-clear" title="Switch to gradient">✕</button>
      </div>
    `;
    bgItem.onclick = (e) => {
      if (e.target.dataset.act === 'bg-clear') {
        state.bgLayer = null;
        if (state.selectedId === 'BG') state.selectedId = null;
        window.renderAll();
        return;
      }
      window.selectLayer('BG');
    };
    list.appendChild(bgItem);
  }

  if (!state.layers.length && !state.bgLayer) {
    list.innerHTML = '<div class="empty-layers">no layers yet</div>';
    return;
  }

  [...state.layers].sort((a, b) => b.z - a.z).forEach(layer => {
    const item = document.createElement('div');
    item.className = 'layer-item' + (state.selectedId === layer.id ? ' active' : '');
    const thumbStyle = layer.image ? `style="background-image:url('${layer.image}')"` : '';
    item.innerHTML = `
      <div class="layer-thumb" ${thumbStyle}>${layer.image ? '' : '◰'}</div>
      <div class="layer-meta">
        <div class="layer-name">${layer.frame} · L${layer.id.slice(1)} ${layer.locked ? '🔒' : ''}</div>
        <div class="layer-frame">x:${layer.x} y:${layer.y} · z${layer.z}</div>
      </div>
      <div class="layer-actions">
        <button class="layer-btn" data-act="up" title="Bring forward">▲</button>
        <button class="layer-btn" data-act="down" title="Send back">▼</button>
        <button class="layer-btn danger" data-act="del" title="Delete">✕</button>
      </div>
    `;
    item.onclick = (e) => {
      const act = e.target.dataset.act;
      if (act === 'up') window.moveLayerZ(layer.id, +1);
      else if (act === 'down') window.moveLayerZ(layer.id, -1);
      else if (act === 'del') window.deleteLayer(layer.id);
      else window.selectLayer(layer.id);
      e.stopPropagation();
    };
    list.appendChild(item);
  });
}
