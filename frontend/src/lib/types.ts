export type Sections = {
  countdown: boolean
  invitation: boolean
  couple: boolean
  events: boolean
  venue: boolean
  gallery: boolean
  wishes: boolean
  music: boolean
  guest_uploads: boolean
}

export interface DeityPair {
  he_url: string
  he_te: string
  she_url: string
  she_te: string
}

export interface Settings {
  site_title: string
  site_tagline: string
  site_tagline_te: string
  blessing_line_te: string
  wedding_date: string | null
  muhurtham_at: string | null
  muhurtham_label: string
  muhurtham_label_te: string
  hero_image_url: string
  music_url: string
  theme_primary: string
  theme_accent: string
  animations_enabled: boolean
  deity_pairs?: DeityPair[]
  sections: Sections
  allow_downloads: boolean
  auto_approve_wishes: boolean
  guest_uploads_enabled: boolean
  developer_name: string
  developer_title: string
  developer_link: string
  share_title: string
  share_description: string
  share_image_url: string
  published: boolean
  updated_at: string
}

export interface Invitation {
  heading: string
  heading_te: string
  message: string
  message_te: string
  family_message: string
  family_message_te: string
  hosts: string
  hosts_te: string
  image_url: string
  video_url: string
  video_poster_url: string
}

export interface Couple {
  bride_name: string
  bride_name_te: string
  groom_name: string
  groom_name_te: string
  bride_photo_url: string
  groom_photo_url: string
  couple_photo_url: string
  bride_childhood_url: string
  groom_childhood_url: string
  bride_intro: string
  bride_intro_te: string
  groom_intro: string
  groom_intro_te: string
  bride_parents: string
  bride_parents_te: string
  groom_parents: string
  groom_parents_te: string
  couple_story: string
  couple_story_te: string
  family_info: string
  family_info_te: string
  engagement_photos: string[]
}

export interface Contact {
  name: string
  phone: string
}

export interface Venue {
  id: number
  name: string
  name_te: string
  address: string
  address_te: string
  village: string
  city: string
  district: string
  state: string
  pincode: string
  latitude: number | null
  longitude: number | null
  maps_url: string
  photo_url: string
  contacts: Contact[]
  parking_info: string
  parking_info_te: string
  is_primary: boolean
}

export interface WeddingEvent {
  id: number
  kind: string
  name: string
  name_te: string
  starts_at: string | null
  ends_at: string | null
  time_label: string
  time_label_te: string
  description: string
  description_te: string
  image_url: string
  venue_id: number | null
  sort_order: number
}

export interface Site {
  settings: Settings
  invitation: Invitation
  couple: Couple
  venue: Venue | null
  venues: Venue[]
  events: WeddingEvent[]
}

export interface Category {
  id: number
  slug: string
  name: string
  name_te: string
  sort_order: number
}

export interface GalleryImage {
  id: number
  category_id: number | null
  url: string
  thumb_url: string
  width: number | null
  height: number | null
  caption: string
  sort_order: number
  source: string
  contributor: string
  created_at: string
}

export interface Wish {
  id: number
  guest_name: string
  relationship: string
  message: string
  photo_url: string
  photo_thumb_url: string
  language: string
  is_featured: boolean
  likes: number
  created_at: string
}

export interface WishAdmin extends Wish {
  status: 'pending' | 'approved' | 'rejected'
  approved_at: string | null
}

export interface GuestUploadAdmin {
  id: number
  guest_name: string
  caption: string
  category_id: number | null
  url: string
  thumb_url: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export interface Dashboard {
  visits: number
  unique_visitors: number
  wishes_total: number
  wishes_approved: number
  wishes_pending: number
  photos_total: number
  guest_uploads_pending: number
  muhurtham_at: string | null
  wedding_date: string | null
  published: boolean
  recent: { type: string; detail: string; at: string }[]
}
