// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Inline Text Editing
//
// Provides double-click-to-edit on text layers.  The text content
// becomes contenteditable; blur or Escape commits the changes.
//
// Dependencies:
//   - state (singleton)
//   - saveHistorySnapshot (history)
//   - renderAll (via window — full re-render after edit)
//
// Extraction step 9C of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

import { state } from '../state.js';
import { saveHistorySnapshot } from '../history.js';

// ─── _enterTextEdit — make text layer editable on canvas ────────────────────

export function _enterTextEdit(layer) {
  if (!layer || !layer.textLayer) return;
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const stage = canvas.querySelector(`.layer-stage[data-id="${layer.id}"]`);
  if (!stage) return;
  const content = stage.querySelector('.layer-content');
  if (!content) return;

  // Snapshot for undo
  saveHistorySnapshot();

  // Make the text container contenteditable
  const textEl = content.querySelector('[data-text-body]') || content;
  textEl.contentEditable = 'true';
  textEl.focus();
  stage.classList.add('text-editing');

  // Select all text on focus
  const sel = window.getSelection();
  if (sel) {
    const range = document.createRange();
    range.selectNodeContents(textEl);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  // Commit on blur
  const onBlur = () => {
    textEl.contentEditable = 'false';
    textEl.removeEventListener('blur', onBlur);
    textEl.removeEventListener('keydown', onKey);
    stage.classList.remove('text-editing');
    _commitText(layer, textEl);
  };

  // Commit on Escape, allow normal typing otherwise
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      textEl.blur();
    }
    // Ctrl/Cmd+Enter also commits
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      textEl.blur();
    }
  };

  textEl.addEventListener('blur', onBlur);
  textEl.addEventListener('keydown', onKey);
}

// ─── _exitTextEdit — programmatic exit (e.g. tool switch) ───────────────────

export function _exitTextEdit(commit = true) {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const editing = canvas.querySelector('.layer-stage.text-editing');
  if (!editing) return;
  const id = editing.dataset.id;
  const layer = state.layers.find(l => l.id === id);
  const textEl = editing.querySelector('[data-text-body]') || editing.querySelector('.layer-content');
  if (textEl && commit && layer) {
    _commitText(layer, textEl);
  }
  textEl.contentEditable = 'false';
  editing.classList.remove('text-editing');
}

// ─── _commitText — save edited text back to layer state ─────────────────────

function _commitText(layer, textEl) {
  const newText = textEl.innerText || textEl.textContent || '';
  if (newText !== layer.text) {
    layer.text = newText;
    // Re-render to pick up any size changes
    if (typeof window.renderAll === 'function') window.renderAll();
  }
}
