import { Flame, Flower2, Gem, Hand, Music, PartyPopper, Sparkles, Sun, UtensilsCrossed, type LucideIcon } from 'lucide-react'

export interface EventKind {
  id: string
  en: string
  te: string
  icon: LucideIcon
  /** accent colour used for the icon halo */
  color: string
}

export const EVENT_KINDS: EventKind[] = [
  { id: 'muhurtham', en: 'Muhurtham', te: 'ముహూర్తం', icon: Flame, color: '#d8b46a' },
  { id: 'haldi', en: 'Haldi', te: 'పసుపు', icon: Sun, color: '#f2c14e' },
  { id: 'mehendi', en: 'Mehendi', te: 'మెహందీ', icon: Hand, color: '#5fae6b' },
  { id: 'lunch', en: 'Feast', te: 'విందు', icon: UtensilsCrossed, color: '#e0457b' },
  { id: 'sangeet', en: 'Sangeet', te: 'సంగీత్', icon: Music, color: '#a78bfa' },
  { id: 'engagement', en: 'Engagement', te: 'నిశ్చితార్థం', icon: Gem, color: '#7dd3fc' },
  { id: 'pellikuthuru', en: 'Pellikuthuru', te: 'పెళ్లికూతురు', icon: Flower2, color: '#f472b6' },
  { id: 'pellikoduku', en: 'Pellikoduku', te: 'పెళ్లికొడుకు', icon: Flower2, color: '#60a5fa' },
  { id: 'reception', en: 'Reception', te: 'రిసెప్షన్', icon: PartyPopper, color: '#2a9aa8' },
  { id: 'other', en: 'Other', te: 'ఇతర', icon: Sparkles, color: '#d8b46a' },
]

export function eventKind(id: string): EventKind {
  return EVENT_KINDS.find((k) => k.id === id) ?? EVENT_KINDS[EVENT_KINDS.length - 1]
}
