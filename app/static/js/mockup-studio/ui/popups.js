// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Popups Manager
//
// Centralized source for showing/hiding ALL popups/modals in the app.
// Replaces scattered show/hide logic with a single source of truth.
//
// Extraction step 7a of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

let _openPopupId = null;

export function showPopup(id) {
  closeAllPopups();
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('visible');
    _openPopupId = id;
  }
}

export function hidePopup(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('visible');
    if (_openPopupId === id) _openPopupId = null;
  }
}

export function closeAllPopups() {
  document.querySelectorAll('.ctx-menu.visible, .modal-overlay[style*="flex"], .modal-overlay[style*="block"]').forEach(el => {
    el.classList.remove('visible');
    el.style.display = 'none';
  });
  _openPopupId = null;
}

export function isPopupOpen(id) {
  return _openPopupId === id;
}

export function getOpenPopupId() {
  return _openPopupId;
}
