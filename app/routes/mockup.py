"""/mockup-studio — multi-layer mockup composer.

Standalone web tool the freelancer uses to wrap their site screenshots
in browser / phone / laptop / tablet frames + stack them on a single
Dribbble-style composition for posting to design portfolios.

The tool was previously a static HTML file in the project root. This
blueprint moves it into Flask so it can:

  - List the user's ``images/`` folder via JSON
    (browsers can't read the local FS directly)
  - Serve those images at a clean URL for the canvas to fetch
  - Live alongside the rest of ControlRoom (single nav, single port)

Three routes:

  GET  /mockup-studio
        Renders the studio HTML template.

  GET  /mockup-studio/api/images
        Returns ``{"images": [{"name": ..., "url": ...}, ...]}`` listing
        every image file in ``ControlRoom/images/``. Sorted newest-first
        so freshly-dropped screenshots appear at the top of the picker.

  GET  /mockup-studio/images/<filename>
        Serves one file from the images folder. Uses
        ``send_from_directory`` so path traversal is blocked by Flask.
"""

from __future__ import annotations

from pathlib import Path

from flask import Blueprint, abort, jsonify, render_template, request, send_from_directory
from sqlalchemy import select

from app.db.models import MockupDraft, MockupFolder
from app.db.session import session_scope

bp = Blueprint("mockup", __name__, url_prefix="/mockup-studio")


# Images live at the project root in ``ControlRoom/images/``. Resolved
# once at module import so we don't recompute it per request.
_IMAGES_DIR = Path(__file__).resolve().parents[2] / "images"

# Whitelist of extensions we treat as displayable. Anything else in the
# folder (DS_Store, hidden dotfiles, .ini sidecars, ...) gets filtered
# from the picker. Stage 18.2 adds video formats so MP4/WebM mockups
# work end-to-end (preview in canvas, export as current frame).
_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
_VIDEO_EXTS = {".mp4", ".webm", ".mov", ".m4v"}
_MEDIA_EXTS = _IMAGE_EXTS | _VIDEO_EXTS


def _media_type_for(suffix: str) -> str:
    """Return 'image' or 'video' for a known suffix. Unknown → 'image'."""
    s = suffix.lower()
    if s in _VIDEO_EXTS:
        return "video"
    return "image"


@bp.get("")
def studio():
    """Render the multi-layer composer page."""
    return render_template("mockup_studio.html")


@bp.get("/api/images")
def list_images():
    """List every usable image in the images/ folder, newest first.

    The frontend renders these as thumbnail tiles in the Background and
    Layer-source pickers. The user manually drops new screenshots into
    the folder and they appear on the next reload.
    """
    if not _IMAGES_DIR.exists():
        return jsonify({"images": []})

    files = []
    for path in _IMAGES_DIR.iterdir():
        if not path.is_file():
            continue
        if path.suffix.lower() not in _MEDIA_EXTS:
            continue
        files.append(path)

    # Newest first — recently-dropped screenshots float to the top.
    files.sort(key=lambda p: p.stat().st_mtime, reverse=True)

    return jsonify({
        "images": [
            {
                "name": p.name,
                "url": f"/mockup-studio/images/{p.name}",
                "size": p.stat().st_size,
                "type": _media_type_for(p.suffix),
            }
            for p in files
        ],
    })


@bp.get("/images/<path:filename>")
def serve_image(filename: str):
    """Serve one file from the images folder.

    ``send_from_directory`` resolves the path *inside* IMAGES_DIR and
    raises 404 for anything that tries to escape via ``..`` segments —
    so a hostile filename like ``../app/config.py`` can't leak secrets.
    """
    if not _IMAGES_DIR.exists():
        abort(404)
    return send_from_directory(
        _IMAGES_DIR,
        filename,
        as_attachment=False,
        max_age=3600,  # cache for an hour — these files don't change often
    )


# ─── Font discovery & serving ─────────────────────────────────────────
_FONTS_DIR = Path(__file__).resolve().parents[2] / "fonts"
_FONT_EXTS = {".woff2", ".woff", ".ttf", ".otf"}
# Preferred order — woff2 is smallest/fastest, otf is last resort
_FONT_EXT_PRIORITY = {".woff2": 0, ".woff": 1, ".ttf": 2, ".otf": 3}

# Weight keywords → numeric CSS font-weight. Checked against the
# filename (case-insensitive). First match wins, so order matters:
# "SemiBold" must be checked before "Bold" since both contain "Bold".
_WEIGHT_MAP = [
    ("thin", "100"),
    ("hairline", "100"),
    ("extralight", "200"),
    ("ultralight", "200"),
    ("light", "300"),
    ("regular", "400"),
    ("normal", "400"),
    ("book", "400"),
    ("medium", "500"),
    ("semibold", "600"),
    ("demibold", "600"),
    ("bold", "700"),
    ("extrabold", "800"),
    ("ultrabold", "800"),
    ("black", "900"),
    ("heavy", "900"),
]


def _derive_family_name(dirname: str) -> str:
    """Turn a directory name like 'Poppins_Complete' into 'Poppins'.

    Handles camelCase (BebasNeue → Bebas Neue), underscores, and hyphens.
    """
    name = dirname
    # Strip trailing _Complete
    if name.endswith("_Complete"):
        name = name[: -len("_Complete")]
    # Split camelCase: insert space before uppercase letters following lowercase
    import re
    name = re.sub(r'([a-z])([A-Z])', r'\1 \2', name)
    # Replace _ and - with spaces
    name = name.replace("_", " ").replace("-", " ")
    # Title-case each word
    return " ".join(w.capitalize() for w in name.split())


def _extract_weight(filename: str) -> str:
    """Extract CSS font-weight from a filename like 'Poppins-Bold.woff2'."""
    stem = Path(filename).stem.lower()
    # Variable fonts cover the full weight range
    if "variablefont" in stem or "variable" in stem:
        return "100 900"
    for keyword, weight in _WEIGHT_MAP:
        if keyword in stem:
            return weight
    # No keyword found → assume Regular
    return "400"


def _extract_style(filename: str) -> str:
    """Extract 'italic' or 'normal' from a filename."""
    return "italic" if "italic" in Path(filename).stem.lower() else "normal"


def _font_format_for(ext: str) -> str:
    """Return the CSS format() string for a font extension."""
    return {
        ".woff2": "woff2",
        ".woff": "woff",
        ".ttf": "truetype",
        ".otf": "opentype",
    }.get(ext.lower(), "truetype")


@bp.get("/api/fonts")
def list_fonts():
    """Discover all usable fonts in the fonts/ folder.

    Walks each top-level subdirectory, collects font files, and groups
    them by family. Returns a list of families, each with an array of
    file entries containing the serving URL, CSS weight, style, and
    format. The frontend injects @font-face declarations from this
    data so any font dropped into the folder becomes available.
    """
    if not _FONTS_DIR.exists():
        return jsonify({"fonts": []})

    families = {}  # family_name → { weight → best file entry }

    for entry in _FONTS_DIR.iterdir():
        if not entry.is_dir() or entry.name.startswith("_") or entry.name.startswith("."):
            continue

        family_name = _derive_family_name(entry.name)

        # Recursively find all font files under this directory
        for font_path in entry.rglob("*"):
            if not font_path.is_file():
                continue
            ext = font_path.suffix.lower()
            if ext not in _FONT_EXTS:
                continue

            # Relative path from fonts/ root for the URL
            rel = font_path.relative_to(_FONTS_DIR)
            url = f"/mockup-studio/fonts/{rel.as_posix()}"
            weight = _extract_weight(font_path.name)
            style = _extract_style(font_path.name)

            # Key: weight + style (so Regular + Italic are separate)
            key = (weight, style)

            # Keep only the best format per weight+style
            existing = families.setdefault(family_name, {}).get(key)
            new_prio = _FONT_EXT_PRIORITY.get(ext, 99)
            if existing is None or new_prio < existing["_prio"]:
                families[family_name][key] = {
                    "url": url,
                    "weight": weight,
                    "style": style,
                    "format": _font_format_for(ext),
                    "_prio": new_prio,
                }

    # Build the response array, sorted by family name
    result = []
    for family_name in sorted(families.keys()):
        files = sorted(
            families[family_name].values(),
            key=lambda f: (int(f["weight"].split()[0]) if f["weight"].split()[0].isdigit() else 400, f["style"]),
        )
        # Strip the internal _prio key
        clean = [{"url": f["url"], "weight": f["weight"], "style": f["style"], "format": f["format"]} for f in files]
        result.append({"family": family_name, "files": clean})

    return jsonify({"fonts": result})


@bp.get("/fonts/<path:filename>")
def serve_font(filename: str):
    """Serve one font file from the fonts folder with long cache."""
    if not _FONTS_DIR.exists():
        abort(404)
    return send_from_directory(
        _FONTS_DIR,
        filename,
        as_attachment=False,
        max_age=86400,  # cache 24h — fonts never change once dropped
    )


# ─── Stage 19f — Drafts / Folders API ─────────────────────────────────
#
# Server-side persistence for the Mockup Studio canvas. Frontend
# fetches the full draft list on boot, lets the user save the current
# state under a name (optionally in a folder), and reload any draft
# back into the editor. All endpoints return small JSON payloads
# except `/drafts/<id>` which can be tens of KB (the canvas state
# JSON + thumbnail data URL).

# Soft limits to keep DB rows reasonable. The state blob is small
# for compositions that only reference images on disk via
# /mockup-studio/images/<name>, but balloons when the user uploads
# screenshots via the file picker — those land inline as base64
# data URLs and a single 4K screenshot can be 3-5 MB on its own.
# Stage 19p bumped the state cap from 2 MB → 50 MB after a real
# user save failed at 2.85 MB (3 layers, mid-res screenshots).
# Thumbnail cap similarly raised so high-res snapshot previews
# survive. SQLite handles TEXT columns of this size cleanly.
_MAX_STATE_KB = 51200          # 50 MB hard ceiling for `state`
_MAX_THUMB_KB = 2048           # 2 MB ceiling for thumbnail data URL
_MAX_NAME_LEN = 160


def _draft_brief(d: MockupDraft) -> dict:
    """Light-weight draft summary for the list endpoint (no `state` blob)."""
    return {
        "id": d.id,
        "folder_id": d.folder_id,
        "name": d.name,
        "thumbnail": d.thumbnail,
        "updated_at": d.updated_at.isoformat() if d.updated_at else None,
        "created_at": d.created_at.isoformat() if d.created_at else None,
    }


def _folder_brief(f: MockupFolder) -> dict:
    return {
        "id": f.id,
        "name": f.name,
        "sort_index": f.sort_index,
    }


# ─── Folders ───────────────────────────────────────────────────────────


@bp.get("/api/folders")
def folders_list():
    """Return all folders + every draft (summary, no state blob).

    One round-trip on editor boot covers the whole sidebar tree.
    """
    with session_scope() as db:
        folders = db.scalars(
            select(MockupFolder).order_by(MockupFolder.sort_index, MockupFolder.created_at)
        ).all()
        drafts = db.scalars(
            select(MockupDraft).order_by(MockupDraft.updated_at.desc())
        ).all()
        return jsonify({
            "folders": [_folder_brief(f) for f in folders],
            "drafts":  [_draft_brief(d)  for d in drafts],
        })


@bp.post("/api/folders")
def folders_create():
    """Create a folder. Body: {"name": "Client A"}."""
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name or len(name) > _MAX_NAME_LEN:
        return jsonify({"error": "name required (1-160 chars)"}), 400
    with session_scope() as db:
        f = MockupFolder(name=name)
        db.add(f)
        db.flush()
        return jsonify({"folder": _folder_brief(f)}), 201


@bp.patch("/api/folders/<int:folder_id>")
def folders_rename(folder_id: int):
    """Rename a folder. Body: {"name": "New name"}."""
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name or len(name) > _MAX_NAME_LEN:
        return jsonify({"error": "name required (1-160 chars)"}), 400
    with session_scope() as db:
        f = db.get(MockupFolder, folder_id)
        if not f:
            return jsonify({"error": "folder not found"}), 404
        f.name = name
        db.flush()
        return jsonify({"folder": _folder_brief(f)})


@bp.delete("/api/folders/<int:folder_id>")
def folders_delete(folder_id: int):
    """Delete a folder. Drafts inside fall back to "Unfiled" (folder_id NULL)
    because of the SET NULL FK rule in the migration."""
    with session_scope() as db:
        f = db.get(MockupFolder, folder_id)
        if not f:
            return jsonify({"error": "folder not found"}), 404
        db.delete(f)
        return jsonify({"ok": True})


# ─── Drafts ────────────────────────────────────────────────────────────


@bp.post("/api/drafts")
def drafts_save():
    """Create or update a draft.

    Body: {
      "id": <int|null>,            # update if present, create if null
      "name": "My shot",
      "folder_id": <int|null>,
      "state": {...},              # full editor state JSON
      "thumbnail": "data:image/png;..."   # optional
    }
    """
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    state = data.get("state")
    thumb = data.get("thumbnail")
    folder_id = data.get("folder_id")
    draft_id = data.get("id")

    if not name or len(name) > _MAX_NAME_LEN:
        return jsonify({"error": "name required (1-160 chars)"}), 400
    if not isinstance(state, dict):
        return jsonify({"error": "state must be a JSON object"}), 400

    # Cheap byte-budget sanity check — serialised once for the size
    # measure, then handed to SQLAlchemy which serialises again. Fine
    # for the once-per-save call frequency.
    import json
    state_bytes = len(json.dumps(state))
    if state_bytes > _MAX_STATE_KB * 1024:
        return jsonify({"error": f"state too large ({state_bytes} bytes)"}), 413
    if thumb and len(thumb) > _MAX_THUMB_KB * 1024:
        return jsonify({"error": f"thumbnail too large ({len(thumb)} bytes)"}), 413

    with session_scope() as db:
        if draft_id:
            d = db.get(MockupDraft, draft_id)
            if not d:
                return jsonify({"error": "draft not found"}), 404
        else:
            d = MockupDraft(name=name, state={}, thumbnail=None)
            db.add(d)
        d.name = name
        d.folder_id = folder_id if folder_id else None
        d.state = state
        if thumb is not None:
            d.thumbnail = thumb
        db.flush()
        return jsonify({"draft": _draft_brief(d)}), 200 if draft_id else 201


@bp.get("/api/drafts/<int:draft_id>")
def drafts_load(draft_id: int):
    """Return the full draft including the state blob."""
    with session_scope() as db:
        d = db.get(MockupDraft, draft_id)
        if not d:
            return jsonify({"error": "draft not found"}), 404
        return jsonify({
            "id": d.id,
            "folder_id": d.folder_id,
            "name": d.name,
            "state": d.state,
            "thumbnail": d.thumbnail,
            "updated_at": d.updated_at.isoformat() if d.updated_at else None,
            "created_at": d.created_at.isoformat() if d.created_at else None,
        })


@bp.patch("/api/drafts/<int:draft_id>")
def drafts_move_or_rename(draft_id: int):
    """Rename, re-folder, or both. Body: {"name"?, "folder_id"?}."""
    data = request.get_json(silent=True) or {}
    with session_scope() as db:
        d = db.get(MockupDraft, draft_id)
        if not d:
            return jsonify({"error": "draft not found"}), 404
        if "name" in data:
            name = (data["name"] or "").strip()
            if not name or len(name) > _MAX_NAME_LEN:
                return jsonify({"error": "name required (1-160 chars)"}), 400
            d.name = name
        if "folder_id" in data:
            d.folder_id = data["folder_id"] if data["folder_id"] else None
        db.flush()
        return jsonify({"draft": _draft_brief(d)})


@bp.delete("/api/drafts/<int:draft_id>")
def drafts_delete(draft_id: int):
    with session_scope() as db:
        d = db.get(MockupDraft, draft_id)
        if not d:
            return jsonify({"error": "draft not found"}), 404
        db.delete(d)
        return jsonify({"ok": True})
