"""wedding_settings.deity_pairs

Revision ID: c3e5a7d9f1b2
Revises: b7d4e2a9c1f3
Create Date: 2026-12-25
"""
import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "c3e5a7d9f1b2"
down_revision = "b7d4e2a9c1f3"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "wedding_settings",
        sa.Column("deity_pairs", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default="[]"),
    )


def downgrade() -> None:
    op.drop_column("wedding_settings", "deity_pairs")
