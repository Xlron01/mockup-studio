// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Canvas FX (Noise, Scene, VFX)
//
// Pure-rendering helpers used by renderCanvas. No DOM state, no side-effects.
// Each function is self-contained and can be unit-tested in isolation.
//
// Dependencies: none.
//
// Extraction step 10D of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

let _NOISE_DATAURL_CACHE = null;

export function _noiseDataUrl() {
  if (_NOISE_DATAURL_CACHE) return _NOISE_DATAURL_CACHE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>
    <rect width="100%" height="100%" filter="url(#n)" opacity="0.85"/></svg>`;
  _NOISE_DATAURL_CACHE = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  return _NOISE_DATAURL_CACHE;
}

export function _sceneDataUrl(kind) {
  if (kind === 'shadow') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200">
      <defs>
        <radialGradient id="g1" cx="80%" cy="20%" r="55%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="g2" cx="15%" cy="85%" r="60%">
          <stop offset="0%" stop-color="#000" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g1)"/>
      <rect width="100%" height="100%" fill="url(#g2)"/></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  if (kind === 'shapes') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200">
      <defs>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="40"/></filter>
      </defs>
      <g filter="url(#sh)" fill="#000" fill-opacity="0.5">
        <circle cx="220" cy="260" r="180"/>
        <rect x="1100" y="180" width="320" height="320" rx="40" transform="rotate(18 1260 340)"/>
        <ellipse cx="900" cy="950" rx="280" ry="180"/>
      </g></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  return '';
}

export function _applyVfxStyle(el, kind) {
  el.style.background = '';
  el.style.backgroundImage = '';
  el.style.boxShadow = '';
  el.style.mixBlendMode = '';
  el.style.opacity = '1';
  if (kind === 'vignette') {
    el.style.background = 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.85) 130%)';
  } else if (kind === 'grain') {
    el.style.backgroundImage = `url("${_noiseDataUrl()}")`;
    el.style.opacity = '0.35';
    el.style.mixBlendMode = 'overlay';
  } else if (kind === 'chromatic') {
    el.style.boxShadow = 'inset 4px 0 0 rgba(255,0,90,0.18), inset -4px 0 0 rgba(0,200,255,0.18)';
  } else if (kind === 'tilt_shift') {
    el.style.background = 'linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.35) 100%)';
  }
}
