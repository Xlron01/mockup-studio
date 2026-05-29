"""Mockup Studio Flask application package.

`create_app()` is the application factory. The standalone Mockup
Studio is much simpler than ControlRoom's multi-blueprint app: a
single `mockup` blueprint, a single `/health` endpoint, no
templates other than the studio page itself.
"""

from __future__ import annotations

import secrets

from flask import Flask

from app.config import get_config


VERSION = "1.0"


def create_app() -> Flask:
    cfg = get_config()
    app = Flask(__name__, template_folder="templates", static_folder=None)

    # Session secret — comes from SECRET_KEY env var in production.
    # Dev fallback is a per-process random token so flashed messages
    # don't crash a fresh checkout without a .env.
    app.secret_key = cfg.secret_key or secrets.token_urlsafe(48)

    _register_blueprints(app)
    _register_health(app)

    return app


def _register_blueprints(app: Flask) -> None:
    from app.routes import mockup
    app.register_blueprint(mockup.bp)


def _register_health(app: Flask) -> None:
    @app.get("/health")
    def _health():
        return {"status": "ok", "version": VERSION}
