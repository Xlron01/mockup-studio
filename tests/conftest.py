"""Shared pytest fixtures."""

from __future__ import annotations

import os
import tempfile
from pathlib import Path

import pytest


@pytest.fixture
def temp_db(monkeypatch):
    """Point DATABASE_URL at a fresh temp SQLite file for the test.

    Yields the SQLAlchemy session factory. Engine cache is reset so
    subsequent `get_engine()` calls pick up the new URL.
    """
    tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
    tmp.close()
    db_path = Path(tmp.name)

    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_path}")

    from app import config as config_module
    from app.db import session as session_module

    config_module.get_config.cache_clear()
    session_module.reset_engine_for_tests()

    from app.db.models import Base
    engine = session_module.get_engine()
    Base.metadata.create_all(engine)

    yield session_module.get_session_factory()

    session_module.reset_engine_for_tests()
    config_module.get_config.cache_clear()
    try:
        os.unlink(db_path)
    except OSError:
        pass
