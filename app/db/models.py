"""SQLAlchemy models for Mockup Studio — 2 tables.

  mockup_folders   user-named groups for organising drafts
  mockup_drafts    full canvas state + thumbnail per saved composition

The `state` column is a JSON blob — the editor's state shape evolves
every release (new FX field, new layer property), so a blob means
no migration treadmill. Versioned via `state.schema_version`.
"""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def _utcnow() -> datetime:
    """Naive UTC datetime — store UTC, display in the user's TZ at the UI."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Base(DeclarativeBase):
    pass


class MockupFolder(Base):
    """A user-named folder grouping MockupDrafts (e.g. by client)."""

    __tablename__ = "mockup_folders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    # Display order — lower sorts first. Cheap manual reordering without
    # a separate position table; ties broken by created_at.
    sort_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=_utcnow, onupdate=_utcnow, nullable=False
    )

    # Intentionally NO cascade — folder deletion leaves drafts alive
    # and they land in "Unfiled" (folder_id NULL) via the FK SET NULL
    # rule. The user can rescue work by re-foldering them.
    drafts: Mapped[list["MockupDraft"]] = relationship(back_populates="folder")


class MockupDraft(Base):
    """One saved Mockup Studio canvas snapshot.

    `state` is the editor's full JS state object serialized to JSON
    (canvas dims, bgGradient, bgLayer, layers[], bgNoise, bgBlur,
    shadowScene, vfx, etc.). The blueprint loads it back into the
    page on demand. Schema-versioned via `state.schema_version` so
    older drafts can be upgraded transparently if the shape changes.

    `thumbnail` is an optional data: URL PNG of the canvas at the
    moment of save — kept inline in SQLite so there's no separate
    blob table.
    """

    __tablename__ = "mockup_drafts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    folder_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("mockup_folders.id", ondelete="SET NULL"), index=True
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    state: Mapped[dict] = mapped_column(JSON, nullable=False)
    thumbnail: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=_utcnow, nullable=False, index=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=_utcnow, onupdate=_utcnow, nullable=False, index=True
    )

    folder: Mapped["MockupFolder | None"] = relationship(back_populates="drafts")
