# Define your tables here. Every model must inherit from Base so Alembic sees it.
# Example:
#
# from sqlalchemy import String
# from sqlalchemy.orm import Mapped, mapped_column
# from app.database import Base
#
# class User(Base):
#     __tablename__ = "users"
#     id: Mapped[int] = mapped_column(primary_key=True)
#     email: Mapped[str] = mapped_column(String(255), unique=True)

from app.database import Base  # noqa: F401
