"""remove the Haldi event (the family asked for it to be dropped from the card)

Revision ID: d8a1f3c5e7b9
Revises: c3e5a7d9f1b2
"""
from alembic import op

revision = "d8a1f3c5e7b9"
down_revision = "c3e5a7d9f1b2"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("DELETE FROM wedding_events WHERE kind = 'haldi'")


def downgrade() -> None:
    # data removal only; re-add Haldi through content/wedding.json if ever needed
    pass
