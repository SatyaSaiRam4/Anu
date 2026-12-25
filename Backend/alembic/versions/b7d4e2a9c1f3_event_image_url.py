"""wedding_events.image_url

Revision ID: b7d4e2a9c1f3
Revises: a1c2e3f4b5d6
Create Date: 2026-12-25
"""
import sqlalchemy as sa
from alembic import op

revision = "b7d4e2a9c1f3"
down_revision = "a1c2e3f4b5d6"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "wedding_events",
        sa.Column("image_url", sa.String(length=1000), nullable=False, server_default=""),
    )


def downgrade() -> None:
    op.drop_column("wedding_events", "image_url")
