import { motion } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { cn } from '../lib/utils'
import { GlassCard, LuxHeading, Mandala, Screen } from './Lux'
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
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl bg-[radial-gradient(ellipse_at_50%_35%,#fffaf0,#f7e6c8_60%,#eed3a6)]">
        {photo ? (
          <img src={photo} alt={alt} className="size-full object-cover transition duration-[1.4s] group-hover:scale-105" loading="lazy" />
        ) : (
          <>
            <Mandala className="animate-spin-slower absolute top-[42%] left-1/2 size-[135%] -translate-x-1/2 -translate-y-1/2 text-gold/20" />
            <div className="absolute top-[42%] left-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(212_166_74/0.3),transparent)]" />
            <img src={art} alt={alt} className="absolute inset-x-[7%] top-[14%] w-[86%] drop-shadow-[0_14px_22px_rgb(90_50_10/0.3)] transition duration-[1.4s] group-hover:scale-105" loading="lazy" />
          </>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-night/85 to-transparent" />
      </div>
    </div>
  )
}

function Person({ role, name, alt, parents, intro, photo, art, side }: { role: string; name: string; alt: string; parents: string; intro: string; photo: string; art: string; side: 'l' | 'r' }) {
  // a long word ("Subrahmanyam") gets a smaller size so it never breaks mid-word
  const longName = Math.max(...name.split(/\s+/).map((w) => w.length)) > 9
  const { lang } = useLang()
  const { motion: on } = useSite()
  return (
    <motion.article
      initial={on ? { opacity: 0, x: side === 'l' ? -40 : 40 } : false}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-w-0 flex-col items-center text-center"
    >
      <div className="relative">
        <Portrait photo={photo} art={art} alt={name} className="w-[min(36vw,22svh,15rem)]" />
        <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-gold/50 bg-night px-3 py-1 font-display text-[0.55rem] tracking-[0.3em] whitespace-nowrap text-gold-light uppercase">
          {role}
        </span>
      </div>
      <h3 className={cn('display foil mt-6 max-w-full leading-tight break-words', longName ? 'text-[clamp(1.05rem,min(4.6vw,2.9svh),1.85rem)]' : 'text-[clamp(1.2rem,min(5.4vw,3.4svh),2.2rem)]')}>{name}</h3>
      {alt && <p className={lang === 'te' ? 'font-display text-[0.55rem] tracking-[0.25em] text-pearl/50 uppercase' : 'font-telugu text-sm text-pearl/55'}>{alt}</p>}
      {parents && <p className={cn('mt-2 max-w-[16rem] text-[0.82rem] leading-snug text-pearl/75 sm:text-base', lang === 'te' && 'te')}>{parents}</p>}
      {intro && <p className={cn('mt-1.5 line-clamp-3 max-w-xs text-sm text-pearl/60 italic', lang === 'te' && 'te not-italic')}>{intro}</p>}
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
    <Screen id="couple">
      <LuxHeading n={n} title={lang === 'te' ? 'వధూవరులు' : 'The Bride & Groom'} te={lang === 'te' ? undefined : 'వధూవరులు'} />
      <div className="mx-auto grid w-full max-w-4xl grid-cols-[1fr_auto_1fr] items-start gap-2 sm:gap-8">
        <Person
          side="l"
          role={t('bride')}
          name={pick(couple.bride_name, couple.bride_name_te) || t('bride')}
          alt={lang === 'te' ? couple.bride_name : couple.bride_name_te}
          parents={bp ? `${t('daughterOf')} ${bp}` : ''}
          intro={pick(couple.bride_intro, couple.bride_intro_te)}
          photo={couple.bride_photo_url}
          art={ART.bride}
        />
        <span className="self-center pb-16 font-serif text-4xl font-light text-rose italic sm:text-6xl">&amp;</span>
        <Person
          side="r"
          role={t('groom')}
          name={pick(couple.groom_name, couple.groom_name_te) || t('groom')}
          alt={lang === 'te' ? couple.groom_name : couple.groom_name_te}
          parents={gp ? `${t('sonOf')} ${gp}` : ''}
          intro={pick(couple.groom_intro, couple.groom_intro_te)}
          photo={couple.groom_photo_url}
          art={ART.groom}
        />
      </div>
      {story && (
        <Reveal className="mx-auto mt-6 w-full max-w-2xl">
          <GlassCard className="p-4 text-center sm:p-6">
            <p className="eyebrow mb-2">{t('ourStory')}</p>
            <p className={cn('line-clamp-4 leading-relaxed whitespace-pre-line text-pearl/80', lang === 'te' ? 'te' : 'italic')}>{story}</p>
          </GlassCard>
        </Reveal>
      )}
    </Screen>
  )
}
