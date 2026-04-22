"""Initial tables: words and reviews

Revision ID: 0001
Revises:
Create Date: 2026-04-20
"""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "words",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("word", sa.String(), nullable=False),
        sa.Column("definition", sa.String(), nullable=False),
        sa.Column("language", sa.String(), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
    )

    op.create_table(
        "reviews",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("word_id", sa.Integer(), sa.ForeignKey("words.id", ondelete="CASCADE"), nullable=False),
        sa.Column("review_date", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("score", sa.Integer(), sa.CheckConstraint("score BETWEEN 0 AND 5")),
        sa.Column("interval", sa.Integer()),
        sa.Column("easiness_factor", sa.Float()),
        sa.Column("repetition", sa.Integer()),
        sa.Column("next_review", sa.DateTime()),
    )


def downgrade() -> None:
    op.drop_table("reviews")
    op.drop_table("words")
