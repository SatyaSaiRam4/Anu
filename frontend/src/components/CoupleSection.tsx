import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { BrideIllustration, GroomIllustration } from './Illustrations'
import { ArchFrame, Lotus, OrnateCard, SectionHeading } from './Ornaments'
import Reveal from './Reveal'

function Person({ role }: { role: 'groom' | 'bride' }) {
  const { t, pick, lang } = useLang()
  const { couple } = useSiteData()
  const name = pick(couple[`${role}_name` as const], couple[`${role}_name_te` as const]) || t(role)
  const intro = pick(couple[`${role}_intro` as const], couple[`${role}_intro_te` as const])
  const parents = pick(couple[`${role}_parents` as const], couple[`${role}_parents_te` as const])
  const photo = couple[`${role}_photo_url` as const]
  const childhood = couple[`${role}_childhood_url` as const]
  const Illus = role === 'bride' ? BrideIllustration : GroomIllustration

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative">
        <ArchFrame src={photo} alt={name} className="w-[min(70vw,280px)]">
          <Illus className="size-full" />
        </ArchFrame>
        {childhood && (
          <div className="absolute -right-6 -bottom-6 size-24 overflow-hidden rounded-full border-4 border-ivory shadow-xl ring-1 ring-gold/60 sm:size-28">
            <img src={childhood} alt={`${name} as a child`} className="size-full object-cover" loading="lazy" />
          </div>
        )}
      </div>
      <p className="eyebrow mt-10">{t(role)}</p>
      <h3 className="mt-1 font-script text-5xl text-maroon">{name}</h3>
      {parents && (
        <p className="mt-2 text-ink/75">
          {role === 'bride' ? t('daughterOf') : t('sonOf')} <span className="text-ink">{parents}</span>
        </p>
      )}
      {intro && <p className={`mt-4 max-w-sm leading-relaxed text-ink/80 ${lang === 'te' ? 'te' : ''}`}>{intro}</p>}
    </div>
  )
}

export default function CoupleSection() {
  const { t, pick } = useLang()
  const { couple } = useSiteData()
  const story = pick(couple.couple_story, couple.couple_story_te)
  const family = pick(couple.family_info, couple.family_info_te)

  return (
    <section className="relative overflow-hidden bg-cream/60 px-4 py-16 sm:py-24" id="couple">
      <SectionHeading eyebrow={t('couple')} title={t('couple')} subtitle="వధూవరులు" />
      <div className="mx-auto grid max-w-5xl items-start gap-16 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Reveal>
          <Person role="groom" />
        </Reveal>
        <div className="hidden h-full items-center md:flex">
          <Lotus className="w-24 opacity-80" />
        </div>
        <Reveal delay={0.15}>
          <Person role="bride" />
        </Reveal>
      </div>

      {(story || family) && (
        <Reveal className="mx-auto mt-16 max-w-2xl">
          <OrnateCard className="text-center">
            <p className="eyebrow">{t('ourStory')}</p>
            {story && <p className="mt-4 text-[1.1rem] leading-relaxed whitespace-pre-line text-ink/85">{story}</p>}
            {family && <p className="mt-4 leading-relaxed whitespace-pre-line text-ink/75 italic">{family}</p>}
          </OrnateCard>
        </Reveal>
      )}

      {couple.engagement_photos.length > 0 && (
        <Reveal className="mx-auto mt-16 max-w-5xl">
          <p className="eyebrow mb-5 text-center">{t('engagement')}</p>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:justify-center">
            {couple.engagement_photos.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`${t('engagement')} ${i + 1}`}
                loading="lazy"
                className="temple-frame h-72 w-auto shrink-0 snap-center rounded-2xl object-cover sm:h-80"
                style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }}
              />
            ))}
          </div>
        </Reveal>
      )}
    </section>
  )
}
