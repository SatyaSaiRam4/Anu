"""wedding_events.time_label_te

Revision ID: a1c2e3f4b5d6
Revises: 957250d77bcb
Create Date: 2026-12-25
"""
import sqlalchemy as sa
from alembic import op

revision = "a1c2e3f4b5d6"
down_revision = "957250d77bcb"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "wedding_events",
        sa.Column("time_label_te", sa.String(length=200), nullable=False, server_default=""),
    )


def downgrade() -> None:
    op.drop_column("wedding_events", "time_label_te")
