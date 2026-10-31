// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Right Panel (Layer Controls)
//
// Everything that renders into #layerControls: crop UI, quick actions,
// frame picker, image picker, position/size/rotate/scale sliders,
// style grid, border/radius controls, stroke, shadow.
//
// Also includes the small helpers it calls:
//   _updateMatchBgResButton, renderGradientGrid, _resizeLayerToMedia,
//   _buildPickerThumb, renderBgImagePicker, _wireCanvasFxControls.
//
// Dependencies:
//   - state (singleton)
//   - currentFrame, selectedLayerObj, selectLayer, deleteLayer,
//     duplicateLayer, centerLayer, bringToFront, sendToBack,
//     moveLayerZ — via window.* (modules)
//   - setGradientBg, setImageBg — via window.* (modules)
//   - BORDER_PRESETS — via window.* (constants)
//   - fitZoom, renderAll, syncInputs — via window.* (modules)
//   - updateSelectedLayerStage, updateCanvasSelection,
//     enterCropMode, exitCropMode — via window.* (transform)
//   - renderCanvas — via window.* (legacy, not yet extracted)
//
// Extraction step 2 of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from '../state.js';
import { getLayerCapabilities } from '../capabilities.js';
import { currentFrame } from '../frames.js';
import { selectedLayerObj } from '../layers.js';
import { GRADIENTS } from '../constants.js';
import { _esc } from '../utils.js';

// ─── _updateMatchBgResButton ───────────────────────────────────────────────
export function _updateMatchBgResButton() {
  const btn = document.getElementById('matchBgResBtn');
  const hint = document.getElementById('matchBgResHint');
  if (!btn || !hint) return;
  if (!state.bgLayer || !state.bgLayer.image) {
    btn.style.display = 'none';
    return;
  }
  const url = state.bgLayer.image;
  if (/\.(mp4|webm|mov|m4v)$/i.test(url) || url.startsWith('data:video/')) {
    btn.style.display = 'none';
    return;
  }
  const probe = new Image();
  probe.onload = () => {
    const w = probe.naturalWidth, h = probe.naturalHeight;
    if (!w || !h) { btn.style.display = 'none'; return; }
    if (w === state.canvas.width && h === state.canvas.height) {
      btn.style.display = 'none';
      return;
    }
    btn.style.display = '';
    hint.textContent = `${w}×${h}`;
    btn.onclick = () => {
      state.canvas.width = w;
      state.canvas.height = h;
      const cw = document.getElementById('canvasW');
      const ch = document.getElementById('canvasH');
      if (cw) cw.value = w;
      if (ch) ch.value = h;
      if (state.bgLayer) {
        state.bgLayer.width = w;
        state.bgLayer.height = h;
        state.bgLayer.x = 0;
        state.bgLayer.y = 0;
      }
      if (state.fitToWindow) state.zoom = window.fitZoom();
      window.renderAll();
      btn.style.display = 'none';
    };
  };
  probe.onerror = () => { btn.style.display = 'none'; };
  probe.src = url;
}

// ─── renderGradientGrid ────────────────────────────────────────────────────
export function renderGradientGrid() {
  const grid = document.getElementById('gradientGrid');
  grid.innerHTML = '';
  GRADIENTS.forEach(bg => {
    const sw = document.createElement('div');
    sw.className = 'bg-swatch' + (state.bgGradient === bg.value && !state.bgLayer ? ' active' : '');
    sw.style.background = bg.value;
    sw.dataset.name = bg.name;
    sw.onclick = () => window.setGradientBg(bg.value);
    grid.appendChild(sw);
  });
}

// ─── _resizeLayerToMedia ───────────────────────────────────────────────────
export function _resizeLayerToMedia(layer, url) {
  if (!url || !layer) return;
  const isVid = (typeof window.isVideoSrc === 'function') && window.isVideoSrc(url);
  const fit = (w, h) => {
    if (!w || !h) return;
    const cw = state.canvas.width, ch = state.canvas.height;
    const k = Math.min(cw / w, ch / h, 1);
    const nw = Math.max(40, Math.round(w * k));
    const nh = Math.max(30, Math.round(h * k));
    layer.width = nw; layer.height = nh;
    if (layer.x + nw > cw) layer.x = Math.max(0, Math.round((cw - nw) / 2));
    if (layer.y + nh > ch) layer.y = Math.max(0, Math.round((ch - nh) / 2));
    if (typeof window.updateSelectedLayerStage === 'function' && state.selectedId === layer.id) {
      window.updateSelectedLayerStage();
    } else if (typeof window.renderCanvas === 'function') {
      window.renderCanvas();
    }
    if (typeof window.syncInputs === 'function' && state.selectedId === layer.id) window.syncInputs(layer);
  };
  if (isVid) {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'metadata';
    v.onloadedmetadata = () => fit(v.videoWidth, v.videoHeight);
    v.onerror = () => {};
    v.src = url;
  } else {
    const im = new Image();
    im.onload = () => fit(im.naturalWidth, im.naturalHeight);
    im.onerror = () => {};
    im.src = url;
  }
}

// ─── _buildPickerThumb ─────────────────────────────────────────────────────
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

// ─── renderBgImagePicker ───────────────────────────────────────────────────
export function renderBgImagePicker() {
  const picker = document.getElementById('bgImagePicker');
  picker.innerHTML = '';
  if (!state.availableImages.length) {
    picker.innerHTML = '<div class="pick-loading">drop images/videos into ControlRoom/images/</div>';
    return;
  }
  state.availableImages.forEach(media => {
    const isActive = state.bgLayer && state.bgLayer.image === media.url;
    picker.appendChild(_buildPickerThumb(media, () => window.setImageBg(media.url), isActive));
  });
}

// ─── renderLayerControls ───────────────────────────────────────────────────
export function renderLayerControls() {
  const root = document.getElementById('layerControls');
  const panelNoSel = document.getElementById('panelNoSelection');

  if (!state.selectedIds || state.selectedIds.length === 0) {
    if (panelNoSel) panelNoSel.style.display = 'block';
    if (root) root.style.display = 'none';
    return;
  }

  if (panelNoSel) panelNoSel.style.display = 'none';
  if (root) root.style.display = 'block';
  if (state.selectedIds.length > 1) {
    // P4-2: Align & Distribute toolbar for multi-selection
    const ids = state.selectedIds;
    const layers = ids.map(id => state.layers.find(l => l.id === id)).filter(Boolean);

    root.innerHTML = `
      <div style="padding:8px 0 4px;font-size:11px;color:var(--ink-2);">${ids.length} layers selected</div>
      <div class="section-label" style="margin-top:10px;">Align</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
        <button class="btn-secondary" id="alignLeft"    title="Align Left edges">⬡L</button>
        <button class="btn-secondary" id="alignCenterH" title="Align Centers (H)">⬡C</button>
        <button class="btn-secondary" id="alignRight"   title="Align Right edges">⬡R</button>
        <button class="btn-secondary" id="alignTop"     title="Align Top edges">⬡T</button>
        <button class="btn-secondary" id="alignCenterV" title="Align Centers (V)">⬡M</button>
        <button class="btn-secondary" id="alignBottom"  title="Align Bottom edges">⬡B</button>
      </div>
      <div class="section-label">Distribute</div>
      <div style="display:flex;gap:4px;margin-bottom:12px;">
        <button class="btn-secondary" id="distH" title="Distribute Horizontally" style="flex:1">⇔ H</button>
        <button class="btn-secondary" id="distV" title="Distribute Vertically"   style="flex:1">⇕ V</button>
      </div>
      <div class="section-label">Opacity</div>
      <input type="range" id="multiOpacity" min="0" max="100" value="${layers[0]?.opacity ?? 100}" style="width:100%;margin-bottom:4px;">
    `;

    function saveAndRender() {
      window.saveHistorySnapshot && window.saveHistorySnapshot();
      window.renderAll();
    }

    const minX  = () => Math.min(...layers.map(l => l.x));
    const maxR  = () => Math.max(...layers.map(l => l.x + l.width));
    const minY  = () => Math.min(...layers.map(l => l.y));
    const maxB  = () => Math.max(...layers.map(l => l.y + l.height));

    root.querySelector('#alignLeft').onclick    = () => { const v = minX(); layers.forEach(l => { l.x = v; }); saveAndRender(); };
    root.querySelector('#alignRight').onclick   = () => { const v = maxR(); layers.forEach(l => { l.x = v - l.width; }); saveAndRender(); };
    root.querySelector('#alignTop').onclick     = () => { const v = minY(); layers.forEach(l => { l.y = v; }); saveAndRender(); };
    root.querySelector('#alignBottom').onclick  = () => { const v = maxB(); layers.forEach(l => { l.y = v - l.height; }); saveAndRender(); };
    root.querySelector('#alignCenterH').onclick = () => {
      const cx = (minX() + maxR()) / 2;
      layers.forEach(l => { l.x = Math.round(cx - l.width / 2); });
      saveAndRender();
    };
    root.querySelector('#alignCenterV').onclick = () => {
      const cy = (minY() + maxB()) / 2;
      layers.forEach(l => { l.y = Math.round(cy - l.height / 2); });
      saveAndRender();
    };

    // P4-3: Distribute (needs >= 3 layers)
    root.querySelector('#distH').onclick = () => {
      if (layers.length < 3) return;
      const sorted = [...layers].sort((a, b) => a.x - b.x);
      const totalGap = maxR() - minX() - sorted.reduce((s, l) => s + l.width, 0);
      const step = totalGap / (sorted.length - 1);
      let cx = sorted[0].x + sorted[0].width;
      for (let i = 1; i < sorted.length - 1; i++) {
        sorted[i].x = Math.round(cx + step);
        cx = sorted[i].x + sorted[i].width;
      }
      saveAndRender();
    };
    root.querySelector('#distV').onclick = () => {
      if (layers.length < 3) return;
      const sorted = [...layers].sort((a, b) => a.y - b.y);
      const totalGap = maxB() - minY() - sorted.reduce((s, l) => s + l.height, 0);
      const step = totalGap / (sorted.length - 1);
      let cy = sorted[0].y + sorted[0].height;
      for (let i = 1; i < sorted.length - 1; i++) {
        sorted[i].y = Math.round(cy + step);
        cy = sorted[i].y + sorted[i].height;
      }
      saveAndRender();
    };

    // Multi-opacity
    const multiOp = root.querySelector('#multiOpacity');
    if (multiOp) {
      multiOp.oninput = () => {
        const v = parseInt(multiOp.value, 10);
        layers.forEach(l => { l.opacity = v; });
        window.renderAll();
      };
    }

    return;
  }
  const layer = selectedLayerObj();
  const isBg = state.selectedId === 'BG';
  const caps = getLayerCapabilities(layer);

  // Crop mode: collapse panel to focused crop UI
  const inCrop = state.cropMode && state.cropTargetId === layer.id;
  if (inCrop) {
    const c = layer.crop || { top: 0, right: 0, bottom: 0, left: 0 };
    root.innerHTML = `
      <div class="crop-mode-banner">
        <b>✂ Crop mode</b><br>
        Drag the 4 amber handles on the canvas, or tweak the sliders
        below. Hit <b>Done</b> to bake the crop into the layer — the
        layer will then behave like a freshly added one at the new
        size. <b>Cancel</b> restores the layer.
      </div>
      <div class="crop-grid">
        ${[
          ['top',    'Top',    c.top    || 0],
          ['right',  'Right',  c.right  || 0],
          ['bottom', 'Bottom', c.bottom || 0],
          ['left',   'Left',   c.left   || 0],
        ].map(([k, lbl, v]) => `
          <div class="crop-cell">
            <div class="crop-cell-label"><span>${lbl}</span><span class="v" id="cropV_${k}">${v}%</span></div>
            <input type="range" id="cropS_${k}" min="0" max="95" step="1" value="${v}">
          </div>
        `).join('')}
      </div>
      <div class="crop-mode-actions">
        <button class="btn-primary" id="cropDoneBtn">✓ Done</button>
        <button class="btn-secondary" id="cropCancelBtn">✕ Cancel</button>
      </div>
    `;
    ['top','right','bottom','left'].forEach(side => {
      const s = root.querySelector('#cropS_' + side);
      const v = root.querySelector('#cropV_' + side);
      if (!s) return;
      s.addEventListener('input', () => {
        layer.crop[side] = parseInt(s.value, 10) || 0;
        if (v) v.textContent = layer.crop[side] + '%';
        window.updateSelectedLayerStage();
        window.updateCanvasSelection();
      });
    });
    root.querySelector('#cropDoneBtn').addEventListener('click', () => {
      window.exitCropMode({ commit: true });
    });
    root.querySelector('#cropCancelBtn').addEventListener('click', () => {
      window.exitCropMode({ commit: false });
    });
    return;
  }

  const lockToggle = isBg ? '' : `
    <button class="btn-secondary ${layer.locked ? 'active' : ''}" data-q="lock" title="Lock layer">🔒</button>`;
  const cropToggle = isBg ? '' : `
    <button class="btn-secondary ${state.cropMode && state.cropTargetId === layer.id ? 'active' : ''}"
            data-q="crop-mode" title="Crop on canvas (Esc to exit)">✂</button>`;

  root.innerHTML = `
    <div class="quick-actions">
      ${isBg ? '' : '<button class="btn-secondary" data-q="dup" title="Duplicate (Ctrl+D)">⎘</button>'}
      <button class="btn-secondary" data-q="center" title="Center on canvas">⊕</button>
      ${isBg ? '' : '<button class="btn-secondary" data-q="front" title="Bring to front">⤴</button>'}
      ${isBg ? '' : '<button class="btn-secondary" data-q="back" title="Send to back">⤵</button>'}
      ${cropToggle}
      ${lockToggle}
      ${isBg ? '' : '<button class="btn-secondary" data-q="del" title="Delete (Del)" style="grid-column: span 6; color: var(--danger)">✕ Delete</button>'}
    </div>

    ${(!caps.deviceSkin || isBg) ? '' : `
    <div class="section-label" style="margin-top:8px"><span>FRAME</span></div>
    <div class="option-grid" id="frameGrid">
      <button class="option-card ${layer.deviceSkin === 'browser' ? 'active' : ''}" data-device-skin="browser"><span class="option-card-icon">▢</span>Browser</button>
      <button class="option-card ${layer.deviceSkin === 'phone' ? 'active' : ''}" data-device-skin="phone"><span class="option-card-icon">▯</span>Phone</button>
      <button class="option-card ${layer.deviceSkin === 'laptop' ? 'active' : ''}" data-device-skin="laptop"><span class="option-card-icon">◰</span>Laptop</button>
      <button class="option-card ${layer.deviceSkin === 'tablet' ? 'active' : ''}" data-device-skin="tablet"><span class="option-card-icon">▭</span>Tablet</button>
      <button class="option-card ${layer.deviceSkin === 'none' ? 'active' : ''}" data-device-skin="none" style="grid-column:span 2"><span class="option-card-icon">○</span>No frame</button>
    </div>`}

    ${!caps.imagePicker ? '' : `
    <div class="section-label" style="margin-top:12px"><span>IMAGE</span></div>
    <div class="image-picker" id="layerImagePicker">${state.availableImages.length === 0 ? '<div class="pick-loading">no images</div>' : ''}</div>
    <label class="upload-mini">
      ↑ Upload screenshot or video
      <input type="file" accept="image/*,video/*" id="layerUpload" style="display:none">
    </label>
    <input type="text" class="url-input" id="layerUrlInput" placeholder="https://…">
    `}

    ${isBg ? '' : `
    <div class="section-label" style="margin-top:12px"><span>POSITION & SIZE</span></div>`}
    ${!caps.resize || isBg ? '' : `
    <div class="field-row">
      <label>X</label><input class="num-input" type="number" id="lc_x" value="${layer.x}">
      <label>Y</label><input class="num-input" type="number" id="lc_y" value="${layer.y}">
    </div>
    <div class="field-row">
      <label>W</label><input class="num-input" type="number" id="lc_w" value="${layer.width}">
      <label>H</label><input class="num-input" type="number" id="lc_h" value="${layer.height}">
    </div>

    <div class="slider-row" style="margin-top:10px">
      <div class="slider-label">
        <span>Rotate</span>
        <span class="slider-value" id="lc_rv_wrap"
              title="Click to reset to 0°"
              style="cursor:pointer;user-select:none">
          <span id="lc_rv">${layer.rotate || 0}</span>°
        </span>
      </div>
      <input type="range" id="lc_rotate" min="-180" max="180" step="1" value="${layer.rotate || 0}">
    </div>
    <div class="slider-row">
      <div class="slider-label">
        <span>Scale</span>
        <span class="slider-value" id="lc_sv_wrap"
              title="Click to reset to 100%"
              style="cursor:pointer;user-select:none">
          <span id="lc_sv">${((layer.scale || 1)*100).toFixed(0)}</span>%
        </span>
      </div>
      <input type="range" id="lc_scale" min="10" max="300" value="${((layer.scale || 1)*100).toFixed(0)}">
    </div>

    `}
    ${!caps.fill ? '' : `
    <div class="section-label" style="margin-top:12px"><span>${caps.typography ? 'TEXT COLOR' : 'FILL'}</span></div>
    <div class="field-row">
      <input type="color" id="lc_fillcolor"
             value="${layer.fillColor || '#cfcfd6'}"
             style="grid-column: span 2; height: 28px; padding: 2px; cursor: pointer">
      <label>Opacity</label>
      <input class="num-input" type="number" id="lc_fillopacity" min="0" max="100" value="${layer.fillOpacity != null ? layer.fillOpacity : 100}">
    </div>
    `}

    ${!caps.typography ? '' : `
    <div class="section-label" style="margin-top:12px"><span>TYPOGRAPHY</span></div>
    <div class="field-row">
      <label>Font</label>
      <select id="lc_font" class="num-input" style="grid-column:span 3">
        ${['Inter','Roboto','DM Sans','Plus Jakarta Sans','Outfit','Sora','Space Grotesk','IBM Plex Mono','Playfair Display','Merriweather'].map(f =>
          `<option value="${f}" ${(layer.fontFamily||'Inter')===f?'selected':''}>${f}</option>`
        ).join('')}
      </select>
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Size</label>
      <input class="num-input" type="number" id="lc_fontSize" min="4" max="400" value="${layer.fontSize||16}">
      <label>Weight</label>
      <select id="lc_fontWeight" class="num-input">
        ${[['100','Thin'],['200','ExLight'],['300','Light'],['400','Regular'],['500','Medium'],['600','SemiBold'],['700','Bold'],['800','ExBold'],['900','Black']].map(([v,l]) =>
          `<option value="${v}" ${(layer.fontWeight||'400')===v?'selected':''}>${l}</option>`
        ).join('')}
      </select>
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Align</label>
      <div style="display:flex;gap:4px;grid-column:span 3">
        ${[['left','←'],['center','↔'],['right','→']].map(([v,ic]) =>
          `<button class="btn-secondary ${(layer.textAlign||'left')===v?'active':''}" data-textalign="${v}" style="flex:1;padding:4px">${ic}</button>`
        ).join('')}
      </div>
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Line H</label>
      <input class="num-input" type="number" id="lc_lineH" min="0.5" max="4" step="0.1" value="${layer.lineHeight||1.5}">
      <label>Spacing</label>
      <input class="num-input" type="number" id="lc_letterSpacing" min="-5" max="50" step="0.5" value="${layer.letterSpacing||0}">
    </div>
    <div class="section-label" style="margin-top:10px"><span>TEXT BACKGROUND</span></div>
    <div class="field-row">
      <input type="color" id="lc_textbg"
             value="${layer.textBgColor || '#00000000'}"
             style="grid-column: span 2; height: 28px; padding: 2px; cursor: pointer">
      <label>Opacity</label>
      <input class="num-input" type="number" id="lc_textbgopacity" min="0" max="100" value="${layer.textBgOpacity != null ? layer.textBgOpacity : 0}">
    </div>
    `}

    ${(!caps.fill || caps.typography) ? '' : `
    <div class="section-label" style="margin-top:12px"><span>STYLE</span></div>
    <div class="style-grid">
      ${[
        ['default',      'Default',      'linear-gradient(135deg,#e8e8ec,#cfcfd6)'],
        ['glass_light',  'Glass Light',  'linear-gradient(135deg,rgba(255,255,255,0.6),rgba(255,255,255,0.25)),linear-gradient(135deg,#d8d8e0,#b8b8c2)'],
        ['glass_dark',   'Glass Dark',   'linear-gradient(135deg,rgba(40,42,50,0.7),rgba(20,22,28,0.45))'],
        ['liquid_glass', 'Liquid',       'linear-gradient(135deg,rgba(255,180,90,0.9),rgba(255,90,140,0.7),rgba(100,140,255,0.85))'],
        ['inset_light',  'Inset Light',  'linear-gradient(135deg,#f3f3f5,#e0e0e6)'],
        ['inset_dark',   'Inset Dark',   'linear-gradient(135deg,#3a3c44,#1e2026)'],
        ['outline',      'Outline',      'transparent'],
        ['border',       'Border',       'linear-gradient(135deg,#fff,#f0f0f4)'],
      ].map(([k, lbl, swatch]) => `
        <button class="style-card ${(layer.style || 'default') === k ? 'active' : ''}"
                data-style="${k}" title="${lbl}">
          <span class="style-swatch" style="background:${swatch};
                       ${k === 'outline' ? 'border:2px solid rgba(255,255,255,0.5);' : ''}
                       ${k === 'border' ? 'box-shadow: inset 0 0 0 4px rgba(255,255,255,0.85);' : ''}"></span>
          <span class="style-label">${lbl}</span>
        </button>
      `).join('')}
    </div>`}

    ${!caps.cornerRadius ? '' : `
    <div class="section-label" style="margin-top:14px"><span>BORDER</span></div>
    <div class="border-row">
      ${[['sharp','▢ Sharp'], ['curved','▣ Curved'], ['round','● Round']].map(([k, lbl]) => `
        <button class="border-card" data-border="${k}">${lbl}</button>
      `).join('')}
    </div>
    <div class="slider-row" style="margin-top:6px">
      <div class="slider-label">
        <span>Radius (all)</span>
        <span class="slider-value" id="lc_radv_wrap" title="Click to reset to 0"
              style="cursor:pointer;user-select:none">
          <span id="lc_radv">${layer.radius || 0}</span>px
        </span>
      </div>
      <input type="range" id="lc_radius" min="0" max="400" value="${layer.radius || 0}">
    </div>
    `}
    ${!caps.perCornerRadius ? '' : `
    <div class="crop-grid" style="margin-top:6px">
      ${[
        ['tl','TL',(layer.radiusCorners && layer.radiusCorners.tl) || 0],
        ['tr','TR',(layer.radiusCorners && layer.radiusCorners.tr) || 0],
        ['bl','BL',(layer.radiusCorners && layer.radiusCorners.bl) || 0],
        ['br','BR',(layer.radiusCorners && layer.radiusCorners.br) || 0],
      ].map(([k, lbl, v]) => `
        <div class="crop-cell">
          <div class="crop-cell-label"><span>${lbl}</span><span class="v" id="cornerV_${k}">${v}px</span></div>
          <input type="range" id="cornerS_${k}" min="0" max="400" step="1" value="${v}">
        </div>
      `).join('')}
    </div>
    `}
    ${!caps.stroke ? '' : `
    <div class="slider-row" style="margin-top:8px">
      <div class="slider-label">
        <span>Stroke</span>
        <span class="slider-value"><span id="lc_strokev">${layer.borderWidth || 0}</span>px</span>
      </div>
      <input type="range" id="lc_stroke" min="0" max="40" value="${layer.borderWidth || 0}">
    </div>
    <div class="field-row" style="margin-top:6px">
      <label>Colour</label>
      <input type="color" id="lc_strokecolor"
             value="${layer.borderColor || '#000000'}"
             style="grid-column: span 3; height: 28px; padding: 2px; cursor: pointer">
    </div>
    `}
    ${!caps.shadow ? '' : `
    <div class="section-label" style="margin-top:12px"><span>SHADOW</span></div>
    <div class="field-row" style="margin-top:4px">
      ${['none','sm','md','lg','xl'].map(k =>
        `<button class="btn-secondary ${(layer.shadow||'none')===k?'active':''}" data-shadow="${k}" style="flex:1;font-size:10px;padding:3px 0">${k}</button>`
      ).join('')}
    </div>
    `}
  `;

  // Quick actions
  root.querySelectorAll('[data-q]').forEach(btn => {
    btn.onclick = () => {
      const id = state.selectedId;
      switch (btn.dataset.q) {
        case 'dup': window.duplicateLayer(id); break;
        case 'center': window.centerLayer(id); break;
        case 'front': window.bringToFront(id); break;
        case 'back': window.sendToBack(id); break;
        case 'lock':
          if (id !== 'BG') {
            const l = state.layers.find(x => x.id === id);
            if (l) { l.locked = !l.locked; window.renderAll(); }
          }
          break;
        case 'del': window.deleteLayer(id); break;
        case 'crop-mode':
          if (id === 'BG') break;
          if (state.cropMode && state.cropTargetId === id) {
            window.exitCropMode();
          } else {
            window.enterCropMode(id);
          }
          renderLayerControls();
          break;
      }
    };
  });

  // Device skin buttons
  root.querySelectorAll('[data-device-skin]').forEach(btn => {
    btn.onclick = () => {
      layer.deviceSkin = btn.dataset.deviceSkin;
      root.querySelectorAll('[data-device-skin]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderAll();
    };
  });

  // Image picker
  const picker = root.querySelector('#layerImagePicker');
  if (picker && state.availableImages.length) {
    state.availableImages.forEach(media => {
      const isActive = layer.image === media.url;
      picker.appendChild(_buildPickerThumb(media, () => {
        layer.image = media.url;
        window.renderAll();
        _resizeLayerToMedia(layer, media.url);
      }, isActive));
    });
  }
  const upload = root.querySelector('#layerUpload');
  if (upload) upload.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      layer.image = ev.target.result;
      window.renderAll();
      _resizeLayerToMedia(layer, ev.target.result);
    };
    reader.readAsDataURL(f);
  });
  const urlInput = root.querySelector('#layerUrlInput');
  if (urlInput) urlInput.addEventListener('change', e => {
    if (e.target.value) {
      const url = e.target.value.trim();
      layer.image = url;
      window.renderAll();
      _resizeLayerToMedia(layer, url);
    }
  });

  // Position / size inputs
  ['x','y','w','h'].forEach(k => {
    const el = root.querySelector('#lc_' + k);
    if (!el) return;
    el.addEventListener('input', () => {
      const v = parseInt(el.value, 10) || 0;
      if (k === 'w') layer.width = v;
      else if (k === 'h') layer.height = v;
      else layer[k] = v;
      window.updateSelectedLayerStage();
    });
  });

  // Rotate (P5-3: Shift → snap to 15°)
  const rot = root.querySelector('#lc_rotate');
  if (rot) rot.addEventListener('input', (ev) => {
    let v = parseInt(rot.value, 10);
    if (ev.shiftKey) {
      v = Math.round(v / 15) * 15;
      rot.value = v;
    } else if (Math.abs(v) <= 2) {
      v = 0; rot.value = 0;
    }
    layer.rotate = v;
    root.querySelector('#lc_rv').textContent = v;
    window.updateSelectedLayerStage();
  });
  const rvWrap = root.querySelector('#lc_rv_wrap');
  if (rvWrap) rvWrap.addEventListener('click', () => {
    layer.rotate = 0;
    if (rot) rot.value = 0;
    const rv = root.querySelector('#lc_rv');
    if (rv) rv.textContent = 0;
    window.updateSelectedLayerStage();
  });

  // Scale
  const scl = root.querySelector('#lc_scale');
  if (scl) scl.addEventListener('input', () => {
    let v = parseInt(scl.value, 10);
    if (Math.abs(v - 100) <= 3) { v = 100; scl.value = 100; }
    layer.scale = v / 100;
    root.querySelector('#lc_sv').textContent = v;
    window.updateSelectedLayerStage();
  });
  const svWrap = root.querySelector('#lc_sv_wrap');
  if (svWrap) svWrap.addEventListener('click', () => {
    layer.scale = 1;
    if (scl) scl.value = 100;
    const sv = root.querySelector('#lc_sv');
    if (sv) sv.textContent = 100;
    window.updateSelectedLayerStage();
  });

  // Radius (master)
  const rad = root.querySelector('#lc_radius');
  if (rad) rad.addEventListener('input', () => {
    layer.radius = parseInt(rad.value, 10) || 0;
    layer.radiusCorners = null;
    ['tl','tr','bl','br'].forEach(k => {
      const s = root.querySelector('#cornerS_' + k);
      const v = root.querySelector('#cornerV_' + k);
      if (s) s.value = layer.radius;
      if (v) v.textContent = layer.radius + 'px';
    });
    root.querySelector('#lc_radv').textContent = rad.value;
    window.updateSelectedLayerStage();
  });
  const radvWrap = root.querySelector('#lc_radv_wrap');
  if (radvWrap) radvWrap.addEventListener('click', () => {
    layer.radius = 0;
    layer.radiusCorners = null;
    if (rad) rad.value = 0;
    root.querySelector('#lc_radv').textContent = 0;
    ['tl','tr','bl','br'].forEach(k => {
      const s = root.querySelector('#cornerS_' + k);
      const v = root.querySelector('#cornerV_' + k);
      if (s) s.value = 0;
      if (v) v.textContent = '0px';
    });
    window.updateSelectedLayerStage();
  });

  // Per-corner radius sliders
  ['tl','tr','bl','br'].forEach(k => {
    const s = root.querySelector('#cornerS_' + k);
    const v = root.querySelector('#cornerV_' + k);
    if (!s) return;
    s.addEventListener('input', () => {
      if (!layer.radiusCorners) {
        layer.radiusCorners = {
          tl: layer.radius || 0, tr: layer.radius || 0,
          bl: layer.radius || 0, br: layer.radius || 0,
        };
      }
      layer.radiusCorners[k] = parseInt(s.value, 10) || 0;
      if (v) v.textContent = layer.radiusCorners[k] + 'px';
      window.updateSelectedLayerStage();
    });
  });

  // Border stroke
  const stroke = root.querySelector('#lc_stroke');
  if (stroke) stroke.addEventListener('input', () => {
    layer.borderWidth = parseInt(stroke.value, 10) || 0;
    root.querySelector('#lc_strokev').textContent = layer.borderWidth;
    window.updateSelectedLayerStage();
  });
  const strokeColor = root.querySelector('#lc_strokecolor');
  if (strokeColor) strokeColor.addEventListener('input', () => {
    layer.borderColor = strokeColor.value;
    window.updateSelectedLayerStage();
  });

  // Fill color & opacity
  const fillColor = root.querySelector('#lc_fillcolor');
  if (fillColor) fillColor.addEventListener('input', () => {
    layer.fillColor = fillColor.value;
    window.updateSelectedLayerStage();
    // If text, re-render text content (color applies to text)
    if (layer.textLayer) window.renderAll();
  });
  const fillOpacity = root.querySelector('#lc_fillopacity');
  if (fillOpacity) fillOpacity.addEventListener('input', () => {
    layer.fillOpacity = Math.max(0, Math.min(100, parseInt(fillOpacity.value, 10) || 0));
    window.updateSelectedLayerStage();
  });

  // Typography controls
  const fontEl = root.querySelector('#lc_font');
  if (fontEl) fontEl.addEventListener('change', () => {
    layer.fontFamily = fontEl.value;
    window.renderAll();
  });
  const fontSizeEl = root.querySelector('#lc_fontSize');
  if (fontSizeEl) fontSizeEl.addEventListener('input', () => {
    layer.fontSize = parseFloat(fontSizeEl.value) || 16;
    window.renderAll();
  });
  const fontWeightEl = root.querySelector('#lc_fontWeight');
  if (fontWeightEl) fontWeightEl.addEventListener('change', () => {
    layer.fontWeight = fontWeightEl.value;
    window.renderAll();
  });
  const lineHEl = root.querySelector('#lc_lineH');
  if (lineHEl) lineHEl.addEventListener('input', () => {
    layer.lineHeight = parseFloat(lineHEl.value) || 1.5;
    window.renderAll();
  });
  const letterSpEl = root.querySelector('#lc_letterSpacing');
  if (letterSpEl) letterSpEl.addEventListener('input', () => {
    layer.letterSpacing = parseFloat(letterSpEl.value) || 0;
    window.renderAll();
  });
  root.querySelectorAll('[data-textalign]').forEach(btn => {
    btn.addEventListener('click', () => {
      layer.textAlign = btn.dataset.textalign;
      root.querySelectorAll('[data-textalign]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderAll();
    });
  });

  // Text background
  const textBgEl = root.querySelector('#lc_textbg');
  if (textBgEl) textBgEl.addEventListener('input', () => {
    layer.textBgColor = textBgEl.value;
    window.renderAll();
  });
  const textBgOpEl = root.querySelector('#lc_textbgopacity');
  if (textBgOpEl) textBgOpEl.addEventListener('input', () => {
    layer.textBgOpacity = Math.max(0, Math.min(100, parseInt(textBgOpEl.value, 10) || 0));
    window.renderAll();
  });

  // Shadow chip buttons
  root.querySelectorAll('[data-shadow]').forEach(btn => {
    btn.addEventListener('click', () => {
      layer.shadow = btn.dataset.shadow;
      root.querySelectorAll('[data-shadow]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.updateSelectedLayerStage();
    });
  });

  // Style swatches
  root.querySelectorAll('[data-style]').forEach(card => {
    card.addEventListener('click', () => {
      layer.style = card.dataset.style;
      root.querySelectorAll('[data-style]').forEach(b => b.classList.remove('active'));
      card.classList.add('active');
      window.updateSelectedLayerStage();
    });
  });

  // Border presets
  root.querySelectorAll('[data-border]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = window.BORDER_PRESETS[btn.dataset.border];
      if (r === undefined) return;
      layer.radius = r;
      const slider = root.querySelector('#lc_radius');
      if (slider) slider.value = r;
      const lbl = root.querySelector('#lc_radv');
      if (lbl) lbl.textContent = r;
      window.updateSelectedLayerStage();
    });
  });
}

// ─── _wireCanvasFxControls ─────────────────────────────────────────────────
// Canvas-level FX controls in the left sidebar (Noise, Blur, Scene, VFX).
// Wired once on boot — sidebar HTML is static.
export function _wireCanvasFxControls() {
  const noise = document.getElementById('bgNoiseSlider');
  const noiseV = document.getElementById('bgNoiseVal');
  if (noise) noise.addEventListener('input', () => {
    state.bgNoise = parseInt(noise.value, 10) || 0;
    if (noiseV) noiseV.textContent = state.bgNoise;
    window.renderCanvas();
  });

  const blur = document.getElementById('bgBlurSlider');
  const blurV = document.getElementById('bgBlurVal');
  if (blur) blur.addEventListener('input', () => {
    state.bgBlur = parseInt(blur.value, 10) || 0;
    if (blurV) blurV.textContent = state.bgBlur;
    window.renderCanvas();
  });

  document.querySelectorAll('#sceneRow [data-scene]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.shadowScene = btn.dataset.scene;
      document.querySelectorAll('#sceneRow [data-scene]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderCanvas();
    });
  });
  document.querySelectorAll('#scenePosRow [data-scene-pos]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.shadowScenePosition = btn.dataset.scenePos;
      document.querySelectorAll('#scenePosRow [data-scene-pos]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderCanvas();
    });
  });
  const strength = document.getElementById('sceneStrengthSlider');
  const strengthV = document.getElementById('sceneStrengthVal');
  if (strength) strength.addEventListener('input', () => {
    state.shadowSceneStrength = parseInt(strength.value, 10) || 0;
    if (strengthV) strengthV.textContent = state.shadowSceneStrength;
    window.renderCanvas();
  });

  document.querySelectorAll('#vfxRow [data-vfx], .fx-row [data-vfx]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.vfx = btn.dataset.vfx;
      document.querySelectorAll('[data-vfx]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.renderCanvas();
    });
  });
}
