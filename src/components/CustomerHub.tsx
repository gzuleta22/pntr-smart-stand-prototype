import { useEffect, useRef, useState, type ReactNode } from 'react'
import logo from '../assets/pntrLogo'
import { Star, CalendarCheck, Check, ChevronRight, CreditCard, Lock, MapPin, MessageSquare, Moon, Scissors, Send, ShieldCheck, Sun, Sunset, UserPlus, Wifi, X } from 'lucide-react'
import { useStore, type ButtonId, type Tod } from '../state'
import { T } from '../i18n'
import { BIZ, downloadVcard } from '../data'
import { CopyButton, InstagramIcon, QR, Stars, cn, useToast } from '../ui'

const ICONS: Record<ButtonId, (p: { className?: string }) => ReactNode> = {
  review: (p) => <GoogleG {...p} />,
  pay: (p) => <CreditCard {...p} />,
  wifi: (p) => <Wifi {...p} />,
  book: (p) => <CalendarCheck {...p} />,
  instagram: (p) => <InstagramIcon {...p} />,
  contact: (p) => <UserPlus {...p} />,
}
export const ButtonIcon = ({ id, className, mono = false }: { id: ButtonId; className?: string; mono?: boolean }) => <>{mono && id === 'review' ? <Star className={className} /> : ICONS[id]({ className })}</>

const TOD_ICON: Record<Tod, (p: { className?: string }) => ReactNode> = {
  morning: (p) => <Sun {...p} />,
  afternoon: (p) => <Sunset {...p} />,
  evening: (p) => <Moon {...p} />,
}

function GoogleG({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
    </svg>
  )
}

type ModalId = null | 'review' | 'pay' | 'wifi' | 'feedback'

export function CustomerHub({ preview = false }: { preview?: boolean }) {
  const { state, dispatch } = useStore()
  const pushGlobal = useToast()
  const { config, sim } = state
  const lang = sim.lang
  const t = T[lang]
  const [modal, setModal] = useState<ModalId>(null)
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null)
  const [reviewOpened, setReviewOpened] = useState(false)
  const [fb, setFb] = useState({ name: '', msg: '', sent: false })
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const stand = state.stands.find((s) => s.id === sim.stand) ?? state.stands[0]
  const spotlight = config.routing[sim.tod]
  const visible = config.order.filter((id) => config.buttons[id].enabled)
  const hasSpot = visible.includes(spotlight)
  const ordered = hasSpot ? [spotlight, ...visible.filter((i) => i !== spotlight)] : visible

  const flash = (msg: string) => {
    setToast({ id: Date.now(), msg })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2600)
  }

  const press = (id: ButtonId) => {
    if (!preview) {
      dispatch({ type: 'log', button: id })
      pushGlobal('+1 tap logged for ' + stand.name.en + ' · ' + (sim.method === 'nfc' ? 'NFC' : 'QR') + ' · ' + config.buttons[id].label.en, 'log')
    }
    switch (id) {
      case 'review':
        setReviewOpened(false)
        setModal('review')
        break
      case 'pay':
      case 'wifi':
        setModal(id)
        break
      case 'book':
        flash(t.openingBook.replace('{url}', config.buttons.book.url.replace(/^https?:\/\//, '') || 'miamifadeco.com/book'))
        break
      case 'instagram':
        flash(t.openingIg)
        break
      case 'contact':
        downloadVcard()
        flash(t.contactSaved)
        break
    }
  }

  const close = () => setModal(null)
  const label = (id: ButtonId) => config.buttons[id].label[lang] || config.buttons[id].label.en

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink text-fg" style={{ ['--accent' as string]: config.accent }} data-testid={preview ? 'hub-preview' : 'hub'}>
      <div className="no-scrollbar h-full overflow-y-auto pb-6">
        <div className="relative overflow-hidden px-5 pb-5 pt-4">
          <div className="hero-pattern absolute inset-0" />
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-line bg-white/[0.03] px-2.5 py-1 text-[11px] text-mute">
              <MapPin className="h-3 w-3 shrink-0" style={{ color: config.accent }} />
              <span className="truncate">
                {t.youTapped} <span className="text-fg">{stand.name[lang]}</span>
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {config.autoDetect && <span className="rounded-md border border-line px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-mute">{t.auto}</span>}
              <div className="flex rounded-full border border-line bg-ink/80 p-0.5 text-[11px] font-semibold" role="group" aria-label="Language">
                {(['en', 'es'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={lang === l}
                    onClick={() => dispatch({ type: 'sim', patch: { lang: l } })}
                    className={cn('rounded-full px-2.5 py-0.5 transition-colors', lang === l ? 'text-ink' : 'text-mute hover:text-fg')}
                    style={lang === l ? { background: config.accent } : undefined}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative mt-5 flex flex-col items-center text-center">
            <div className="relative grid h-[68px] w-[68px] place-items-center rounded-full border bg-ink" style={{ borderColor: config.accent }}>
              <div className="absolute inset-[4px] rounded-full border border-white/10" />
              <span className="text-[19px] font-light tracking-[0.18em]">MF</span>
              <Scissors className="absolute -bottom-2 h-4 w-4 rounded-full bg-ink p-0.5" style={{ color: config.accent }} />
            </div>
            <h1 className="mt-4 text-[23px] font-semibold tracking-[0.16em]">MIAMI FADE CO.</h1>
            <p className="mt-1 text-[12.5px] text-mute">{t.tagline}</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[12px]">
              <Stars color={config.accent} className="h-3.5 w-3.5" />
              <span className="font-semibold">4.9</span>
              <span className="text-mute">· {t.reviewsCount}</span>
            </div>
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t.openNow}
            </div>
          </div>
        </div>

        {hasSpot && (
          <div
            className="mx-4 mb-3 flex items-start gap-3 rounded-2xl border p-3"
            style={{ borderColor: 'color-mix(in srgb, ' + config.accent + ' 40%, transparent)', background: 'color-mix(in srgb, ' + config.accent + ' 9%, transparent)' }}
            data-testid="spotlight-banner"
          >
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: 'color-mix(in srgb, ' + config.accent + ' 18%, transparent)', color: config.accent }}>
              {TOD_ICON[sim.tod]({ className: 'h-4 w-4' })}
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold">{t.greeting[sim.tod]}</div>
              <div className="text-[12px] leading-snug text-mute">{t.spot[spotlight]}</div>
            </div>
          </div>
        )}

        <div className="space-y-2.5 px-4">
          {ordered.map((id) => {
            const isSpot = hasSpot && id === spotlight
            if (id === 'review') {
              return (
                <button
                  key={id}
                  type="button"
                  data-btn={id}
                  onClick={() => press(id)}
                  className={cn('relative w-full rounded-2xl px-4 py-3.5 text-left text-ink transition-transform active:scale-[.985]', isSpot && 'spot-glow')}
                  style={{ background: config.accent }}
                >
                  {isSpot && <SpotBadge text={t.spotlight} dark />}
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white">
                      <GoogleG className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-semibold leading-tight">{label(id)}</div>
                      <div className="mt-1 flex items-center gap-1.5 text-[11.5px] font-medium opacity-75">
                        <Stars color="#0B0B0D" className="h-3 w-3" />
                        {t.sub.review}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 opacity-70" />
                  </div>
                </button>
              )
            }
            return (
              <button
                key={id}
                type="button"
                data-btn={id}
                onClick={() => press(id)}
                className={cn('relative w-full rounded-2xl border bg-card px-4 py-3 text-left transition-all hover:bg-card2 active:scale-[.985]', isSpot ? 'spot-glow border-transparent' : 'border-line')}
              >
                {isSpot && <SpotBadge text={t.spotlight} />}
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-ink" style={{ color: config.accent }}>
                    {ICONS[id]({ className: 'h-[18px] w-[18px]' })}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-semibold leading-tight">{label(id)}</div>
                    <div className="mt-0.5 truncate text-[11.5px] text-mute">{t.sub[id]}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-mute" />
                </div>
              </button>
            )
          })}
        </div>

        <div className="mt-4 px-4 text-center">
          <button type="button" data-btn="feedback" onClick={() => { setFb({ name: '', msg: '', sent: false }); setModal('feedback') }} className="inline-flex items-center gap-1.5 text-[12px] text-mute underline decoration-line underline-offset-4 hover:text-fg">
            <MessageSquare className="h-3.5 w-3.5" />
            {t.feedbackLink}
          </button>
        </div>

        <footer className="mt-6 px-4 text-center">
          <div className="mx-auto mb-3 h-px w-24 gold-hairline" />
          <div className="text-[10.5px] text-mute/80">{t.hours}</div>
          <div className="mt-1.5 text-[10.5px] tracking-wide text-mute">
            <span className="align-middle">{t.powered}</span>
            <img src={logo} alt="PNTR Studio" className="ml-0.5 inline-block h-[24px] w-auto align-middle" draggable={false} />
          </div>
        </footer>
      </div>

      {toast && (
        <div key={toast.id} className="animate-toast absolute inset-x-3 top-3 z-50 flex items-center gap-2 rounded-2xl border border-line bg-[#1b1b21]/95 px-3.5 py-2.5 text-[12.5px] shadow-2xl backdrop-blur" role="status" data-testid="phone-toast">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: config.accent }}>
            <Check className="h-3 w-3 text-ink" strokeWidth={3} />
          </span>
          <span className="min-w-0 truncate">{toast.msg}</span>
        </div>
      )}

      {modal === 'review' && (
        <Sheet title={t.reviewTitle} onClose={close} closeLabel={t.close}>
          <div className="flex flex-col items-center text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white">
              <GoogleG className="h-7 w-7" />
            </div>
            <div className="mt-3">
              <Stars color={config.accent} className="h-7 w-7" />
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-mute">{t.reviewBody}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] text-fg/90">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              {t.reviewBadge}
            </span>
            <button type="button" onClick={() => { setReviewOpened(true); flash(t.reviewDone) }} className="mt-4 w-full rounded-xl py-3 text-[14px] font-semibold text-ink hover:brightness-110" style={{ background: config.accent }}>
              {reviewOpened ? t.reviewDone : t.reviewCta}
            </button>
            <div className="mt-2 truncate text-[10.5px] text-mute/70">
              {t.demoNote} {config.buttons.review.url}
            </div>
          </div>
        </Sheet>
      )}

      {modal === 'pay' && (
        <Sheet title={t.payTitle} onClose={close} closeLabel={t.close}>
          <div className="rounded-2xl border border-line bg-ink p-3.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                <span className="grid h-5 w-5 place-items-center rounded-md bg-[#6D1ED4] text-[11px] font-bold text-white">Z</span>
                Zelle
              </span>
              <span className="text-[10.5px] text-mute">0% fee</span>
            </div>
            <div className="mt-3 flex items-center gap-3.5">
              <div className="shrink-0 rounded-xl bg-white p-1.5">
                <QR value={'https://enroll.zellepay.com/qr-codes?data=' + encodeURIComponent(BIZ.zelle + '|' + BIZ.legal)} size={92} label="Zelle QR code" />
              </div>
              <div className="min-w-0 text-[12.5px]">
                <div className="text-[10.5px] uppercase tracking-wider text-mute">{t.recipient}</div>
                <div className="font-semibold">{BIZ.legal}</div>
                <div className="mt-2 text-[10.5px] uppercase tracking-wider text-mute">{t.zelleHandle}</div>
                <div className="truncate font-medium">{BIZ.zelle}</div>
              </div>
            </div>
            <CopyButton text={BIZ.zelle} label={t.copyZelle} copiedLabel={t.copied} variant="accent" className="mt-3 w-full" />
            <p className="mt-2 text-center text-[10.5px] text-mute">{t.scanBank}</p>
          </div>
          <div className="mt-3.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute">{t.orPayWith}</div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              { name: 'Venmo', cls: 'bg-[#008CFF] text-white', mark: <span className="text-[15px] font-bold italic">V</span> },
              { name: 'Cash App', cls: 'bg-[#00D64F] text-ink', mark: <span className="text-[15px] font-bold">$</span> },
              { name: 'Apple Pay', cls: 'bg-white text-ink', mark: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9s-2-.9-3.3-.9c-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1-2.8-4.2ZM13.9 5.4c.7-.8 1.2-2 1-3.2-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.3-.6 3-1.4Z" /></svg> },
            ].map((p) => (
              <button key={p.name} type="button" onClick={() => flash(t.opening.replace('{app}', p.name))} className={cn('flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11.5px] font-semibold transition-transform active:scale-95', p.cls)}>
                {p.mark}
                {p.name}
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {modal === 'wifi' && (
        <Sheet title={t.wifiTitle} onClose={close} closeLabel={t.close}>
          <div className="flex gap-3.5 rounded-2xl border border-line bg-ink p-3.5">
            <div className="min-w-0 flex-1 space-y-3 text-[13px]">
              <div>
                <div className="text-[10.5px] uppercase tracking-wider text-mute">{t.network}</div>
                <div className="flex items-center gap-1.5 font-semibold"><Wifi className="h-3.5 w-3.5" style={{ color: config.accent }} />{BIZ.wifiName}</div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider text-mute">{t.password}</div>
                <div className="flex items-center gap-1.5 font-mono text-[14px] font-semibold tracking-wide"><Lock className="h-3.5 w-3.5 text-mute" />{BIZ.wifiPass}</div>
              </div>
            </div>
            <div className="shrink-0 self-center rounded-xl bg-white p-1.5">
              <QR value={'WIFI:T:WPA;S:' + BIZ.wifiName + ';P:' + BIZ.wifiPass + ';;'} size={78} label="Wi-Fi QR code" />
            </div>
          </div>
          <CopyButton text={BIZ.wifiPass} label={t.copyPassword} copiedLabel={t.copied} variant="accent" className="mt-3 w-full" />
          <p className="mt-2 text-center text-[11px] text-mute">{t.wifiHint}</p>
        </Sheet>
      )}

      {modal === 'feedback' && (
        <Sheet title={t.fbTitle} onClose={close} closeLabel={t.close}>
          {fb.sent ? (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15">
                <Check className="h-6 w-6 text-emerald-400" />
              </div>
              <p className="mt-3 text-[13.5px] font-medium">{t.fbSent}</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!fb.msg.trim()) return
                setFb({ ...fb, sent: true })
              }}
              className="space-y-3"
            >
              <p className="text-[12px] leading-relaxed text-mute">{t.fbBody}</p>
              <label className="block">
                <span className="mb-1 block text-[11px] text-mute">{t.fbName}</span>
                <input value={fb.name} onChange={(e) => setFb({ ...fb, name: e.target.value })} placeholder={t.fbNamePh} className="w-full rounded-xl border border-line bg-ink px-3 py-2.5 text-[13px] outline-none focus:border-[var(--accent)]" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] text-mute">{t.fbMsg}</span>
                <textarea value={fb.msg} onChange={(e) => setFb({ ...fb, msg: e.target.value })} placeholder={t.fbMsgPh} rows={3} className="w-full resize-none rounded-xl border border-line bg-ink px-3 py-2.5 text-[13px] outline-none focus:border-[var(--accent)]" />
              </label>
              <button type="submit" disabled={!fb.msg.trim()} className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-semibold text-ink transition-opacity disabled:opacity-40" style={{ background: config.accent }}>
                <Send className="h-4 w-4" />
                {t.fbSend}
              </button>
            </form>
          )}
        </Sheet>
      )}
    </div>
  )
}

function SpotBadge({ text, dark = false }: { text: string; dark?: boolean }) {
  return (
    <span className={cn('absolute -top-2 right-3 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em]', dark ? 'bg-ink text-fg' : 'text-ink')} style={dark ? undefined : { background: 'var(--accent)' }}>
      ★ {text}
    </span>
  )
}

function Sheet({ title, onClose, children, closeLabel }: { title: string; onClose: () => void; children: ReactNode; closeLabel: string }) {
  return (
    <div className="animate-fade absolute inset-0 z-40 flex items-end bg-black/65 backdrop-blur-[2px]" onClick={onClose}>
      <div className="animate-sheet no-scrollbar max-h-[88%] w-full overflow-y-auto rounded-t-[28px] border-t border-line bg-card px-5 pb-6 pt-3" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#33333b]" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-[16px] font-semibold leading-tight">{title}</h3>
          <button type="button" aria-label={closeLabel} onClick={onClose} className="shrink-0 rounded-full border border-line p-1.5 text-mute hover:text-fg">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
