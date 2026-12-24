import { Download, Play, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { downloadNode, downloadUrl } from '../lib/download'
import { useLang } from '../lib/i18n'
import { useSiteData } from '../lib/site'
import { useToast } from '../lib/toast'
import { formatDate, formatTime, nativeShare, siteUrl, venueAddress, whatsappShare } from '../lib/utils'
import { Divider, Kalasham, OrnateCard, SectionHeading, TempleBorder } from './Ornaments'
import Reveal from './Reveal'

export function InvitationCard({ compact = false }: { compact?: boolean }) {
  const { t, pick, lang } = useLang()
  const { invitation, couple, settings, events, venue } = useSiteData()
  const groom = pick(couple.groom_name, couple.groom_name_te)
  const bride = pick(couple.bride_name, couple.bride_name_te)
  const groomParents = pick(couple.groom_parents, couple.groom_parents_te)
  const brideParents = pick(couple.bride_parents, couple.bride_parents_te)
  const otherEvents = events.filter((e) => e.kind !== 'muhurtham')
  const venueName = venue ? pick(venue.name, venue.name_te) : ''

  return (
    <OrnateCard className="mx-auto max-w-2xl text-center">
      <Kalasham className="mx-auto h-16 sm:h-20" />
      <p className="mt-3 font-telugu-display text-xl text-gold-dark sm:text-2xl">{settings.blessing_line_te}</p>
      <h3 className="mt-3 font-display text-lg tracking-[0.2em] text-maroon uppercase">
        {pick(invitation.heading, invitation.heading_te)}
      </h3>
      <TempleBorder className="mx-auto my-4 max-w-52 text-gold/60" />

      {pick(invitation.message, invitation.message_te) && (
        <p className={`mx-auto max-w-lg text-[1.05rem] leading-relaxed text-ink/85 ${lang === 'te' ? 'te' : 'italic'}`}>
          {pick(invitation.message, invitation.message_te)}
        </p>
      )}

      <div className="mt-6 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
        <div>
          <p className="font-script text-[2.6rem] leading-tight text-maroon">{groom || t('groom')}</p>
          {groomParents && (
            <p className="text-sm text-ink/70">
              {t('sonOf')} {groomParents}
            </p>
          )}
        </div>
        <p className="font-display text-2xl text-gold">&amp;</p>
        <div>
          <p className="font-script text-[2.6rem] leading-tight text-maroon">{bride || t('bride')}</p>
          {brideParents && (
            <p className="text-sm text-ink/70">
              {t('daughterOf')} {brideParents}
            </p>
          )}
        </div>
      </div>

      <Divider className="my-6" />

      <dl className="mx-auto grid max-w-md gap-4 text-[1.02rem]">
        <div>
          <dt className="eyebrow">{t('weddingDate')}</dt>
          <dd className="mt-1 font-display tracking-wide text-ink">{formatDate(settings.wedding_date, lang)}</dd>
        </div>
        {(settings.muhurtham_at || settings.muhurtham_label) && (
          <div>
            <dt className="eyebrow">{t('muhurtham')}</dt>
            <dd className="mt-1 text-ink">
              {pick(settings.muhurtham_label, settings.muhurtham_label_te) || formatTime(settings.muhurtham_at, lang)}
            </dd>
          </div>
        )}
        {!compact &&
          otherEvents.map((e) => (
            <div key={e.id}>
              <dt className="eyebrow">{pick(e.name, e.name_te)}</dt>
              <dd className="mt-1 text-ink">
                {e.time_label || [formatDate(e.starts_at, lang), formatTime(e.starts_at, lang)].filter(Boolean).join(' · ')}
                {pick(e.description, e.description_te) && <span className="block text-sm text-ink/65">{pick(e.description, e.description_te)}</span>}
              </dd>
            </div>
          ))}
        {venueName && (
          <div>
            <dt className="eyebrow">{t('venue')}</dt>
            <dd className="mt-1 text-ink">
              <span className="font-semibold">{venueName}</span>
              <span className="block text-sm text-ink/70">{venueAddress(venue, lang)}</span>
            </dd>
          </div>
        )}
      </dl>

      {!compact && pick(invitation.family_message, invitation.family_message_te) && (
        <p className="mx-auto mt-6 max-w-lg text-ink/80 italic">{pick(invitation.family_message, invitation.family_message_te)}</p>
      )}
      {!compact && pick(invitation.hosts, invitation.hosts_te) && (
        <p className="mx-auto mt-4 max-w-lg text-sm whitespace-pre-line text-maroon/90">{pick(invitation.hosts, invitation.hosts_te)}</p>
      )}
    </OrnateCard>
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
    <button onClick={share} className={`btn-gold ${className}`}>
      <Share2 className="size-4" /> {t('shareWhatsApp')}
    </button>
  )
}

export default function InvitationSection({ full = false }: { full?: boolean }) {
  const { t, pick } = useLang()
  const { invitation, couple } = useSiteData()
  const toast = useToast()
  const cardRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [playVideo, setPlayVideo] = useState(false)

  const fileBase = `wedding-invitation-${(couple.groom_name || 'groom').split(' ')[0]}-${(couple.bride_name || 'bride').split(' ')[0]}`.toLowerCase()

  const download = async () => {
    setBusy(true)
    try {
      if (invitation.image_url) await downloadUrl(invitation.image_url, `${fileBase}.webp`)
      else if (cardRef.current) await downloadNode(cardRef.current, `${fileBase}.png`)
    } catch {
      toast('Download failed. Please try again.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="relative px-4 py-16 sm:py-24" id="invitation">
      <SectionHeading eyebrow={t('invitation')} title={pick(invitation.heading, invitation.heading_te) || t('invitation')} subtitle="శుభ ముహూర్త పత్రిక" />

      <Reveal>
        <div ref={cardRef} className="mx-auto max-w-2xl bg-ivory p-1">
          <InvitationCard compact={!full} />
        </div>
      </Reveal>

      {full && (invitation.video_url || invitation.image_url) && (
        <Reveal className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-2">
          {invitation.video_url && (
            <div className={invitation.image_url ? '' : 'md:col-span-2 md:mx-auto md:w-full md:max-w-md'}>
              <p className="eyebrow mb-3 text-center">{t('watchInvitation')}</p>
              <div className="temple-frame overflow-hidden rounded-2xl bg-maroon-deep">
                {playVideo ? (
                  <video src={invitation.video_url} poster={invitation.video_poster_url || undefined} controls autoPlay playsInline className="aspect-[9/16] max-h-[80vh] w-full bg-black object-contain" />
                ) : (
                  <button onClick={() => setPlayVideo(true)} className="group relative block aspect-[9/16] max-h-[80vh] w-full" aria-label={t('watchInvitation')}>
                    {invitation.video_poster_url ? (
                      <img src={invitation.video_poster_url} alt="" className="size-full object-cover" />
                    ) : (
                      <video src={`${invitation.video_url}#t=0.5`} preload="metadata" muted playsInline className="size-full object-cover" />
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-maroon-deep/30 transition group-hover:bg-maroon-deep/20">
                      <span className="flex size-20 items-center justify-center rounded-full border-2 border-gold-light bg-maroon/80 text-gold-light shadow-2xl">
                        <Play className="ml-1 size-8 fill-current" />
                      </span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
          {invitation.image_url && (
            <div className={invitation.video_url ? '' : 'md:col-span-2 md:mx-auto md:max-w-lg'}>
              <p className="eyebrow mb-3 text-center">{t('invitation')}</p>
              <img src={invitation.image_url} alt={t('invitation')} className="temple-frame w-full rounded-2xl" loading="lazy" />
            </div>
          )}
        </Reveal>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {full ? (
          <button onClick={download} disabled={busy} className="btn-primary">
            <Download className="size-4" /> {t('downloadInvitation')}
          </button>
        ) : (
          <Link to="/invitation" className="btn-primary">
            {t('viewInvitation')}
          </Link>
        )}
        <ShareButtons />
      </div>
    </section>
  )
}
