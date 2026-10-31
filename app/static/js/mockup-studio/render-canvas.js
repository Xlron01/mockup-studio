import { state } from './state.js';
import { _esc } from './utils.js';

export function renderCanvas() {
  const viewportEl = document.getElementById('canvasViewport');
  const outer = document.getElementById('canvasOuter');
  if (!outer) return;

  // We are rendering an infinite canvas.
  // The outer wrapper gets the pan/zoom transforms.
  // Note: We need a large conceptual size for the pan bounds, or we just transform outer directly.
  outer.style.transformOrigin = '0 0';
  outer.style.transform = `translate(${state.viewport.panX}px, ${state.viewport.panY}px) scale(${state.viewport.zoom})`;
  outer.style.width = '0px'; // Dimensions don't restrict children
  outer.style.height = '0px';

  // Empty the outer container first
  outer.innerHTML = '';

  const empty = document.getElementById('emptyHint');
  if (empty) empty.style.display = (state.frames.length === 0) ? 'block' : 'none';

  // Render each frame
  state.frames.forEach(frame => {
    const fContainer = document.createElement('div');
    fContainer.className = 'frame-container' + (state.selectedFrameId === frame.id ? ' active' : '');
    fContainer.id = frame.id;
    fContainer.style.left = frame.x + 'px';
    fContainer.style.top = frame.y + 'px';
    fContainer.style.width = frame.width + 'px';
    fContainer.style.height = frame.height + 'px';
    fContainer.style.background = frame.bgGradient || '#0a0a0c';
    if (!frame.clipContent) fContainer.style.overflow = 'visible';

    // Frame Label
    const fLabel = document.createElement('div');
    fLabel.className = 'frame-label';
    fLabel.textContent = frame.name || 'Frame';
    fContainer.appendChild(fLabel);

    // Frame FX Overlays
    if (frame.bgNoise > 0) {
      const fx = document.createElement('div');
      fx.className = 'canvas-bg-fx';
      fx.style.opacity = (frame.bgNoise / 100).toFixed(2);
      fx.style.backgroundImage = `url("${window._noiseDataUrl ? window._noiseDataUrl() : ''}")`;
      fx.style.backgroundRepeat = 'repeat';
      fx.style.zIndex = '1';
      fContainer.appendChild(fx);
    }

    if (frame.shadowScene && frame.shadowScene !== 'none') {
      const sc = document.createElement('div');
      sc.className = 'canvas-scene-overlay';
      sc.style.opacity = (frame.shadowSceneStrength / 100).toFixed(2);
      sc.style.backgroundImage = `url("${window._sceneDataUrl ? window._sceneDataUrl(frame.shadowScene) : ''}")`;
      sc.style.backgroundSize = 'cover';
      sc.style.backgroundPosition = 'center';
      sc.style.zIndex = frame.shadowScenePosition === 'overlay' ? '999' : '1';
      fContainer.appendChild(sc);
    }

    if (frame.vfx && frame.vfx !== 'none') {
      const vx = document.createElement('div');
      vx.className = 'canvas-vfx-overlay';
      vx.style.zIndex = '1000';
      if (window._applyVfxStyle) window._applyVfxStyle(vx, frame.vfx);
      fContainer.appendChild(vx);
    }

    // BG Layer
    if (frame.bgLayer) {
      fContainer.appendChild(window.renderLayerEl({ ...frame.bgLayer, id: 'BG_' + frame.id, deviceSkin: 'bg', z: 0 }, true));
    }

    // Regular Layers for this frame
    const frameLayers = state.layers.filter(l => l.frameId === frame.id);
    frameLayers.forEach(layer => {
      fContainer.appendChild(window.renderLayerEl(layer, false));
    });

    outer.appendChild(fContainer);
  });

  const dimChip = document.getElementById('dimChip');
  if (dimChip) {
    if (state.frames.length === 1) {
      dimChip.textContent = `${state.frames[0].width}×${state.frames[0].height}`;
    } else {
      dimChip.textContent = `${state.frames.length} frames`;
    }
  }

  const zoomChip = document.getElementById('zoomChip');
  if (zoomChip) zoomChip.textContent = Math.round(state.viewport.zoom * 100) + '%';
}

export function renderLayerList() {
  const list = document.getElementById('layerList');
  if (!list) return;
  list.innerHTML = '';

  if (state.frames.length === 0) {
    list.innerHTML = '<div class="empty-layers">no layers yet</div>';
    return;
  }

  // Group layers by frame
  state.frames.forEach(frame => {
    // Frame header
    const fHeader = document.createElement('div');
    fHeader.className = 'frame-list-header';
    fHeader.style.cssText = 'padding: 8px 12px; font-weight: 600; font-size: 11px; color: var(--ink-2); display: flex; align-items: center; cursor: pointer;';
    fHeader.textContent = `◰ ${frame.name || 'Frame'}`;
    fHeader.onclick = () => {
      state.selectedFrameId = frame.id;
      window.clearSelection();
    };
    if (state.selectedFrameId === frame.id && !state.selectedIds?.length && !state.selectedId) {
      fHeader.style.color = 'var(--accent-strong)';
    }
    list.appendChild(fHeader);

    // BG Layer
    if (frame.bgLayer) {
      const bgItem = document.createElement('div');
      bgItem.className = 'layer-item bg-layer' + (state.selectedId === 'BG_' + frame.id ? ' active' : '');
      bgItem.innerHTML = `
        <div class="layer-thumb" style="background-image:url('${frame.bgLayer.image}')"></div>
        <div class="layer-meta">
          <div class="layer-name">background</div>
          <div class="layer-frame">x:${frame.bgLayer.x} y:${frame.bgLayer.y} · z0</div>
        </div>
        <div class="layer-actions">
          <button class="layer-btn" data-act="bg-clear" title="Switch to gradient">✕</button>
        </div>
      `;
      bgItem.onclick = (e) => {
        if (e.target.dataset.act === 'bg-clear') {
          frame.bgLayer = null;
          if (state.selectedId === 'BG_' + frame.id) state.selectedId = null;
          window.renderAll();
          return;
        }
        window.selectLayer('BG_' + frame.id);
      };
      list.appendChild(bgItem);
    }

    const frameLayers = state.layers.filter(l => l.frameId === frame.id);
    [...frameLayers].sort((a, b) => b.z - a.z).forEach(layer => {
      const item = document.createElement('div');
      const isSelected = (state.selectedIds && state.selectedIds.includes(layer.id)) || state.selectedId === layer.id;
      item.className = 'layer-item' + (isSelected ? ' active' : '');

      // Determine icon and display name
      let icon = '◰';
      if (layer.isGroup)           icon = '▤';
      else if (layer.textLayer)    icon = 'T';
      else if (layer.shapeType === 'rectangle') icon = '▢';
      else if (layer.shapeType === 'circle')    icon = '○';
      else if (layer.shapeType === 'triangle')  icon = '△';
      else if (layer.shapeType === 'line')      icon = '─';
      else if (layer.image)        icon = '⊞';

      const displayName = layer.name || layer.deviceSkin || (layer.textLayer ? 'Text' : 'Layer');
      const thumbStyle = layer.image ? `style="background-image:url('${layer.image}')"` : '';

      item.innerHTML = `
        <div class="layer-thumb" ${thumbStyle}>${layer.image ? '' : `<span style="font-size:12px;line-height:1">${icon}</span>`}</div>
        <div class="layer-meta">
          <div class="layer-name">${_esc(displayName)} ${layer.locked ? '🔒' : ''} ${layer.hidden ? '👁' : ''}</div>
          <div class="layer-frame">${layer.x},${layer.y} · ${layer.width}×${layer.height}</div>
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
        else window.selectLayer(layer.id, e.shiftKey || e.metaKey);
        e.stopPropagation();
      };
      list.appendChild(item);
    });
  });
}
