"""initial: mockup folders + drafts

Revision ID: 0001_initial
Revises:
Create Date: 2026-05-28 00:00:00.000000

Standalone Mockup Studio's first and (so far) only migration.
Creates both tables fresh — there's no dependency chain because
the standalone repo starts from a clean slate.
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "0001_initial"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "mockup_folders",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("sort_index", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table(
        "mockup_drafts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("folder_id", sa.Integer(), nullable=True),
        sa.Column("name", sa.String(length=160), nullable=False),
        sa.Column("state", sa.JSON(), nullable=False),
        sa.Column("thumbnail", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["folder_id"], ["mockup_folders.id"], ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_mockup_drafts_folder_id", "mockup_drafts", ["folder_id"])
    op.create_index("ix_mockup_drafts_created_at", "mockup_drafts", ["created_at"])
    op.create_index("ix_mockup_drafts_updated_at", "mockup_drafts", ["updated_at"])


def downgrade() -> None:
    op.drop_index("ix_mockup_drafts_updated_at", table_name="mockup_drafts")
    op.drop_index("ix_mockup_drafts_created_at", table_name="mockup_drafts")
    op.drop_index("ix_mockup_drafts_folder_id", table_name="mockup_drafts")
    op.drop_table("mockup_drafts")
    op.drop_table("mockup_folders")
