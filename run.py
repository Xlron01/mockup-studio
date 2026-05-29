"""Entry point for the Mockup Studio standalone app.

Usage:
    python run.py                 # dev server on 127.0.0.1:5000
    gunicorn run:app --workers 2  # production

The Flask app object is exposed at module level so a WSGI server can
import it directly.
"""

from __future__ import annotations

from dotenv import load_dotenv

load_dotenv()  # before importing app modules that read env vars

from app import create_app  # noqa: E402
from app.config import get_config  # noqa: E402

app = create_app()


if __name__ == "__main__":
    cfg = get_config()
    app.run(host=cfg.flask_host, port=cfg.flask_port, debug=cfg.flask_debug)
