import CoupleSection from '../components/CoupleSection'
import EventsSection from '../components/EventsSection'
import GallerySection from '../components/GallerySection'
import Hero, { Marquee } from '../components/Hero'
import InvitationSection from '../components/InvitationSection'
import VenueSection from '../components/VenueSection'
import WishesSection from '../components/WishesSection'
import { useSiteData } from '../lib/site'

export function HomePage() {
  const { sections } = useSiteData().settings
  return (
    <>
      <Hero />
      {sections.invitation && <InvitationSection />}
      {sections.couple && <CoupleSection />}
      {sections.events && <EventsSection />}
      {sections.venue && <VenueSection />}
      {sections.gallery && <GallerySection />}
      <Marquee />
      {sections.wishes && <WishesSection />}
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
