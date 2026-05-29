"""Centralized config — reads environment variables once.

All env-var access goes through this module. Code elsewhere imports
`Config` or `get_config()` rather than calling `os.getenv` directly.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache


@dataclass(frozen=True)
class Config:
    flask_env: str
    flask_host: str
    flask_port: int
    flask_debug: bool

    database_url: str
    secret_key: str

    timezone: str


@lru_cache(maxsize=1)
def get_config() -> Config:
    return Config(
        flask_env=os.getenv("FLASK_ENV", "development"),
        flask_host=os.getenv("FLASK_HOST", "127.0.0.1"),
        flask_port=int(os.getenv("FLASK_PORT", "5000")),
        flask_debug=os.getenv("FLASK_DEBUG", "0") == "1",
        database_url=os.getenv("DATABASE_URL", "sqlite:///data/mockup-studio.db"),
        secret_key=os.getenv("SECRET_KEY", ""),
        timezone=os.getenv("TZ", "UTC"),
    )
