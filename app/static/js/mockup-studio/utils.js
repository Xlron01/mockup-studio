// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Utility Functions
//
// Pure helper functions used across the codebase.
//
// Extraction step 10C of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

export function _esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
