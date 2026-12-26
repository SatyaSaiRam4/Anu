"""likes on wishes: a count on each wish and one row per (wish, device)

Revision ID: e4b6c8d0a2f1
Revises: d8a1f3c5e7b9
"""
import sqlalchemy as sa
from alembic import op

revision = "e4b6c8d0a2f1"
down_revision = "d8a1f3c5e7b9"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("guest_wishes", sa.Column("likes", sa.Integer(), nullable=False, server_default="0"))
    op.create_table(
        "wish_likes",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("wish_id", sa.Integer(), sa.ForeignKey("guest_wishes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("device_hash", sa.String(64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("wish_id", "device_hash", name="uq_wish_like_device"),
    )
    op.create_index("ix_wish_likes_wish_id", "wish_likes", ["wish_id"])
    op.create_index("ix_wish_likes_device_hash", "wish_likes", ["device_hash"])


def downgrade() -> None:
    op.drop_table("wish_likes")
    op.drop_column("guest_wishes", "likes")
