# FUNCTIONAL_TREE.md — Mockup Studio
> شجرة كل وظيفة وكل interaction في التطبيق.
> الـ AI لازم يقرأ الملف ده قبل أي تعديل أو إضافة.
> Format: **Event → Function(s) Called → State Changed → Re-render Triggered**

---

## 🏗️ APP STRUCTURE

```
.app
├── .sidebar.sidebar-left          ← Left Panel (Layers + Drafts)
│   ├── .brand                     ← Logo (static)
│   ├── .pages-section             ← Pages (placeholder — no logic yet)
│   ├── #layerList                 ← Layers Tree
│   └── #draftsTree                ← Drafts & Folders Tree
│
├── .workspace                     ← Canvas Area
│   ├── #viewport                  ← Scrollable container
│   │   └── #canvas                ← The actual mockup canvas
│   │       ├── .bg-stage          ← Background layer (always z=0)
│   │       ├── .layer-stage ×N    ← Each content layer
│   │       ├── .shadow-scene-el   ← Scene FX overlay
│   │       ├── .vfx-layer         ← VFX overlay
│   │       ├── #emptyHint         ← Empty state hint
│   │       └── .context-menu      ← Right-click menu (appended here)
│   ├── .bottom-toolbar            ← Tool selector (Select/Text/Shape/Frame)
│   ├── .zoom-controls             ← Zoom In/Out/Reset/Fit
│   ├── .fab-export                ← Export PNG button
│   ├── .fab-export--ghost         ← Export Video button
│   └── .hint-bar                  ← Keyboard shortcuts hint strip
│
└── .sidebar.sidebar-right         ← Right Panel (Properties)
    ├── #panelNoSelection          ← Shown when nothing selected
    ├── #panelCropMode             ← Shown during crop mode
    └── #panelLayerControls        ← Shown when layer selected
        ├── Transform section
        ├── Appearance section
        ├── Image Controls section
        ├── Fill & Stroke section
        ├── Effects section
        └── Typography section
```

---

## 1. LEFT SIDEBAR — LAYERS PANEL (`#layerList`)

### 1.1 Click on Layer Item
```
User clicks layer item
→ selectLayer(id)
→ state.selectedIds = [id]
→ state.primaryId = id
→ renderLayerList()        ← adds .active class
→ renderLayerControls()    ← right panel updates
→ updateCanvasSelection()  ← outline appears on canvas
```

### 1.2 Shift+Click on Layer Item (Multi-select)
```
User Shift+clicks layer item
→ toggleLayerSelection(id)
→ state.selectedIds.push(id) OR splice(idx,1)
→ renderLayerList()
→ updateCanvasSelection()  ← multiple outlines
→ renderLayerControls()    ← shows multi-select summary
```

### 1.3 Double-Click on Layer Item (Rename)
```
User double-clicks layer item
→ renameLayer(id)
→ replaces .layer-name span with <input> (inline)
→ input.focus() + input.select()
  [User types new name]
  [Enter / blur]
→ layer.name = input.value.trim() || layer.name
→ saveHistorySnapshot()
→ renderLayerList()
```

### 1.4 Right-Click on Layer Item (Context Menu)
```
User right-clicks layer item
→ e.preventDefault()             ← kills browser menu
→ selectLayer(id) if not selected
→ showContextMenu(e.clientX, e.clientY, id)
→ creates .context-menu div with 14 items
→ appended to #canvas
→ positioned at cursor (clamped to viewport edges)

Context Menu Items → Actions:
├── Rename           → renameLayer(id)
├── Duplicate        → duplicateLayer(id) → saveHistorySnapshot() → renderAll()
├── Lock/Unlock      → toggleLayerLock(id) → saveHistorySnapshot() → renderAll()
├── Hide/Show        → toggleLayerVisibility(id) → saveHistorySnapshot() → renderAll()
├── ─────────────────────────────
├── Bring to Front   → moveLayerToFront(id) → saveHistorySnapshot() → renderCanvas()
├── Bring Forward    → moveLayerZ(id, +1) → saveHistorySnapshot() → renderCanvas()
├── Send Backward    → moveLayerZ(id, -1) → saveHistorySnapshot() → renderCanvas()
├── Send to Back     → moveLayerToBack(id) → saveHistorySnapshot() → renderCanvas()
├── ─────────────────────────────
├── Group            → createGroupFromSelection() → saveHistorySnapshot() → renderAll()
├── Ungroup          → ungroupLayer(id) → saveHistorySnapshot() → renderAll()
├── Frame Selection  → frameSelection() → saveHistorySnapshot() → renderAll()
├── ─────────────────────────────
└── Delete           → deleteLayer(id) → saveHistorySnapshot() → renderAll()

Menu dismiss:
→ document click anywhere → menu.remove()
→ Escape key → menu.remove()
```

### 1.5 Drag & Drop Layer Reorder
```
⚠️ NOT IMPLEMENTED — PLANNED BEHAVIOR:

User mousedown on layer item → starts drag
→ layer item gets .dragging class
→ ghost element follows cursor
→ other items show drop indicator line
User mouseup on target position
→ reorderLayers(fromId, toId)
→ recalculate z-index for all layers
→ saveHistorySnapshot()
→ renderLayerList()
→ renderCanvas()
```

### 1.6 Visibility Toggle (Eye Icon)
```
User clicks 👁 icon on layer item
→ toggleLayerVisibility(id)
→ layer.hidden = !layer.hidden
→ saveHistorySnapshot()
→ renderAll()
```

### 1.7 Lock Toggle (Lock Icon)
```
User clicks 🔒 icon on layer item
→ toggleLayerLock(id)
→ layer.locked = !layer.locked
→ saveHistorySnapshot()
→ renderAll()
```

---

## 2. LEFT SIDEBAR — DRAFTS TREE (`#draftsTree`)

### 2.1 Click Draft Item
```
User clicks draft item
→ loadDraft(draftId)
→ GET /mockup-studio/api/drafts/:id
→ _applyCanvasState(data.state)
→ renderAll()
→ draft item gets .active class
```

### 2.2 Save Current as Draft
```
User clicks "Save Draft" (+ icon)
→ saveCurrentAsDraft()
→ _captureThumbnail() → html-to-image → base64 (240px wide)
→ POST /mockup-studio/api/folders/:folderId/drafts
   body: { name, state: serializeState(), thumbnail }
→ refreshDraftsTree()
```

### 2.3 Delete Draft (Right-click > Delete)
```
→ DELETE /mockup-studio/api/drafts/:draftId
→ refreshDraftsTree()
```

### 2.4 Rename Draft (Right-click > Rename OR double-click)
```
→ PATCH /mockup-studio/api/drafts/:draftId
   body: { name: newName }
→ refreshDraftsTree()
```

### 2.5 Create Folder
```
User clicks "New Folder" icon
→ createFolder()
→ POST /mockup-studio/api/folders
   body: { name: 'New Folder' }
→ immediately triggers rename inline input
→ refreshDraftsTree()
```

### 2.6 Move Draft to Folder
```
User selects folder in picker
→ PATCH /mockup-studio/api/drafts/:id
   body: { folder_id: newFolderId }
→ refreshDraftsTree()
```

---

## 3. CANVAS AREA

### 3.1 Click Empty Canvas (no layer hit)
```
User clicks on #canvas background
→ deselect()
→ state.selectedIds = []
→ state.primaryId = null
→ renderLayerList()        ← removes .active
→ renderLayerControls()    ← shows #panelNoSelection
→ updateCanvasSelection()  ← removes all outlines
```

### 3.2 Click on Layer (on canvas)
```
User clicks .layer-stage
→ selectLayer(id)          ← (see 1.1)
→ bringFocusToLayer(id)    ← does NOT change z-order, just ensures pointer-events
```

### 3.3 Drag Layer (Move)
```
User mousedown on .layer-stage (not locked, not handle)
→ state.dragging = true
→ capture: { startX, startY, origX, origY }
  [mousemove]
→ dx = e.clientX - startX (adjusted for zoom)
→ dy = e.clientY - startY (adjusted for zoom)
→ layer.x = origX + dx
→ layer.y = origY + dy
→ requestAnimationFrame → applyLayerTransform(id) ← CSS transform only (no re-render)
  [mouseup]
→ state.dragging = false
→ saveHistorySnapshot()
→ renderLayerControls()    ← updates X/Y inputs in panel
```

### 3.4 Resize Layer (Handles)
```
User mousedown on .handle.h-[direction]
→ state.resizing = true
→ capture: { startX, startY, origRect }
  [mousemove]
→ calculate new width/height/x/y based on handle direction
→ clamp: width >= 20, height >= 20
→ layer.width, layer.height, layer.x, layer.y update
→ requestAnimationFrame → applyLayerTransform(id)
  [mouseup]
→ state.resizing = false
→ saveHistorySnapshot()
→ renderLayerControls()
```

### 3.5 Crop Mode — Drag Crop Handle
```
[Must be in state.cropMode === true]
User mousedown on .crop-handle.h-[n/e/s/w]
→ state.cropping = true
  [mousemove]
→ calculate new crop.top / crop.right / crop.bottom / crop.left
  (as percentage of original layer dimensions)
→ layer.crop[side] = clamp(value, 0, 95)
→ applyLayerVisuals(id) ← updates clip-path inline
→ updateCropSliders()   ← syncs the 4 sliders in panel
  [mouseup]
→ state.cropping = false
→ saveHistorySnapshot()
```

### 3.6 Double-Click Layer (Enter Text Edit)
```
User double-clicks .layer-stage where layer.textLayer === true
→ _enterTextEdit(id)
→ creates contenteditable div overlay, positioned/sized to match layer
→ div gets same font styles as the layer
→ div.focus()
  [User types]
→ layer.text updates live on input event
→ re-renders layer-content
  [Click outside OR Escape]
→ _exitTextEdit()
→ removes overlay
→ saveHistorySnapshot()
→ renderAll()
```

### 3.7 Drop File on Canvas
```
User drags image/video file from desktop → drops on #viewport
→ e.preventDefault()
→ file = e.dataTransfer.files[0]
→ if video: isVideoSrc() → creates layer with video src
→ if image: FileReader.readAsDataURL → creates layer with image src
→ new layer: { x: drop position, width: 400, height: 300, frame: 'none' }
→ addLayer(layerData)
→ saveHistorySnapshot()
→ renderAll()
```

### 3.8 Right-Click on Canvas (not on layer)
```
→ e.preventDefault()
→ shows canvas-level context menu (Add Layer, Paste if clipboard, etc.)
   ⚠️ Currently: same layer context menu only if layer was hit
```

---

## 4. BOTTOM TOOLBAR (Tool Selector)

### 4.1 Tool: Select (V)
```
User clicks Select tool button OR presses V
→ state.activeTool = 'select'
→ tool button gets .active class
→ canvas cursor = 'default'
→ click on canvas → selectLayer() behavior (section 3.2)
```

### 4.2 Tool: Text (T)
```
User clicks Text tool OR presses T
→ state.activeTool = 'text'
→ tool button gets .active class
→ canvas cursor = 'crosshair' (text cursor)
  [User clicks on canvas]
→ creates new text layer at click position
→ layer = { textLayer:true, text:'Text', x, y, width:200, height:50, ... }
→ addLayer(layer)
→ saveHistorySnapshot()
→ renderAll()
→ immediately enters _enterTextEdit(newLayer.id)
→ state.activeTool = 'select'   ← auto-revert
```

### 4.3 Tool: Shape (R)
```
User clicks Shape tool OR presses R
→ state.activeTool = 'shape'
→ shows shape picker popup (rectangle/circle/line/triangle)
  [User clicks shape type]
→ state.pendingShape = shapeType
→ canvas cursor = 'crosshair'
  [User clicks on canvas]
→ creates new shape layer at click position
→ layer = { shapeType, fillColor:'#5856D6', width:200, height:200, ... }
→ addLayer(layer)
→ saveHistorySnapshot()
→ renderAll()
→ state.activeTool = 'select'   ← auto-revert
```

### 4.4 Tool: Frame (F)
```
User clicks Frame tool OR presses F
→ state.activeTool = 'frame'
  [User clicks on canvas]
→ creates new frame layer (frame:'browser' default)
→ layer = { frame:'browser', width:800, height:500, x, y, ... }
→ addLayer(layer)
→ saveHistorySnapshot()
→ renderAll()
→ state.activeTool = 'select'   ← auto-revert
```

---

## 5. ZOOM CONTROLS

### 5.1 Zoom In Button (+)
```
User clicks + button
→ setZoom(state.zoom * 1.25)
→ clamp(zoom, 0.05, 4)
→ state.zoom = newZoom
→ renderCanvas()  ← updates #canvas transform scale
→ zoomChip.textContent = Math.round(zoom*100) + '%'
```

### 5.2 Zoom Out Button (−)
```
User clicks − button
→ setZoom(state.zoom / 1.25)
→ (same as above)
```

### 5.3 Zoom 100% Button
```
User clicks 100% chip
→ setZoom(1)
```

### 5.4 Fit Button
```
User clicks Fit button
→ fitZoom()
→ calculates: zoom = min(viewportW/canvasW, viewportH/canvasH) * 0.9
→ setZoom(fittedZoom)
```

### 5.5 Scroll-wheel Zoom ⚠️ NOT IMPLEMENTED
```
PLANNED:
User scrolls wheel on #viewport
→ e.preventDefault()
→ delta = e.deltaY * -0.001
→ setZoom(state.zoom + delta)
```

---

## 6. RIGHT SIDEBAR — TRANSFORM SECTION

### 6.1 X / Y Position Inputs (`#lc_x`, `#lc_y`)
```
User changes X input value [blur/Enter]
→ layer.x = parseFloat(input.value) || 0
→ saveHistorySnapshot()
→ applyLayerTransform(id)
→ renderCanvas() partial
```

### 6.2 Width / Height Inputs (`#lc_w`, `#lc_h`)
```
User changes W or H input [blur/Enter]
→ layer.width = Math.max(20, parseFloat(value))
→ layer.height = Math.max(20, parseFloat(value))
→ saveHistorySnapshot()
→ applyLayerTransform(id)
```

### 6.3 Rotate Slider (`#lc_r`)
```
User drags rotate slider
→ layer.rotate = slider.value (−180 → +180)
→ snap to 0 if |value| < 2
→ applyLayerTransform(id)  ← live (no saveHistory during drag)
  [mouseup on slider]
→ saveHistorySnapshot()
→ renderLayerControls()

User clicks rotate value chip
→ layer.rotate = 0
→ saveHistorySnapshot()
→ renderAll()
```

### 6.4 Scale Slider (`#lc_sc`)
```
User drags scale slider (10–400%)
→ layer.scale = slider.value / 100
→ snap to 1.0 if |value − 100| < 3
→ applyLayerTransform(id)
  [mouseup]
→ saveHistorySnapshot()

User clicks scale reset chip
→ layer.scale = 1
→ saveHistorySnapshot()
→ renderAll()
```

---

## 7. RIGHT SIDEBAR — APPEARANCE SECTION

### 7.1 Opacity Slider (`#lc_op`)
```
User drags opacity (0–100)
→ layer.opacity = value / 100
→ layerEl.style.opacity = layer.opacity
  [mouseup]
→ saveHistorySnapshot()
```

### 7.2 Corner Radius Slider (`#lc_rr`)
```
User drags radius (0–100)
→ layer.radius = value
→ applyLayerVisuals(id)   ← updates border-radius on .layer-content
  [mouseup]
→ saveHistorySnapshot()
```

### 7.3 Shadow Preset Buttons
```
User clicks shadow button (none/sm/md/lg/xl)
→ layer.shadow = value
→ applyLayerVisuals(id)   ← updates box-shadow CSS variable
→ saveHistorySnapshot()
→ renderLayerControls()   ← highlights active button
```

### 7.4 Style Preset Cards (glass/inset/outline/etc.)
```
User clicks style card
→ layer.stylePreset = value
→ applyLayerVisuals(id)   ← applies backdrop-filter + background preset
→ saveHistorySnapshot()
→ renderLayerControls()   ← highlights active card
```

### 7.5 Border Style Buttons (Solid/Dashed/Dotted) ⚠️ INCOMPLETE
```
User clicks border style
→ layer.borderStyle = 'solid' | 'dashed' | 'dotted'   ← property saved
→ applyLayerVisuals(id)
⚠️ BUG: applyLayerVisuals doesn't currently use layer.borderStyle
   (always renders solid regardless)
```

---

## 8. RIGHT SIDEBAR — FILL & STROKE SECTION

### 8.1 Fill Color Swatch
```
User clicks color swatch
→ triggers hidden <input type="color"> click
  [User picks color in native picker]
→ layer.fillColor = '#RRGGBB'
→ applyLayerVisuals(id)
→ updates hex input display
  [picker closes]
→ saveHistorySnapshot()
```

### 8.2 Fill Hex Input
```
User types hex value [blur/Enter]
→ validate: /^#[0-9A-Fa-f]{6}$/
→ if valid: layer.fillColor = value
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 8.3 Fill Opacity Input
```
User changes value (0–100) [blur/Enter]
→ layer.fillOpacity = clamp(value, 0, 100)
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 8.4 Fill Visible Toggle (Eye icon)
```
User clicks eye icon
→ layer.fillVisible = !layer.fillVisible
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
→ icon toggles: 👁 / 🚫
```

### 8.5 Stroke Width Slider
```
User drags (0–20px)
→ layer.borderWidth = value
→ applyLayerVisuals(id)
  [mouseup]
→ saveHistorySnapshot()
```

### 8.6 Stroke Color Swatch + Hex
```
Same flow as 8.1 / 8.2 but updates layer.borderColor
```

---

## 9. RIGHT SIDEBAR — EFFECTS SECTION

### 9.1 Add Effect Button
```
User clicks "+ Add Effect"
→ layer.effects.push({ type:'drop-shadow', enabled:true,
    offsetX:4, offsetY:4, blur:12, color:'rgba(0,0,0,0.4)' })
→ saveHistorySnapshot()
→ renderLayerControls()   ← shows new effect row
→ applyLayerVisuals(id)
```

### 9.2 Effect Enable/Disable Toggle
```
User clicks toggle on effect row
→ effect.enabled = !effect.enabled
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 9.3 Effect Delete
```
User clicks 🗑 on effect row
→ layer.effects.splice(index, 1)
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
→ renderLayerControls()
```

### 9.4 Effect Params Edit ❌ NOT IMPLEMENTED
```
PLANNED (currently missing UI):
User changes offsetX / offsetY / blur / color of an effect
→ effect.offsetX = value
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

---

## 10. RIGHT SIDEBAR — IMAGE CONTROLS

### 10.1 Image Picker Grid (click thumbnail)
```
User clicks image thumbnail in picker
→ layer.image = imageUrl
→ layer.video = null
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
→ renderLayerControls()
```

### 10.2 Upload Image Button
```
User clicks "Upload" → file picker opens
→ handleImageUpload(file, layerId)
→ FileReader.readAsDataURL
→ layer.image = dataURL
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 10.3 URL Input
```
User types URL [Enter/blur]
→ validate: starts with http/https OR data:
→ if video URL: layer.video = url; layer.image = null
→ else: layer.image = url
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 10.4 Frame Type Switcher
```
User clicks frame button (browser/phone/laptop/tablet/none)
→ layer.frame = value
→ saveHistorySnapshot()
→ renderCanvas()   ← re-renders layer HTML with new frame wrapper
→ renderLayerControls()
```

### 10.5 Crop Mode Button (✂)
```
User clicks ✂ button
→ enterCropMode(layerId)
→ state.cropMode = true
→ state.cropLayerId = id
→ state.cropSnapshot = deepClone(layer.crop)
→ renderLayerControls()   ← shows crop-only panel
→ attachCropHandles(id)   ← adds N/E/S/W handle divs to layer-stage
```

### 10.6 Magic BG Remove Button (✨)
```
User clicks ✨ button
→ button.disabled = true + loading text
→ loads @imgly/background-removal library (CDN)
→ removeBackground(imageBlob)
   ← calls /static-ai/ endpoint (needs backend)
→ result blob → layer.image = URL.createObjectURL(blob)
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
→ button re-enabled
⚠️ FAILS without backend serving /static-ai/ WASM files
```

---

## 11. RIGHT SIDEBAR — CROP PANEL (state.cropMode === true)

### 11.1 Crop Sliders (Top/Right/Bottom/Left)
```
User drags slider (0–95%)
→ layer.crop[side] = value
→ applyLayerVisuals(id)   ← updates clip-path + crop overlay
→ updates other sliders (cross-constrain: top+bottom < 95)
  [mouseup]
→ saveHistorySnapshot()
```

### 11.2 Done Button
```
User clicks "Done"
→ exitCropMode({ commit: true })
→ state.cropMode = false
→ state.cropLayerId = null
→ removes crop handles from DOM
→ saveHistorySnapshot()
→ renderLayerControls()   ← shows normal panel again
```

### 11.3 Cancel Button
```
User clicks "Cancel"
→ exitCropMode({ commit: false })
→ layer.crop = state.cropSnapshot   ← restores original
→ state.cropMode = false
→ removes crop handles
→ applyLayerVisuals(id)   ← reverts visual
→ renderLayerControls()
```

---

## 12. RIGHT SIDEBAR — CANVAS SECTION (no layer selected)

### 12.1 Canvas Preset Selector
```
User changes preset dropdown
→ { width, height } = PRESETS[value]
→ state.canvas.width = width
→ state.canvas.height = height
→ saveHistorySnapshot()
→ renderCanvas()
→ fitZoom() if state.fitToWindow
```

### 12.2 Canvas W / H Inputs
```
User changes width/height [blur/Enter]
→ state.canvas.width = Math.max(100, parseInt(value))
→ state.canvas.height = Math.max(100, parseInt(value))
→ saveHistorySnapshot()
→ renderCanvas()
```

### 12.3 Background Gradient Swatch
```
User clicks gradient swatch card
→ state.bgGradient = gradient CSS string
→ state.bgLayer = null   ← clears image bg
→ saveHistorySnapshot()
→ renderCanvas()
```

### 12.4 Background Solid Color
```
User picks solid color
→ state.bgSolid = '#RRGGBB'
→ state.bgGradient = null
→ saveHistorySnapshot()
→ renderCanvas()
```

### 12.5 Background Image Picker
```
User clicks image in BG picker grid
→ state.bgLayer = { image: url, imageBox: null, ... }
→ state.bgGradient = null
→ saveHistorySnapshot()
→ renderCanvas()
→ renderBgControls()
```

### 12.6 BG Blur Slider
```
User drags blur (0–40px)
→ state.bgBlur = value
→ bgEl.style.filter = `blur(${value}px)`
  [mouseup]
→ saveHistorySnapshot()
```

### 12.7 BG Noise Slider
```
User drags noise (0–100%)
→ state.bgNoise = value / 100
→ updates SVG feTurbulence opacity
  [mouseup]
→ saveHistorySnapshot()
```

### 12.8 Shadow Scene Selector (none/shadow/shapes)
```
User clicks scene option
→ state.shadowScene = value
→ _sceneDataUrl(value)   ← generates SVG/canvas scene image
→ #shadowSceneEl.style.backgroundImage = sceneDataUrl
→ saveHistorySnapshot()
→ renderCanvas()
```

### 12.9 Scene Strength Slider
```
User drags strength (0–100%)
→ state.shadowSceneStrength = value / 100
→ #shadowSceneEl.style.opacity = value / 100
  [mouseup]
→ saveHistorySnapshot()
```

### 12.10 VFX Selector (none/vignette/grain/chromatic/tilt_shift)
```
User clicks VFX button
→ state.vfx = value
→ renderVfxLayer()   ← creates/updates #vfxLayer with correct CSS/SVG
→ saveHistorySnapshot()
```

---

## 13. RIGHT SIDEBAR — TYPOGRAPHY SECTION

### 13.1 Font Family Dropdown
```
User selects font
→ layer.fontFamily = value
→ loadGoogleFont(value) if not already loaded
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 13.2 Font Weight Dropdown
```
User selects weight (100/200/.../900)
→ layer.fontWeight = value
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 13.3 Font Size Input
```
User changes size [blur/Enter]
→ layer.fontSize = Math.max(6, parseInt(value))
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 13.4 Line Height Input
```
User changes value [blur/Enter]
→ layer.lineHeight = parseFloat(value) || 1.4
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 13.5 Letter Spacing Input
```
User changes value [blur/Enter]
→ layer.letterSpacing = parseFloat(value) || 0
→ applyLayerVisuals(id) ← letter-spacing in em
→ saveHistorySnapshot()
```

### 13.6 Text Align Buttons (L / C / R)
```
User clicks align button
→ layer.textAlign = 'left'|'center'|'right'
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
→ buttons re-render (.active)
```

### 13.7 Vertical Align Buttons (Top / Mid / Bot)
```
User clicks vertical align
→ layer.verticalAlign = 'top'|'middle'|'bottom'
→ applyLayerVisuals(id)
→ saveHistorySnapshot()
```

### 13.8 Edit Text Button
```
User clicks "Edit Text" button in panel
→ _enterTextEdit(id)   ← same as double-click on canvas (section 3.6)
```

---

## 14. EXPORT BUTTONS

### 14.1 Export PNG (FAB button)
```
User clicks "Export PNG" button
→ button.disabled = true + 'Exporting…'
→ withFullSizeCanvas(async () => {
    state.cropMode = false temporarily
    updateCanvasSelection()   ← hides selection handles
    await html-to-image toCanvas(#canvas, { pixelRatio:1 })
    canvas.toBlob('image/png')
    → creates <a> + URL.createObjectURL + .click()
    → filename: mockup-{W}x{H}-{timestamp}.png
  })
→ updateCanvasSelection()   ← restores handles
→ button re-enabled
```

### 14.2 Export Video (ghost button)
```
User clicks "Export Video"
→ button.disabled = true + 'Recording…'
→ withFullSizeCanvas(async () => {
    #canvas.captureStream(20fps) → MediaRecorder
    100 frames recorded (5 seconds @ 20fps)
    → Blob chunks collected → new Blob(['video/webm'])
    → download as mockup-{timestamp}.webm
  })
→ button re-enabled
```

---

## 15. KEYBOARD SHORTCUTS (global `keydown` handler)

```
Key handler checks:
1. Is focus inside an <input> or contenteditable? → skip most shortcuts
2. Is state.cropMode active? → only Escape works (cancel crop)

Shortcut → Function:
V                → setActiveTool('select')
T                → setActiveTool('text')
R                → setActiveTool('shape')
F                → setActiveTool('frame')
Escape           → deselect() OR exitCropMode({commit:false})
Delete/Backspace → deleteLayer(state.primaryId) + all selectedIds
ArrowUp          → nudge selected layer y -= 1 (or 10 with Shift)
ArrowDown        → nudge y += 1 (or 10)
ArrowLeft        → nudge x -= 1 (or 10)
ArrowRight       → nudge x += 1 (or 10)
Ctrl+Z           → undo()
Ctrl+Shift+Z     → redo()
Ctrl+Y           → redo()
Ctrl+D           → duplicateLayer(primaryId)
Ctrl+C           → copyLayers(selectedIds) → state.clipboard
Ctrl+V           → pasteLayers() → offset +20,+20
Ctrl+G           → createGroupFromSelection()
Ctrl+Shift+G     → ungroupLayer(primaryId)
Ctrl+Alt+G       → frameSelection()
Ctrl+R           → renameLayer(primaryId)
]                → moveLayerZ(primaryId, +1)
[                → moveLayerZ(primaryId, -1)
Ctrl+]           → moveLayerToFront(primaryId)
Ctrl+[           → moveLayerToBack(primaryId)
Ctrl+Shift+L     → toggleLayerLock(primaryId)
Ctrl+Shift+H     → toggleLayerVisibility(primaryId)
```

---

## 16. STATE OBJECT (Single Source of Truth)

```javascript
state = {
  // Canvas
  canvas: { width:1600, height:1200 },
  zoom: 1,
  fitToWindow: false,

  // Background
  bgGradient: null,           // CSS gradient string
  bgSolid: null,              // '#RRGGBB'
  bgLayer: {                  // image/video background
    image: null,
    video: null,
    x:0, y:0,
    width: canvas.width,
    height: canvas.height,
    blur: 0,
    imageBox: null            // { x,y,w,h } for crop offset
  },
  bgBlur: 0,
  bgNoise: 0,

  // FX
  shadowScene: 'none',        // 'none'|'shadow'|'shapes'
  shadowSceneStrength: 0.6,
  shadowScenePos: 'underlay', // 'underlay'|'overlay'
  vfx: 'none',                // 'none'|'vignette'|'grain'|'chromatic'|'tilt_shift'

  // Layers
  layers: [ /* Layer[] */ ],

  // Selection
  selectedIds: [],
  primaryId: null,

  // Tools
  activeTool: 'select',       // 'select'|'text'|'shape'|'frame'
  pendingShape: 'rectangle',

  // Clipboard
  clipboard: [],

  // Crop
  cropMode: false,
  cropLayerId: null,
  cropSnapshot: null,

  // History
  history: {
    past: [],                 // max 50 snapshots
    future: []
  },

  // Drag/resize flags
  dragging: false,
  resizing: false,
  cropping: false
}
```

---

## 17. CORE RENDER PIPELINE

```
renderAll()
├── renderCanvas()
│   ├── #canvas: size, background (gradient/solid/image/video)
│   ├── bgBlur overlay
│   ├── bgNoise overlay
│   ├── shadowScene overlay
│   ├── vfxLayer overlay
│   ├── for each layer (sorted by z):
│   │   └── renderLayerEl(layer)
│   │       ├── creates/reuses .layer-stage div
│   │       ├── applyLayerTransform(id)    ← position, size, rotate, scale
│   │       └── applyLayerVisuals(id)      ← frame HTML, image, effects, styles
│   ├── updateCanvasSelection()             ← outlines on selected layers
│   └── #emptyHint visibility
├── renderLayerList()
│   ├── sorted by z (highest first)
│   ├── each layer → .layer-item
│   │   ├── thumb, icon, name
│   │   ├── hidden/locked badges
│   │   └── event listeners (click/dblclick/rightclick)
│   └── group nesting indentation
└── renderLayerControls()
    ├── if cropMode → showCropPanel()
    ├── if no selection → #panelNoSelection
    ├── if text layer → typography controls
    ├── if shape layer → fill/stroke controls
    └── if image layer → image controls + crop button
```

---

## 18. DATA FLOW RULES (مش ينفع تنكسر)

```
RULE 1: State is ALWAYS updated first, then DOM reflects state.
        NEVER update DOM directly without updating state.

RULE 2: Every state mutation that the user should be able to undo
        MUST call saveHistorySnapshot() AFTER the mutation.

RULE 3: applyLayerTransform(id) → CSS transform only (fast, no re-render).
        applyLayerVisuals(id) → inner HTML / styles (moderate cost).
        renderCanvas() → full DOM reconciliation (expensive, use sparingly).

RULE 4: Drag/resize events use RAF + applyLayerTransform, NOT renderCanvas().
        saveHistorySnapshot() is called only on mouseup, NOT during drag.

RULE 5: The bg layer (frame:'bg') is ALWAYS z=0 and CANNOT be reordered above other layers.

RULE 6: Locked layers reject: drag, resize, keyboard nudge, delete.
        Locked layers ALLOW: select, property read, visibility toggle.

RULE 7: Crop mode disables ALL other interactions until Done or Cancel.
```
