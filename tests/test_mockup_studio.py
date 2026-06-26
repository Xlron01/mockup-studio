"""Mockup Studio blueprint smoke tests — standalone edition.

Originally written as Stage 18 of the ControlRoom integration; this
copy is the standalone-repo equivalent. The ControlRoom-specific
bits (Fernet secret, app.security reset) are gone — the standalone
Mockup Studio doesn't need them.
"""

from __future__ import annotations

import secrets

import pytest


@pytest.fixture
def client(temp_db, monkeypatch):
    monkeypatch.setenv("SECRET_KEY", secrets.token_urlsafe(48))

    from app import create_app
    from app.config import get_config

    get_config.cache_clear()
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_studio_page_renders(client):
    r = client.get("/mockup-studio")
    assert r.status_code == 200
    body = r.data.decode("utf-8")
    assert "Mockup Studio" in body
    # The API endpoints the front-end calls must be present in the
    # JS modules — guards against a refactor accidentally renaming them.
    assets_js = client.get("/static/js/mockup-studio/assets.js").data.decode("utf-8")
    assert "/mockup-studio/api/images" in assets_js


def test_api_images_returns_json_list(client):
    r = client.get("/mockup-studio/api/images")
    assert r.status_code == 200
    assert r.mimetype == "application/json"
    data = r.get_json()
    assert "images" in data
    assert isinstance(data["images"], list)
    # Every entry has the expected keys (when any exist)
    for img in data["images"][:3]:
        assert "name" in img
        assert "url" in img
        assert img["url"].startswith("/mockup-studio/images/")


def test_api_images_filters_non_images(client, tmp_path, monkeypatch):
    """Garbage files in the folder must not leak into the JSON."""
    fake_dir = tmp_path / "fake_images"
    fake_dir.mkdir()
    (fake_dir / "good.png").write_bytes(b"x")
    (fake_dir / "good.jpg").write_bytes(b"x")
    (fake_dir / "garbage.txt").write_text("nope")
    (fake_dir / ".DS_Store").write_bytes(b"")

    from app.routes import mockup as mockup_mod
    monkeypatch.setattr(mockup_mod, "_IMAGES_DIR", fake_dir)

    r = client.get("/mockup-studio/api/images")
    names = {i["name"] for i in r.get_json()["images"]}
    assert names == {"good.png", "good.jpg"}


def test_api_images_includes_videos_with_type(client, tmp_path, monkeypatch):
    """Stage 18.2: videos surface in the same listing tagged type=video."""
    fake_dir = tmp_path / "media"
    fake_dir.mkdir()
    (fake_dir / "photo.png").write_bytes(b"x")
    (fake_dir / "clip.mp4").write_bytes(b"x")
    (fake_dir / "anim.webm").write_bytes(b"x")
    (fake_dir / "phone.mov").write_bytes(b"x")
    (fake_dir / "ignore.txt").write_text("nope")

    from app.routes import mockup as mockup_mod
    monkeypatch.setattr(mockup_mod, "_IMAGES_DIR", fake_dir)

    data = client.get("/mockup-studio/api/images").get_json()
    by_name = {i["name"]: i for i in data["images"]}
    assert "ignore.txt" not in by_name
    assert by_name["photo.png"]["type"] == "image"
    assert by_name["clip.mp4"]["type"] == "video"
    assert by_name["anim.webm"]["type"] == "video"
    assert by_name["phone.mov"]["type"] == "video"


def test_serve_image_404_on_traversal(client, tmp_path, monkeypatch):
    """Path traversal attempt must 404, not leak ../app/config.py."""
    from app.routes import mockup as mockup_mod
    monkeypatch.setattr(mockup_mod, "_IMAGES_DIR", tmp_path)

    r = client.get("/mockup-studio/images/..%2Fconfig.py")
    assert r.status_code in (404, 400)  # Flask normalises differently per version


def test_serve_image_404_when_folder_missing(client, tmp_path, monkeypatch):
    from app.routes import mockup as mockup_mod
    # Point at a non-existent dir
    monkeypatch.setattr(mockup_mod, "_IMAGES_DIR", tmp_path / "does_not_exist")

    r = client.get("/mockup-studio/images/anything.png")
    assert r.status_code == 404


# ─── Stage 19f — Drafts / Folders API ─────────────────────────────────


def test_folders_empty_list(client):
    """Fresh DB should return empty folders + drafts arrays."""
    r = client.get("/mockup-studio/api/folders")
    assert r.status_code == 200
    data = r.get_json()
    assert data == {"folders": [], "drafts": []}


def test_folder_create_rename_delete(client):
    # create
    r = client.post("/mockup-studio/api/folders", json={"name": "Client A"})
    assert r.status_code == 201
    fid = r.get_json()["folder"]["id"]
    # rename
    r = client.patch(f"/mockup-studio/api/folders/{fid}", json={"name": "Client X"})
    assert r.status_code == 200
    assert r.get_json()["folder"]["name"] == "Client X"
    # delete
    r = client.delete(f"/mockup-studio/api/folders/{fid}")
    assert r.status_code == 200
    # confirm gone
    r = client.get("/mockup-studio/api/folders")
    assert r.get_json()["folders"] == []


def test_folder_create_rejects_empty_name(client):
    r = client.post("/mockup-studio/api/folders", json={"name": "  "})
    assert r.status_code == 400


def test_draft_save_load_update_delete(client):
    # create a folder to attach the draft to
    r = client.post("/mockup-studio/api/folders", json={"name": "Personal"})
    fid = r.get_json()["folder"]["id"]
    # save a draft
    state = {"canvas": {"width": 1600, "height": 1200}, "layers": []}
    r = client.post("/mockup-studio/api/drafts", json={
        "name": "My shot v1",
        "folder_id": fid,
        "state": state,
        "thumbnail": "data:image/png;base64,iVBOR",
    })
    assert r.status_code == 201
    did = r.get_json()["draft"]["id"]
    # load it back
    r = client.get(f"/mockup-studio/api/drafts/{did}")
    assert r.status_code == 200
    loaded = r.get_json()
    assert loaded["name"] == "My shot v1"
    assert loaded["state"] == state
    assert loaded["folder_id"] == fid
    # update (rename via PATCH)
    r = client.patch(f"/mockup-studio/api/drafts/{did}", json={"name": "Renamed"})
    assert r.status_code == 200
    # update via POST id resave (full replace path)
    new_state = {"canvas": {"width": 800, "height": 600}, "layers": [{"id": "L1"}]}
    r = client.post("/mockup-studio/api/drafts", json={
        "id": did,
        "name": "Renamed",
        "folder_id": fid,
        "state": new_state,
    })
    assert r.status_code == 200
    r = client.get(f"/mockup-studio/api/drafts/{did}")
    assert r.get_json()["state"] == new_state
    # delete
    r = client.delete(f"/mockup-studio/api/drafts/{did}")
    assert r.status_code == 200
    r = client.get(f"/mockup-studio/api/drafts/{did}")
    assert r.status_code == 404


def test_draft_save_rejects_missing_state(client):
    r = client.post("/mockup-studio/api/drafts", json={"name": "x"})
    assert r.status_code == 400


def test_draft_drops_to_unfiled_when_folder_deleted(client):
    """SET NULL FK rule keeps drafts alive when their folder dies."""
    r = client.post("/mockup-studio/api/folders", json={"name": "Tmp"})
    fid = r.get_json()["folder"]["id"]
    r = client.post("/mockup-studio/api/drafts", json={
        "name": "Orphan-to-be",
        "folder_id": fid,
        "state": {"canvas": {"width": 1, "height": 1}},
    })
    did = r.get_json()["draft"]["id"]
    # nuke folder
    client.delete(f"/mockup-studio/api/folders/{fid}")
    # draft survives, folder_id becomes None
    r = client.get(f"/mockup-studio/api/drafts/{did}")
    assert r.status_code == 200
    assert r.get_json()["folder_id"] is None
