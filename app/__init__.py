"""Mockup Studio Flask application package.

`create_app()` is the application factory. The standalone Mockup
Studio is much simpler than ControlRoom's multi-blueprint app: a
single `mockup` blueprint, a single `/health` endpoint, no
templates other than the studio page itself.
"""

from __future__ import annotations

import mimetypes
import secrets

from flask import Flask

from app.config import get_config


VERSION = "1.0"


def create_app() -> Flask:
    cfg = get_config()
    app = Flask(__name__, template_folder="templates", static_folder="static")
    app.config["TEMPLATES_AUTO_RELOAD"] = True

    # Ensure .js files are served with the correct MIME type.
    # <script type="module"> will silently refuse to execute if the
    # Content-Type is not text/javascript or application/javascript.
    # Some OS / container environments have incomplete mime.types files.
    mimetypes.add_type("text/javascript", ".js")
    mimetypes.add_type("text/javascript", ".mjs")

    # Session secret — comes from SECRET_KEY env var in production.
    # Dev fallback is a per-process random token so flashed messages
    # don't crash a fresh checkout without a .env.
    app.secret_key = cfg.secret_key or secrets.token_urlsafe(48)

    _register_blueprints(app)
    _register_health(app)
    _init_db()

    return app


def _init_db() -> None:
    """Create all tables if they don't exist yet (idempotent)."""
    from app.db.models import Base
    from app.db.session import get_engine
    Base.metadata.create_all(get_engine())


def _register_blueprints(app: Flask) -> None:
    from app.routes import mockup
    app.register_blueprint(mockup.bp)


def _register_health(app: Flask) -> None:
    @app.get("/health")
    def _health():
        return {"status": "ok", "version": VERSION}
