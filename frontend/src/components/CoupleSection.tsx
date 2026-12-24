import { motion } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { cn } from '../lib/utils'
import { GlassCard, LuxHeading, Mandala, PeacockFeather } from './Lux'
import Reveal from './Reveal'

function Person({ role, name, alt, parents, intro, photo, side }: { role: string; name: string; alt: string; parents: string; intro: string; photo: string; side: 'l' | 'r' }) {
  const { lang } = useLang()
  const { motion: on } = useSite()
  return (
    <motion.article
      initial={on ? { opacity: 0, x: side === 'l' ? -50 : 50 } : false}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col items-center text-center"
    >
      <div className="relative w-56 sm:w-64">
        {/* arched double gold frame */}
        <div className="absolute -inset-3 rounded-t-full rounded-b-[2rem] border border-gold/40" />
        <div className="absolute -inset-1.5 rounded-t-full rounded-b-[1.7rem] border border-gold/70" />
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl bg-gradient-to-b from-peacock/60 via-night-3 to-night-2">
          {photo ? (
            <img src={photo} alt={name} className="size-full object-cover transition duration-[1.4s] group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center">
              <Mandala className="animate-spin-slow absolute size-[130%] text-gold/15" />
              <span className="foil relative font-script text-[7rem] leading-none">{name.trim().charAt(0)}</span>
              <PeacockFeather className={cn('absolute -bottom-6 h-44 opacity-50', side === 'l' ? '-left-4 rotate-12' : '-right-4 -rotate-12')} />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night/80 to-transparent" />
        </div>
        <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-gold/50 bg-night px-4 py-1.5 font-display text-[0.6rem] tracking-[0.35em] text-gold-light uppercase">
          {role}
        </span>
      </div>
      <h3 className="display foil mt-9 text-5xl">{name}</h3>
      {alt && <p className={lang === 'te' ? 'mt-1 font-display text-xs tracking-[0.3em] text-pearl/50 uppercase' : 'mt-1 font-telugu text-lg text-pearl/55'}>{alt}</p>}
      {parents && <p className={cn('mt-4 max-w-xs text-pearl/75', lang === 'te' && 'te')}>{parents}</p>}
      {intro && <p className={cn('mt-3 max-w-sm text-pearl/60 italic', lang === 'te' && 'te not-italic')}>{intro}</p>}
    </motion.article>
  )
}

export default function CoupleSection() {
  const { t, pick, lang } = useLang()
  const { couple } = useSiteData()
  const story = pick(couple.couple_story, couple.couple_story_te)
  return (
    <section className="relative px-4 py-24 sm:py-32" id="couple">
      <LuxHeading eyebrow={t('couple')} title={lang === 'te' ? 'వధూవరులు' : 'The Bride & Groom'} te={lang === 'te' ? undefined : 'వధూవరులు'} />
      <div className="mx-auto grid max-w-5xl items-start gap-20 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Person
          side="l"
          role={t('groom')}
          name={pick(couple.groom_name, couple.groom_name_te) || t('groom')}
          alt={lang === 'te' ? couple.groom_name : couple.groom_name_te}
          parents={pick(couple.groom_parents, couple.groom_parents_te) ? `${t('sonOf')} ${pick(couple.groom_parents, couple.groom_parents_te)}` : ''}
          intro={pick(couple.groom_intro, couple.groom_intro_te)}
          photo={couple.groom_photo_url}
        />
        <div className="hidden h-full items-center md:flex">
          <span className="font-serif italic font-light text-7xl text-rose">&amp;</span>
        </div>
        <Person
          side="r"
          role={t('bride')}
          name={pick(couple.bride_name, couple.bride_name_te) || t('bride')}
          alt={lang === 'te' ? couple.bride_name : couple.bride_name_te}
          parents={pick(couple.bride_parents, couple.bride_parents_te) ? `${t('daughterOf')} ${pick(couple.bride_parents, couple.bride_parents_te)}` : ''}
          intro={pick(couple.bride_intro, couple.bride_intro_te)}
          photo={couple.bride_photo_url}
        />
      </div>
      {story && (
        <Reveal className="mx-auto mt-20 max-w-2xl">
          <GlassCard className="text-center">
            <p className="eyebrow mb-4">{t('ourStory')}</p>
            <p className={cn('text-lg leading-relaxed whitespace-pre-line text-pearl/80', lang === 'te' ? 'te' : 'italic')}>{story}</p>
          </GlassCard>
        </Reveal>
      )}
    </section>
  )
}
