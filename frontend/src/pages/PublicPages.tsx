import CoupleSection from '../components/CoupleSection'
import EventsSection from '../components/EventsSection'
import GallerySection from '../components/GallerySection'
import { AnimatePresence } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { WishesStage } from '../components/BlessingsCarousel'
import Book, { CardPage, Stage, useWide, type BookPageDef } from '../components/Book'
import Hero, { BackCover } from '../components/Hero'
import InvitationSection, { InvitationFilm } from '../components/InvitationSection'
import VenueSection from '../components/VenueSection'
import WishesSection from '../components/WishesSection'
import { useSiteData } from '../lib/site'

const VIEWS = { '#map': 'map', '#video': 'video', '#wishes': 'wishes', '#blessings': 'wishes' } as const

export function HomePage() {
  const { settings, events } = useSiteData()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const sec = settings.sections
  const view = VIEWS[hash as keyof typeof VIEWS]
  const wide = useWide()
  const pages: BookPageDef[] = [
    { id: 'home', node: <Hero />, cover: true },
    ...(sec.couple ? [{ id: 'couple', node: <CoupleSection /> }] : []),
    ...(sec.events && events.length ? [{ id: 'events', node: <EventsSection /> }] : []),
    { id: 'invited-by', node: <BackCover /> },
  ]
  return (
    <>
      <Book pages={pages} />
      <AnimatePresence>
        {view && (
          <Stage key={view} title={view} onBack={() => navigate('/')}>
            {view === 'map' ? <VenueSection /> : view === 'video' ? <InvitationFilm n={3} /> : <WishesStage cardWidth={wide ? 'min(70%, 52rem)' : '84%'} />}
          </Stage>
        )}
      </AnimatePresence>
    </>
  )
}

const Spacer = () => <div className="h-20" />

export function InvitationPage() {
  const { sections } = useSiteData().settings
  return (
    <>
      <Spacer />
      <InvitationSection full />
      {sections.events && <EventsSection />}
      {sections.venue && <VenueSection />}
    </>
  )
}

export function GalleryPage() {
  return (
    <>
      <Spacer />
      <GallerySection full />
    </>
  )
}

export function WishesPage() {
  return (
    <CardPage>
      <WishesSection full />
    </CardPage>
  )
}

export function LocationPage() {
  return (
    <>
      <Spacer />
      <VenueSection />
    </>
  )
}
