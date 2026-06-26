"""Entry point for the Mockup Studio standalone app.

Usage:
    python run.py                 # dev server on 127.0.0.1:5000
    gunicorn run:app --workers 2  # production

The Flask app object is exposed at module level so a WSGI server can
import it directly.
"""

from __future__ import annotations
import os
from dotenv import load_dotenv
from flask import send_from_directory

load_dotenv()  # before importing app modules that read env vars

from app import create_app  # noqa: E402
from app.config import get_config  # noqa: E402

app = create_app()

# 1️⃣ المسار الأول المعتاد للفولدر بالكامل
@app.route('/static-ai/<path:filename>')
def serve_static_ai(filename):
    ai_dir = r"C:\tmp\mockup-studio\static-ai"
    return send_from_directory(ai_dir, filename)

# 2️⃣ ✅ حزام الأمان: لو المكتبة غافلتنا وطلبت الموديل من الجذر مباشرة بدون /static-ai/
@app.route('/models/<path:filename>')
def serve_models_directly(filename):
    models_dir = r"C:\tmp\mockup-studio\static-ai\models"
    return send_from_directory(models_dir, filename)

if __name__ == "__main__":
    cfg = get_config()
    app.run(host=cfg.flask_host, port=cfg.flask_port, debug=cfg.flask_debug)