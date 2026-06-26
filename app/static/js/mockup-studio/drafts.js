// ─────────────────────────────────────────────────────────────────────────────
// Mockup Studio — Drafts & Persistence
//
// API helpers for saving/loading drafts and folders.  The UI rendering
// (renderDraftsTree, renderFolderPicker) stays in the legacy <script>
// for now because it depends on draftStore, _esc, _applyCanvasState,
// and other tightly-coupled legacy globals.
//
// Dependencies:
//   - window._serializeCanvasState (legacy)
//   - window._captureThumbnail (legacy)
//   - window._applyCanvasState (legacy)
//   - window.renderAll (bridge from render.js)
//
// Extraction step 10A of the modular refactor.
// ─────────────────────────────────────────────────────────────────────────────

// ─── _api — fetch wrapper for /mockup-studio/api ───────────────────────────

export async function _api(method, path, body) {
  const opts = { method, headers: {} };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const r = await fetch('/mockup-studio/api' + path, opts);
  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`${method} ${path} → ${r.status}: ${txt}`);
  }
  return r.json();
}

// ─── loadDraftIndex — fetch folders + drafts list ──────────────────────────

export async function loadDraftIndex() {
  const store = window.draftStore;
  if (!store) return;
  try {
    const data = await _api('GET', '/folders');
    store.folders = data.folders || [];
    store.drafts  = data.drafts || [];
  } catch (e) {
    console.error('loadDraftIndex failed', e);
    store.folders = [];
    store.drafts = [];
  }
  window.renderDraftsTree();
  window.renderFolderPicker();
}

// ─── loadDraftById — load a draft into the canvas ──────────────────────────

export async function loadDraftById(id) {
  const store = window.draftStore;
  if (!store) return;
  try {
    const full = await _api('GET', '/drafts/' + id);
    window._applyCanvasState(full.state);
    store.currentDraftId = full.id;
    store.currentName = full.name;
    store.currentFolderId = full.folder_id || null;
    const nm = document.getElementById('currentDraftName');
    if (nm) nm.value = full.name;
  } catch (e) {
    console.error('loadDraftById failed', e);
  }
}

// ─── saveCurrentAsDraft — save current canvas state ────────────────────────

export async function saveCurrentAsDraft() {
  const store = window.draftStore;
  if (!store) return;
  const nameEl = document.getElementById('currentDraftName');
  const name = (nameEl ? nameEl.value : '') || store.currentName || 'Untitled';
  const folderPick = document.getElementById('draftFolderPick');
  const folderId = folderPick ? (parseInt(folderPick.value, 10) || null) : store.currentFolderId;

  const state = window._serializeCanvasState ? window._serializeCanvasState() : window.state;
  const thumbnail = window._captureThumbnail ? await window._captureThumbnail() : null;

  const body = { name, state };
  if (store.currentDraftId) body.id = store.currentDraftId;
  if (folderId) body.folder_id = folderId;
  if (thumbnail) body.thumbnail = thumbnail;

  try {
    const result = await _api('POST', '/drafts', body);
    store.currentDraftId = result.id;
    store.currentName = name;
    store.currentFolderId = folderId;
    await loadDraftIndex();
  } catch (e) {
    console.error('saveCurrentAsDraft failed', e);
  }
}

// ─── createFolder — create a new folder ────────────────────────────────────

export async function createFolder() {
  const name = prompt('Folder name:');
  if (!name || !name.trim()) return;
  try {
    await _api('POST', '/folders', { name: name.trim() });
    await loadDraftIndex();
  } catch (e) {
    console.error('createFolder failed', e);
  }
}
