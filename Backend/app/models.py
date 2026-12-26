"""PostgreSQL tables for PelliVerse."""
from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    LargeBinary,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

STATUS_VALUES = ("pending", "approved", "rejected")


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class WeddingSettings(TimestampMixin, Base):
    """Single row (id=1): site-wide settings."""

    __tablename__ = "wedding_settings"
    __table_args__ = (CheckConstraint("id = 1", name="ck_wedding_settings_singleton"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    site_title: Mapped[str] = mapped_column(String(200), default="PelliVerse")
    site_tagline: Mapped[str] = mapped_column(String(300), default="A Celebration of Togetherness")
    site_tagline_te: Mapped[str] = mapped_column(String(300), default="కలయికల వేడుక")
    blessing_line_te: Mapped[str] = mapped_column(String(300), default="శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు")
    wedding_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    muhurtham_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    muhurtham_label: Mapped[str] = mapped_column(String(200), default="")
    muhurtham_label_te: Mapped[str] = mapped_column(String(200), default="")
    hero_image_url: Mapped[str] = mapped_column(String(1000), default="")
    music_url: Mapped[str] = mapped_column(String(1000), default="")
    theme_primary: Mapped[str] = mapped_column(String(20), default="#7a1f2b")
    theme_accent: Mapped[str] = mapped_column(String(20), default="#b8892c")
    animations_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    sections: Mapped[dict] = mapped_column(JSONB, default=dict)
    # divine couples shown beside the card: [{he_url, he_te, she_url, she_te}]
    deity_pairs: Mapped[list] = mapped_column(JSONB, default=list, server_default="[]")
    allow_downloads: Mapped[bool] = mapped_column(Boolean, default=True)
    auto_approve_wishes: Mapped[bool] = mapped_column(Boolean, default=False)
    guest_uploads_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    developer_name: Mapped[str] = mapped_column(String(200), default="")
    developer_title: Mapped[str] = mapped_column(String(200), default="Full Stack Developer")
    developer_link: Mapped[str] = mapped_column(String(500), default="")
    share_title: Mapped[str] = mapped_column(String(300), default="")
    share_description: Mapped[str] = mapped_column(String(500), default="")
    share_image_url: Mapped[str] = mapped_column(String(1000), default="")
    published: Mapped[bool] = mapped_column(Boolean, default=False)


class CoupleDetails(TimestampMixin, Base):
    """Single row (id=1): bride & groom."""

    __tablename__ = "couple_details"
    __table_args__ = (CheckConstraint("id = 1", name="ck_couple_details_singleton"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    bride_name: Mapped[str] = mapped_column(String(200), default="")
    bride_name_te: Mapped[str] = mapped_column(String(200), default="")
    groom_name: Mapped[str] = mapped_column(String(200), default="")
    groom_name_te: Mapped[str] = mapped_column(String(200), default="")
    bride_photo_url: Mapped[str] = mapped_column(String(1000), default="")
    groom_photo_url: Mapped[str] = mapped_column(String(1000), default="")
    couple_photo_url: Mapped[str] = mapped_column(String(1000), default="")
    bride_childhood_url: Mapped[str] = mapped_column(String(1000), default="")
    groom_childhood_url: Mapped[str] = mapped_column(String(1000), default="")
    bride_intro: Mapped[str] = mapped_column(Text, default="")
    bride_intro_te: Mapped[str] = mapped_column(Text, default="")
    groom_intro: Mapped[str] = mapped_column(Text, default="")
    groom_intro_te: Mapped[str] = mapped_column(Text, default="")
    bride_parents: Mapped[str] = mapped_column(String(400), default="")
    bride_parents_te: Mapped[str] = mapped_column(String(400), default="")
    groom_parents: Mapped[str] = mapped_column(String(400), default="")
    groom_parents_te: Mapped[str] = mapped_column(String(400), default="")
    couple_story: Mapped[str] = mapped_column(Text, default="")
    couple_story_te: Mapped[str] = mapped_column(Text, default="")
    family_info: Mapped[str] = mapped_column(Text, default="")
    family_info_te: Mapped[str] = mapped_column(Text, default="")
    engagement_photos: Mapped[list] = mapped_column(JSONB, default=list)


class WeddingVenue(TimestampMixin, Base):
    __tablename__ = "wedding_venues"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(300), default="")
    name_te: Mapped[str] = mapped_column(String(300), default="")
    address: Mapped[str] = mapped_column(Text, default="")
    address_te: Mapped[str] = mapped_column(Text, default="")
    village: Mapped[str] = mapped_column(String(200), default="")
    city: Mapped[str] = mapped_column(String(200), default="")
    district: Mapped[str] = mapped_column(String(200), default="")
    state: Mapped[str] = mapped_column(String(200), default="")
    pincode: Mapped[str] = mapped_column(String(20), default="")
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)
    maps_url: Mapped[str] = mapped_column(String(1000), default="")
    photo_url: Mapped[str] = mapped_column(String(1000), default="")
    contacts: Mapped[list] = mapped_column(JSONB, default=list)  # [{name, phone}]
    parking_info: Mapped[str] = mapped_column(Text, default="")
    parking_info_te: Mapped[str] = mapped_column(Text, default="")
    is_primary: Mapped[bool] = mapped_column(Boolean, default=True, index=True)

    __table_args__ = (
        CheckConstraint("latitude IS NULL OR (latitude BETWEEN -90 AND 90)", name="ck_venue_lat"),
        CheckConstraint("longitude IS NULL OR (longitude BETWEEN -180 AND 180)", name="ck_venue_lng"),
    )


class WeddingEvent(TimestampMixin, Base):
    __tablename__ = "wedding_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    kind: Mapped[str] = mapped_column(String(50), default="other")  # muhurtham, reception, lunch...
    name: Mapped[str] = mapped_column(String(200))
    name_te: Mapped[str] = mapped_column(String(200), default="")
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    time_label: Mapped[str] = mapped_column(String(200), default="")
    time_label_te: Mapped[str] = mapped_column(String(200), default="", server_default="")
    description: Mapped[str] = mapped_column(Text, default="")
    description_te: Mapped[str] = mapped_column(Text, default="")
    image_url: Mapped[str] = mapped_column(String(1000), default="", server_default="")
    venue_id: Mapped[int | None] = mapped_column(
        ForeignKey("wedding_venues.id", ondelete="SET NULL"), index=True
    )
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    venue: Mapped[WeddingVenue | None] = relationship()


class Invitation(TimestampMixin, Base):
    """Single row (id=1): invitation content."""

    __tablename__ = "invitations"
    __table_args__ = (CheckConstraint("id = 1", name="ck_invitations_singleton"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    heading: Mapped[str] = mapped_column(String(300), default="Wedding Invitation")
    heading_te: Mapped[str] = mapped_column(String(300), default="వివాహ ఆహ్వానం")
    message: Mapped[str] = mapped_column(Text, default="")
    message_te: Mapped[str] = mapped_column(Text, default="")
    family_message: Mapped[str] = mapped_column(Text, default="")
    family_message_te: Mapped[str] = mapped_column(Text, default="")
    hosts: Mapped[str] = mapped_column(Text, default="")
    hosts_te: Mapped[str] = mapped_column(Text, default="")
    image_url: Mapped[str] = mapped_column(String(1000), default="")
    video_url: Mapped[str] = mapped_column(String(1000), default="")
    video_poster_url: Mapped[str] = mapped_column(String(1000), default="")


class GalleryCategory(TimestampMixin, Base):
    __tablename__ = "gallery_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    name_te: Mapped[str] = mapped_column(String(120), default="")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    images: Mapped[list[GalleryImage]] = relationship(back_populates="category")


class GalleryImage(TimestampMixin, Base):
    __tablename__ = "gallery_images"
    __table_args__ = (Index("ix_gallery_images_cat_order", "category_id", "sort_order"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    category_id: Mapped[int | None] = mapped_column(
        ForeignKey("gallery_categories.id", ondelete="SET NULL")
    )
    url: Mapped[str] = mapped_column(String(1000))
    thumb_url: Mapped[str] = mapped_column(String(1000), default="")
    width: Mapped[int | None] = mapped_column(Integer)
    height: Mapped[int | None] = mapped_column(Integer)
    caption: Mapped[str] = mapped_column(String(500), default="")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    source: Mapped[str] = mapped_column(String(20), default="admin")  # admin | guest
    contributor: Mapped[str] = mapped_column(String(120), default="")

    category: Mapped[GalleryCategory | None] = relationship(back_populates="images")


class GuestWish(TimestampMixin, Base):
    __tablename__ = "guest_wishes"
    __table_args__ = (
        CheckConstraint("status IN ('pending','approved','rejected')", name="ck_wish_status"),
        CheckConstraint("char_length(guest_name) BETWEEN 1 AND 120", name="ck_wish_name_len"),
        CheckConstraint("char_length(message) BETWEEN 1 AND 2000", name="ck_wish_msg_len"),
        Index("ix_guest_wishes_status_created", "status", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    guest_name: Mapped[str] = mapped_column(String(120))
    relationship_label: Mapped[str] = mapped_column("relationship", String(120), default="")
    message: Mapped[str] = mapped_column(Text)
    photo_url: Mapped[str] = mapped_column(String(1000), default="")
    photo_thumb_url: Mapped[str] = mapped_column(String(1000), default="")
    language: Mapped[str] = mapped_column(String(10), default="en")
    status: Mapped[str] = mapped_column(String(20), default="pending")
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    ip_hash: Mapped[str] = mapped_column(String(64), default="")
    likes: Mapped[int] = mapped_column(Integer, default=0, server_default="0")


class WishLike(Base):
    """One heart per device per wish: the unique pair is what stops a device liking twice."""

    __tablename__ = "wish_likes"
    __table_args__ = (UniqueConstraint("wish_id", "device_hash", name="uq_wish_like_device"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    wish_id: Mapped[int] = mapped_column(ForeignKey("guest_wishes.id", ondelete="CASCADE"), index=True)
    device_hash: Mapped[str] = mapped_column(String(64), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class GuestUpload(TimestampMixin, Base):
    __tablename__ = "guest_uploads"
    __table_args__ = (
        CheckConstraint("status IN ('pending','approved','rejected')", name="ck_upload_status"),
        Index("ix_guest_uploads_status_created", "status", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    guest_name: Mapped[str] = mapped_column(String(120), default="")
    caption: Mapped[str] = mapped_column(String(500), default="")
    category_id: Mapped[int | None] = mapped_column(
        ForeignKey("gallery_categories.id", ondelete="SET NULL")
    )
    url: Mapped[str] = mapped_column(String(1000))
    thumb_url: Mapped[str] = mapped_column(String(1000), default="")
    width: Mapped[int | None] = mapped_column(Integer)
    height: Mapped[int | None] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(20), default="pending")
    gallery_image_id: Mapped[int | None] = mapped_column(
        ForeignKey("gallery_images.id", ondelete="SET NULL")
    )
    ip_hash: Mapped[str] = mapped_column(String(64), default="")


class AdminSession(Base):
    __tablename__ = "admin_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    user_agent: Mapped[str] = mapped_column(String(300), default="")
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)


class WebsiteAnalytics(Base):
    __tablename__ = "website_analytics"
    __table_args__ = (Index("ix_analytics_event_created", "event_type", "created_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event_type: Mapped[str] = mapped_column(String(40))  # visit, wish, upload, share
    path: Mapped[str] = mapped_column(String(300), default="")
    visitor_id: Mapped[str] = mapped_column(String(64), default="", index=True)
    detail: Mapped[str] = mapped_column(String(300), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class MediaFile(Base):
    """Uploaded file bytes, used when Cloudinary is not configured."""

    __tablename__ = "media_files"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    content_type: Mapped[str] = mapped_column(String(100))
    size: Mapped[int] = mapped_column(Integer)
    data: Mapped[bytes] = mapped_column(LargeBinary)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
