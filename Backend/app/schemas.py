"""Request/response models."""
from __future__ import annotations

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

Short = Annotated[str, StringConstraints(max_length=300, strip_whitespace=True)]
Medium = Annotated[str, StringConstraints(max_length=1000, strip_whitespace=True)]
Long = Annotated[str, StringConstraints(max_length=8000, strip_whitespace=True)]
Color = Annotated[str, StringConstraints(pattern=r"^#[0-9a-fA-F]{6}$")]

SECTION_KEYS = ("countdown", "invitation", "couple", "events", "venue", "gallery", "wishes", "music", "guest_uploads")
DEFAULT_SECTIONS = {k: True for k in SECTION_KEYS}


def _url_ok(v: str) -> str:
    # absolute http(s) URLs, or same-site paths such as /api/media/<id> or /media/invitation.mp4
    if v and not (v.startswith(("https://", "http://")) or (v.startswith("/") and not v.startswith("//"))):
        raise ValueError("Must be an http(s) URL or a site path")
    return v


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- outputs ----------

class SettingsOut(ORM):
    site_title: str
    site_tagline: str
    site_tagline_te: str
    blessing_line_te: str
    wedding_date: datetime | None
    muhurtham_at: datetime | None
    muhurtham_label: str
    muhurtham_label_te: str
    hero_image_url: str
    music_url: str
    theme_primary: str
    theme_accent: str
    animations_enabled: bool
    sections: dict
    deity_pairs: list[dict] = []
    allow_downloads: bool
    auto_approve_wishes: bool
    guest_uploads_enabled: bool
    developer_name: str
    developer_title: str
    developer_link: str
    share_title: str
    share_description: str
    share_image_url: str
    published: bool
    updated_at: datetime

    @field_validator("sections", mode="before")
    @classmethod
    def _sections(cls, v):
        return {**DEFAULT_SECTIONS, **(v or {})}

    @field_validator("deity_pairs", mode="before")
    @classmethod
    def _pairs(cls, v):
        return v or []


class InvitationOut(ORM):
    heading: str
    heading_te: str
    message: str
    message_te: str
    family_message: str
    family_message_te: str
    hosts: str
    hosts_te: str
    image_url: str
    video_url: str
    video_poster_url: str


class CoupleOut(ORM):
    bride_name: str
    bride_name_te: str
    groom_name: str
    groom_name_te: str
    bride_photo_url: str
    groom_photo_url: str
    couple_photo_url: str
    bride_childhood_url: str
    groom_childhood_url: str
    bride_intro: str
    bride_intro_te: str
    groom_intro: str
    groom_intro_te: str
    bride_parents: str
    bride_parents_te: str
    groom_parents: str
    groom_parents_te: str
    couple_story: str
    couple_story_te: str
    family_info: str
    family_info_te: str
    engagement_photos: list[str]


class Contact(BaseModel):
    name: Short = ""
    phone: Annotated[str, StringConstraints(max_length=30, strip_whitespace=True, pattern=r"^[0-9+()\-\s]*$")] = ""


class VenueOut(ORM):
    id: int
    name: str
    name_te: str
    address: str
    address_te: str
    village: str
    city: str
    district: str
    state: str
    pincode: str
    latitude: float | None
    longitude: float | None
    maps_url: str
    photo_url: str
    contacts: list[Contact]
    parking_info: str
    parking_info_te: str
    is_primary: bool


class EventOut(ORM):
    id: int
    kind: str
    name: str
    name_te: str
    starts_at: datetime | None
    ends_at: datetime | None
    time_label: str
    time_label_te: str
    description: str
    description_te: str
    image_url: str
    venue_id: int | None
    sort_order: int


class CategoryOut(ORM):
    id: int
    slug: str
    name: str
    name_te: str
    sort_order: int


class ImageOut(ORM):
    id: int
    category_id: int | None
    url: str
    thumb_url: str
    width: int | None
    height: int | None
    caption: str
    sort_order: int
    source: str
    contributor: str
    created_at: datetime


class WishOut(ORM):
    id: int
    guest_name: str
    relationship: str = Field(validation_alias="relationship_label")
    message: str
    photo_url: str
    photo_thumb_url: str
    language: str
    is_featured: bool
    likes: int = 0
    created_at: datetime


class WishAdminOut(WishOut):
    status: str
    approved_at: datetime | None


class UploadAdminOut(ORM):
    id: int
    guest_name: str
    caption: str
    category_id: int | None
    url: str
    thumb_url: str
    status: str
    created_at: datetime


class SiteOut(BaseModel):
    settings: SettingsOut
    invitation: InvitationOut
    couple: CoupleOut
    venue: VenueOut | None
    venues: list[VenueOut]
    events: list[EventOut]


# ---------- inputs (all optional => partial updates) ----------

class WeddingIn(BaseModel):
    site_title: Short | None = None
    site_tagline: Short | None = None
    site_tagline_te: Short | None = None
    blessing_line_te: Short | None = None
    wedding_date: datetime | None = None
    muhurtham_at: datetime | None = None
    muhurtham_label: Short | None = None
    muhurtham_label_te: Short | None = None
    hero_image_url: Medium | None = None
    published: bool | None = None

    @field_validator("hero_image_url")
    @classmethod
    def _urls(cls, v):
        return _url_ok(v) if v else v


class DeityPair(BaseModel):
    he_url: Medium = ""
    he_te: Short = ""
    she_url: Medium = ""
    she_te: Short = ""

    @field_validator("he_url", "she_url")
    @classmethod
    def _urls(cls, v):
        return _url_ok(v) if v else v


class SettingsIn(BaseModel):
    site_title: Short | None = None
    theme_primary: Color | None = None
    theme_accent: Color | None = None
    music_url: Medium | None = None
    animations_enabled: bool | None = None
    sections: dict[str, bool] | None = None
    deity_pairs: list[DeityPair] | None = Field(default=None, max_length=6)
    allow_downloads: bool | None = None
    auto_approve_wishes: bool | None = None
    guest_uploads_enabled: bool | None = None
    developer_name: Short | None = None
    developer_title: Short | None = None
    developer_link: Medium | None = None
    share_title: Short | None = None
    share_description: Medium | None = None
    share_image_url: Medium | None = None

    @field_validator("music_url", "developer_link", "share_image_url")
    @classmethod
    def _urls(cls, v):
        return _url_ok(v) if v else v

    @field_validator("sections")
    @classmethod
    def _sections(cls, v):
        if v is None:
            return v
        return {k: bool(val) for k, val in v.items() if k in SECTION_KEYS}


class InvitationIn(BaseModel):
    heading: Short | None = None
    heading_te: Short | None = None
    message: Long | None = None
    message_te: Long | None = None
    family_message: Long | None = None
    family_message_te: Long | None = None
    hosts: Long | None = None
    hosts_te: Long | None = None
    image_url: Medium | None = None
    video_url: Medium | None = None
    video_poster_url: Medium | None = None

    @field_validator("image_url", "video_url", "video_poster_url")
    @classmethod
    def _urls(cls, v):
        return _url_ok(v) if v else v


class CoupleIn(BaseModel):
    bride_name: Short | None = None
    bride_name_te: Short | None = None
    groom_name: Short | None = None
    groom_name_te: Short | None = None
    bride_photo_url: Medium | None = None
    groom_photo_url: Medium | None = None
    couple_photo_url: Medium | None = None
    bride_childhood_url: Medium | None = None
    groom_childhood_url: Medium | None = None
    bride_intro: Long | None = None
    bride_intro_te: Long | None = None
    groom_intro: Long | None = None
    groom_intro_te: Long | None = None
    bride_parents: Short | None = None
    bride_parents_te: Short | None = None
    groom_parents: Short | None = None
    groom_parents_te: Short | None = None
    couple_story: Long | None = None
    couple_story_te: Long | None = None
    family_info: Long | None = None
    family_info_te: Long | None = None
    engagement_photos: list[Medium] | None = Field(default=None, max_length=30)

    @field_validator(
        "bride_photo_url", "groom_photo_url", "couple_photo_url",
        "bride_childhood_url", "groom_childhood_url",
    )
    @classmethod
    def _urls(cls, v):
        return _url_ok(v) if v else v

    @field_validator("engagement_photos")
    @classmethod
    def _photos(cls, v):
        return [_url_ok(u) for u in v if u] if v is not None else v


class VenueIn(BaseModel):
    name: Short | None = None
    name_te: Short | None = None
    address: Long | None = None
    address_te: Long | None = None
    village: Short | None = None
    city: Short | None = None
    district: Short | None = None
    state: Short | None = None
    pincode: Annotated[str, StringConstraints(max_length=20, strip_whitespace=True)] | None = None
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    maps_url: Medium | None = None
    photo_url: Medium | None = None
    contacts: list[Contact] | None = Field(default=None, max_length=20)
    parking_info: Long | None = None
    parking_info_te: Long | None = None
    is_primary: bool | None = None

    @field_validator("maps_url", "photo_url")
    @classmethod
    def _urls(cls, v):
        return _url_ok(v) if v else v


class EventIn(BaseModel):
    kind: Annotated[str, StringConstraints(max_length=50, strip_whitespace=True)] = "other"
    name: Annotated[str, StringConstraints(min_length=1, max_length=200, strip_whitespace=True)]
    name_te: Short = ""
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    time_label: Short = ""
    time_label_te: Short = ""
    description: Long = ""
    description_te: Long = ""
    image_url: Medium = ""
    venue_id: int | None = None
    sort_order: int = 0

    @field_validator("image_url")
    @classmethod
    def _image(cls, v: str) -> str:
        return _url_ok(v) if v else v


class CategoryIn(BaseModel):
    name: Annotated[str, StringConstraints(min_length=1, max_length=120, strip_whitespace=True)]
    name_te: Annotated[str, StringConstraints(max_length=120, strip_whitespace=True)] = ""
    sort_order: int = 0


class ImagePatch(BaseModel):
    caption: Annotated[str, StringConstraints(max_length=500, strip_whitespace=True)] | None = None
    category_id: int | None = None
    sort_order: int | None = None


class ReorderIn(BaseModel):
    ids: list[int] = Field(max_length=2000)


class DeviceIn(BaseModel):
    device: Annotated[str, StringConstraints(min_length=8, max_length=100)]


class TokenIn(BaseModel):
    token: Annotated[str, StringConstraints(max_length=500)]


class MapLinkIn(BaseModel):
    url: Annotated[str, StringConstraints(max_length=2000, strip_whitespace=True)]


class VisitIn(BaseModel):
    path: Annotated[str, StringConstraints(max_length=300)] = "/"
    visitor_id: Annotated[str, StringConstraints(max_length=64)] = ""
