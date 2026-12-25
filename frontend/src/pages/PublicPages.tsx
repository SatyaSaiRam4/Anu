import CoupleSection from '../components/CoupleSection'
import EventsSection from '../components/EventsSection'
import GallerySection from '../components/GallerySection'
import Hero from '../components/Hero'
import InvitationSection, { InvitationFilm } from '../components/InvitationSection'
import VenueSection from '../components/VenueSection'
import WishesSection from '../components/WishesSection'
import { useSiteData } from '../lib/site'

export function HomePage() {
  const { sections } = useSiteData().settings
  return (
    <>
      <Hero />
      {sections.couple && <CoupleSection n={1} />}
      {sections.events && <EventsSection n={2} />}
      {sections.invitation && <InvitationFilm n={3} />}
      {sections.venue && <VenueSection n={4} />}
      {sections.wishes && <WishesSection n={5} />}
      {sections.gallery && <GallerySection n={6} />}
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
    <>
      <Spacer />
      <WishesSection full />
    </>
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
