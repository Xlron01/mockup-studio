// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Capability System
//
// Determines which features and UI controls are available for a given layer
// based on its type (text, shape, frame, group).
// ─────────────────────────────────────────────────────────────────────────────

export function getLayerCapabilities(layer) {
  if (!layer) return {};

  const isText    = !!layer.textLayer;
  const isShape   = !!layer.shapeType;
  const isGroup   = !!layer.isGroup;
  const isFrame   = !isText && !isShape && !isGroup; // legacy image/device layer
  const shape     = layer.shapeType || '';

  const caps = {
    fill:           false,
    stroke:         false,
    cornerRadius:   false,
    perCornerRadius:false,
    cropMode:       false,
    shadow:         false,
    opacity:        true,
    typography:     false,
    deviceSkin:     false,
    imagePicker:    false,
    resize:         true,
  };

  if (isGroup) {
    // Groups: only opacity (effective) + resize of bounding box
    caps.opacity = true;
    caps.resize  = true;
  } else if (isText) {
    caps.typography   = true;
    caps.fill         = true;  // = text color
    caps.shadow       = true;
    caps.opacity      = true;
  } else if (isShape) {
    if (shape === 'line') {
      // Line: stroke-only, no fill, no shadow, no radius
      caps.stroke  = true;
      caps.shadow  = false;
    } else {
      caps.fill    = true;
      caps.stroke  = true;
      caps.shadow  = true;
      if (shape === 'rectangle') {
        caps.cornerRadius    = true;
        caps.perCornerRadius = true;
      } else if (shape === 'triangle') {
        caps.cornerRadius = true;   // vertex radius (master slider only)
      }
      // circle: no radius controls
    }
  } else if (isFrame) {
    // Legacy image / device-skin layer
    caps.fill        = true;   // style presets act as fill
    caps.stroke      = true;
    caps.cornerRadius    = true;
    caps.perCornerRadius = true;
    caps.cropMode    = true;
    caps.deviceSkin  = true;
    caps.imagePicker = true;
    caps.shadow      = true;
    caps.opacity     = true;
  }

  return caps;
}
