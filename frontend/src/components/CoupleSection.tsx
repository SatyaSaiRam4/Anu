import { motion } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { cn } from '../lib/utils'
import { GlassCard, LuxHeading, Mandala } from './Lux'
import Reveal from './Reveal'

/** Artwork from the family's invitation video, shown until real photos are uploaded. */
// eslint-disable-next-line react-refresh/only-export-components
export const ART = {
  bride: '/media/art-bride.webp',
  groom: '/media/art-groom.webp',
  couple: '/media/art-couple.webp',
}

/** Arched gold frame holding either a real photo or the invitation artwork. */
export function Portrait({ photo, art, alt, className }: { photo?: string; art: string; alt: string; className?: string }) {
  return (
    <div className={cn('group relative', className)}>
      <div className="absolute -inset-3 rounded-t-full rounded-b-[2rem] border border-gold/35" />
      <div className="absolute -inset-1.5 rounded-t-full rounded-b-[1.7rem] border border-gold/70" />
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl bg-[radial-gradient(ellipse_at_50%_35%,#1b5f6b,#0a2127_60%,#051417)]">
        {photo ? (
          <img src={photo} alt={alt} className="size-full object-cover transition duration-[1.4s] group-hover:scale-105" loading="lazy" />
        ) : (
          <>
            <Mandala className="animate-spin-slower absolute top-[42%] left-1/2 size-[135%] -translate-x-1/2 -translate-y-1/2 text-gold/20" />
            <div className="absolute top-[42%] left-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/25 blur-3xl" />
            <img src={art} alt={alt} className="absolute inset-x-[7%] top-[14%] w-[86%] drop-shadow-[0_18px_30px_rgb(0_0_0/0.55)] transition duration-[1.4s] group-hover:scale-105" loading="lazy" />
          </>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-night/85 to-transparent" />
      </div>
    </div>
  )
}

function Person({ role, name, alt, parents, intro, photo, art, side }: { role: string; name: string; alt: string; parents: string; intro: string; photo: string; art: string; side: 'l' | 'r' }) {
  const { lang } = useLang()
  const { motion: on } = useSite()
  return (
    <motion.article
      initial={on ? { opacity: 0, x: side === 'l' ? -50 : 50 } : false}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center text-center"
    >
      <div className="relative">
        <Portrait photo={photo} art={art} alt={name} className="w-56 sm:w-64" />
        <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-gold/50 bg-night px-4 py-1.5 font-display text-[0.6rem] tracking-[0.35em] whitespace-nowrap text-gold-light uppercase">
          {role}
        </span>
      </div>
      <h3 className="display foil mt-9 text-[2.6rem] leading-tight sm:text-5xl">{name}</h3>
      {alt && <p className={lang === 'te' ? 'mt-1 font-display text-xs tracking-[0.3em] text-pearl/50 uppercase' : 'mt-1 font-telugu text-lg text-pearl/55'}>{alt}</p>}
      {parents && <p className={cn('mt-4 max-w-xs text-pearl/75', lang === 'te' && 'te')}>{parents}</p>}
      {intro && <p className={cn('mt-3 max-w-sm text-pearl/60 italic', lang === 'te' && 'te not-italic')}>{intro}</p>}
    </motion.article>
  )
}

export default function CoupleSection({ n }: { n?: number }) {
  const { t, pick, lang } = useLang()
  const { couple } = useSiteData()
  const story = pick(couple.couple_story, couple.couple_story_te)
  const gp = pick(couple.groom_parents, couple.groom_parents_te)
  const bp = pick(couple.bride_parents, couple.bride_parents_te)
  return (
    <section className="relative px-4 py-16 sm:py-24" id="couple">
      <LuxHeading n={n} title={lang === 'te' ? 'వధూవరులు' : 'The Bride & Groom'} te={lang === 'te' ? undefined : 'వధూవరులు'} />
      <div className="mx-auto grid max-w-5xl items-start gap-16 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Person
          side="l"
          role={t('groom')}
          name={pick(couple.groom_name, couple.groom_name_te) || t('groom')}
          alt={lang === 'te' ? couple.groom_name : couple.groom_name_te}
          parents={gp ? `${t('sonOf')} ${gp}` : ''}
          intro={pick(couple.groom_intro, couple.groom_intro_te)}
          photo={couple.groom_photo_url}
          art={ART.groom}
        />
        <div className="hidden h-full items-center md:flex">
          <span className="font-serif text-7xl font-light text-rose italic">&amp;</span>
        </div>
        <Person
          side="r"
          role={t('bride')}
          name={pick(couple.bride_name, couple.bride_name_te) || t('bride')}
          alt={lang === 'te' ? couple.bride_name : couple.bride_name_te}
          parents={bp ? `${t('daughterOf')} ${bp}` : ''}
          intro={pick(couple.bride_intro, couple.bride_intro_te)}
          photo={couple.bride_photo_url}
          art={ART.bride}
        />
      </div>
      {story && (
        <Reveal className="mx-auto mt-16 max-w-2xl">
          <GlassCard className="text-center">
            <p className="eyebrow mb-4">{t('ourStory')}</p>
            <p className={cn('text-lg leading-relaxed whitespace-pre-line text-pearl/80', lang === 'te' ? 'te' : 'italic')}>{story}</p>
          </GlassCard>
        </Reveal>
      )}
    </section>
  )
}
