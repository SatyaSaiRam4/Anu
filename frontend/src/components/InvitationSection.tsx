import { motion } from 'framer-motion'
import { Download, Film, Play, ScrollText, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { downloadNode, downloadUrl } from '../lib/download'
import { useLang } from '../lib/i18n'
import { useSite, useSiteData } from '../lib/site'
import { useToast } from '../lib/toast'
import { cn, formatDate, formatTime, nativeShare, siteUrl, sortVenues, venueAddress, whatsappShare } from '../lib/utils'
import { LuxDivider, LuxHeading, Mandala, Screen } from './Lux'
import Reveal from './Reveal'

/** The invitation card. Solid backgrounds (no blur) so it can be exported as an image. */
export function InvitationCard({ compact = false }: { compact?: boolean }) {
  const { t, pick, lang } = useLang()
  const { invitation, couple, settings, events, venues } = useSiteData()
  const groom = pick(couple.groom_name, couple.groom_name_te)
  const bride = pick(couple.bride_name, couple.bride_name_te)
  const groomParents = pick(couple.groom_parents, couple.groom_parents_te)
  const brideParents = pick(couple.bride_parents, couple.bride_parents_te)
  const message = pick(invitation.message, invitation.message_te)
  const hosts = pick(invitation.hosts, invitation.hosts_te)
  const vs = sortVenues(venues).filter((v) => v.name || v.address)
  const others = events.filter((e) => e.kind !== 'muhurtham')
  const te = lang === 'te' && 'te'

  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-gold/40 bg-[radial-gradient(ellipse_at_top,#fffaf0,#f8ecd6_55%,#f1dfbf)] p-2 text-center shadow-[0_40px_80px_-40px_rgb(90_50_10/0.45)]">
      <div className="relative overflow-hidden rounded-[1.6rem] border border-gold/25 px-6 py-12 sm:px-12 sm:py-14">
        <Mandala className="pointer-events-none absolute -top-40 left-1/2 size-[420px] -translate-x-1/2 text-gold/[0.08]" />

        <div className="relative">
          <p className="font-telugu text-[0.95rem] text-gold-light/90">{settings.blessing_line_te || t('invocation')}</p>
          <h3 className={cn('foil mt-4 leading-tight', lang === 'te' || !invitation.heading ? 'font-telugu-display text-4xl sm:text-5xl' : 'display text-4xl sm:text-5xl')}>
            {pick(invitation.heading, invitation.heading_te) || settings.site_tagline_te}
          </h3>
          <LuxDivider className="my-6" />
          {message && <p className={cn('mx-auto max-w-lg text-lg leading-relaxed text-pearl/80', te || 'italic')}>{message}</p>}

          <div className="mt-9 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
            <div>
              <p className="eyebrow mb-2 text-[0.58rem]">{t('groom')}</p>
              <p className="display foil text-4xl leading-tight sm:text-[2.6rem]">{groom}</p>
              {groomParents && <p className={cn('mt-2 text-sm text-pearl/65', te)}>{t('sonOf')} {groomParents}</p>}
            </div>
            <p className="font-serif italic font-light text-5xl text-rose">&amp;</p>
            <div>
              <p className="eyebrow mb-2 text-[0.58rem]">{t('bride')}</p>
              <p className="display foil text-4xl leading-tight sm:text-[2.6rem]">{bride}</p>
              {brideParents && <p className={cn('mt-2 text-sm text-pearl/65', te)}>{t('daughterOf')} {brideParents}</p>}
            </div>
          </div>

          <div className="mx-auto mt-10 grid max-w-md gap-3 text-left">
            {(settings.muhurtham_at || settings.muhurtham_label) && (
              <div className="rounded-2xl border border-gold/35 bg-gold/[0.06] px-5 py-4">
                <p className="eyebrow text-[0.58rem]">{t('muhurtham')}</p>
                <p className={cn('mt-1 text-pearl', te)}>{pick(settings.muhurtham_label, settings.muhurtham_label_te) || `${formatDate(settings.muhurtham_at, lang)} · ${formatTime(settings.muhurtham_at, lang)}`}</p>
              </div>
            )}
            {!compact &&
              others.map((e) => (
                <div key={e.id} className="rounded-2xl border border-gold/20 px-5 py-4">
                  <p className="eyebrow text-[0.58rem]">{pick(e.name, e.name_te)}</p>
                  <p className={cn('mt-1 text-pearl/90', te)}>{pick(e.time_label, e.time_label_te) || `${formatDate(e.starts_at, lang)} · ${formatTime(e.starts_at, lang)}`}</p>
                </div>
              ))}
            {vs.map((v) => (
              <div key={v.id} className="rounded-2xl border border-gold/20 px-5 py-4">
                <p className="eyebrow text-[0.58rem]">{pick(v.name, v.name_te)}</p>
                <p className={cn('mt-1 text-sm text-pearl/70', te)}>{venueAddress(v, lang)}</p>
              </div>
            ))}
          </div>

          {!compact && pick(invitation.family_message, invitation.family_message_te) && (
            <p className={cn('mx-auto mt-8 max-w-lg text-pearl/70', te || 'italic')}>{pick(invitation.family_message, invitation.family_message_te)}</p>
          )}
          {hosts && (
            <div className="mt-10">
              <p className="font-display text-[0.58rem] tracking-[0.35em] text-gold-light uppercase">{t('hostedBy')}</p>
              <p className={cn('mx-auto mt-2 max-w-md whitespace-pre-line text-pearl/85', te)}>{hosts.replace(/^(Invited by|ఆహ్వానించు వారు)\s*\n?/i, '')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function ShareButtons({ className = '' }: { className?: string }) {
  const { t } = useLang()
  const { settings } = useSiteData()
  const share = async () => {
    const url = siteUrl('/')
    const text = `${t('shareText')} ${url}`
    if (!(await nativeShare({ title: settings.share_title || settings.site_title, text, url }))) whatsappShare(text)
  }
  return (
    <button onClick={share} className={`btn-glass ${className}`}>
      <Share2 className="size-4" /> {t('shareInvite')}
    </button>
  )
}

export function InvitationFilm({ n }: { n?: number }) {
  const { t, lang } = useLang()
  const { invitation } = useSiteData()
  const { motion: on } = useSite()
  const [play, setPlay] = useState(false)
  if (!invitation.video_url) return null
  const body = (
    <Reveal className={cn('mx-auto w-full max-w-[min(56rem,100%,calc((100svh-23rem)*16/9))]', n === undefined && 'mt-24')}>
      <LuxHeading n={n} title={lang === 'te' ? 'ఆహ్వాన చిత్రం' : t('invitationFilm')} te={lang === 'te' ? undefined : 'ఆహ్వాన చిత్రం'} />
      <div className="relative">
        {/* ornate frame */}
        <div className="pointer-events-none absolute -inset-3 rounded-[2.2rem] border border-gold/25 sm:-inset-5" />
        <div className="pointer-events-none absolute -inset-1.5 rounded-[2rem] border border-gold/50 sm:-inset-2.5" />
        {(['-top-6 -left-6', '-top-6 -right-6', '-bottom-6 -left-6', '-right-6 -bottom-6'] as const).map((p) => (
          <Mandala key={p} className={cn('pointer-events-none absolute z-10 hidden size-12 text-gold sm:block', p)} />
        ))}
        <div className="relative aspect-video overflow-hidden rounded-[1.75rem] bg-black shadow-[0_30px_70px_-30px_rgb(90_50_10/0.5)]">
          {play ? (
            <video src={invitation.video_url} poster={invitation.video_poster_url || undefined} controls autoPlay playsInline className="size-full bg-black object-contain" />
          ) : (
            <button onClick={() => setPlay(true)} className="group absolute inset-0" aria-label={t('watchInvitation')}>
              {invitation.video_poster_url ? (
                <img src={invitation.video_poster_url} alt="" className="size-full object-cover transition duration-[1.6s] group-hover:scale-105" />
              ) : (
                <video src={`${invitation.video_url}#t=1`} preload="metadata" muted playsInline className="size-full object-cover" />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/20 to-night/30" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="relative flex size-24 items-center justify-center">
                  {on && <span className="absolute inset-0 animate-ping rounded-full border border-gold/60" />}
                  <Mandala className="animate-spin-slow absolute size-32 text-gold/60" />
                  <span className="foil-bg relative flex size-20 items-center justify-center rounded-full text-maroon-deep shadow-[0_0_60px_-5px_rgb(216_180_106/0.9)]">
                    <Play className="ml-1 size-8 fill-current" />
                  </span>
                </span>
              </span>
              <span className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2 font-display text-[0.62rem] tracking-[0.35em] text-gold-light uppercase">
                <Film className="size-4" /> {t('watchInvitation')}
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="mt-8 flex justify-center">
        <a href={invitation.video_url} download className="btn-glass">
          <Download className="size-4" /> {t('downloadVideo')}
        </a>
      </div>
    </Reveal>
  )
  if (n === undefined) return body
  return (
    <Screen id="film">{body}</Screen>
  )
}

export default function InvitationSection({ full = false }: { full?: boolean }) {
  const { t, lang } = useLang()
  const { invitation, couple } = useSiteData()
  const { motion: on } = useSite()
  const toast = useToast()
  const cardRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const fileBase = `wedding-invitation-${(couple.groom_name || 'groom').split(' ')[0]}-${(couple.bride_name || 'bride').split(' ')[0]}`.toLowerCase()

  const download = async () => {
    setBusy(true)
    try {
      if (invitation.image_url) await downloadUrl(invitation.image_url, `${fileBase}.webp`)
      else if (cardRef.current) await downloadNode(cardRef.current, `${fileBase}.png`, '#fbf5ea')
    } catch {
      toast('Download failed. Please try again.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="relative px-4 py-24 sm:py-32" id="invitation">
      <LuxHeading title={lang === 'te' ? 'శుభలేఖ' : 'The Invitation'} te={lang === 'te' ? undefined : 'శుభలేఖ'} />
      <motion.div
        initial={on ? { opacity: 0, rotateX: 18, y: 60 } : false}
        whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
      >
        <div ref={cardRef} className="mx-auto max-w-2xl">
          <InvitationCard compact={!full} />
        </div>
      </motion.div>

      <div className="mt-12 flex flex-wrap justify-center gap-3">
        {full ? (
          <button onClick={download} disabled={busy} className="btn-lux">
            <Download className="size-4" /> {t('downloadInvitation')}
          </button>
        ) : (
          <Link to="/invitation" className="btn-lux">
            <ScrollText className="size-4" /> {t('viewInvitation')}
          </Link>
        )}
        <ShareButtons />
      </div>

      <InvitationFilm />
      {full && invitation.image_url && (
        <Reveal className="mx-auto mt-20 max-w-lg">
          <img src={invitation.image_url} alt={t('invitation')} className="w-full rounded-[1.75rem] border border-gold/40" loading="lazy" />
        </Reveal>
      )}
    </section>
  )
}
