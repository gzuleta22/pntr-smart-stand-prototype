import { useState, type ReactNode } from 'react'
import {
  Activity, ArrowDown, ArrowUp, BarChart3, Bell, Check, CheckCircle2, CreditCard, Globe, Languages, Mail, MessageCircle, Minus, Nfc, Package, Palette,
  PencilLine, Plus, QrCode, Route, ShieldCheck, Sparkles, Star, Store, Trophy, Moon, Sun, Sunset, LayoutGrid, Send, TrendingUp, Zap,
} from 'lucide-react'
import { BUTTON_IDS, TODS, detectLang, topButton, totalTaps, useStore, type ButtonId, type Tod } from '../state'
import { ACCENTS, BUTTON_META, DNS_EMAIL } from '../data'
import { Card, CopyButton, Field, Modal, Segmented, Stars, Toggle, ago, cn, useNow, useToast } from '../ui'
import { CustomerHub, ButtonIcon } from './CustomerHub'
import { PhoneFrame } from './PhoneFrame'

export type OwnerTab = 'overview' | 'mypage' | 'reviews' | 'stands'
const TABS: { id: OwnerTab; label: string; short: string; icon: ReactNode }[] = [
  { id: 'overview', label: 'Overview', short: 'Overview', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'mypage', label: 'My Page', short: 'My Page', icon: <PencilLine className="h-4 w-4" /> },
  { id: 'reviews', label: 'Reviews & Alerts', short: 'Reviews', icon: <Star className="h-4 w-4" /> },
  { id: 'stands', label: 'Stands, Domain & Billing', short: 'Stands', icon: <Store className="h-4 w-4" /> },
]
const TOD_LABEL: Record<Tod, string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }
const TOD_ICON: Record<Tod, ReactNode> = { morning: <Sun className="h-3.5 w-3.5" />, afternoon: <Sunset className="h-3.5 w-3.5" />, evening: <Moon className="h-3.5 w-3.5" /> }
const TOD_HOURS: Record<Tod, string> = { morning: '6 AM – 12 PM', afternoon: '12 – 5 PM', evening: '5 PM – close' }

export function OwnerDashboard({ tab, setTab }: { tab: OwnerTab; setTab: (t: OwnerTab) => void }) {
  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-5 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold">Owner Dashboard</div>
          <h1 className="mt-1 text-[22px] font-semibold tracking-tight sm:text-[26px]">MIAMI FADE CO.</h1>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-mute">
          <span className="rounded-lg border border-line bg-card px-2.5 py-1.5">Last 30 days</span>
          <span className="rounded-lg border border-line bg-card px-2.5 py-1.5">3 stands · pntr.link/miami-fade</span>
        </div>
      </div>
      <nav className="no-scrollbar sticky top-[64px] z-30 -mx-4 mt-4 overflow-x-auto border-b border-line bg-ink/90 px-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-card/80 sm:p-1" aria-label="Dashboard tabs">
        <div className="flex min-w-max gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-tab={t.id}
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-2 whitespace-nowrap px-3.5 py-3 text-[13px] font-medium transition-colors sm:rounded-xl sm:py-2',
                tab === t.id ? 'border-b-2 border-gold text-fg sm:border-b-0 sm:bg-fg sm:text-ink' : 'border-b-2 border-transparent text-mute hover:text-fg',
              )}
            >
              <span className={tab === t.id ? 'text-gold sm:text-ink' : ''}>{t.icon}</span>
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
      <div className="mt-5">
        {tab === 'overview' && <Overview />}
        {tab === 'mypage' && <MyPage />}
        {tab === 'reviews' && <Reviews />}
        {tab === 'stands' && <Stands />}
      </div>
    </div>
  )
}

/* ---------------- Overview ---------------- */
function Kpi({ icon, label, value, sub, bumpKey, highlight }: { icon: ReactNode; label: string; value: ReactNode; sub: ReactNode; bumpKey?: string | number; highlight?: boolean }) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border bg-card p-4 sm:p-5', highlight ? 'border-gold/40' : 'border-line')}>
      {highlight && <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold/10 blur-2xl" />}
      <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mute">
        {label}
        <span className="text-gold">{icon}</span>
      </div>
      <div className="mt-3 truncate text-[26px] font-semibold tracking-tight sm:text-[30px]">
        <span key={bumpKey} className="animate-bump">{value}</span>
      </div>
      <div className="mt-1 truncate text-[12px] text-mute">{sub}</div>
    </div>
  )
}

function Overview() {
  const { state } = useStore()
  const now = useNow(4000)
  const total = totalTaps(state)
  const top = topButton(state)
  const clicks = BUTTON_IDS.reduce((n, id) => n + state.buttons[id], 0)
  const { nfc, qr } = state.method
  const mt = nfc + qr || 1
  const nfcPct = Math.round((nfc / mt) * 100)
  const qrPct = 100 - nfcPct
  const r = 52
  const c = 2 * Math.PI * r
  const ranked = [...state.stands].filter((s) => s.status === 'active').sort((a, b) => b.taps - a.taps)
  const max = Math.max(...ranked.map((s) => s.taps), 1)
  const lastStand = state.events[0]?.stand
  const label = (id: ButtonId) => state.config.buttons[id].label.en
  const maxBtn = Math.max(...BUTTON_IDS.map((id) => state.buttons[id]), 1)

  return (
    <div className="space-y-4" data-testid="overview">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Kpi icon={<Activity className="h-4 w-4" />} label="Taps / Scans (30d)" value={total.toLocaleString()} bumpKey={total} highlight sub={state.session > 0 ? <span className="text-gold-hi">+{state.session} live this session</span> : <span><TrendingUp className="mr-1 inline h-3 w-3 text-emerald-400" />+18% vs prior 30 days</span>} />
        <Kpi icon={<Star className="h-4 w-4" />} label="Google Rating" value={<span>4.9 <span className="text-gold">★</span></span>} sub={(312 + state.newReviews - 23).toLocaleString() + ' total reviews'} />
        <Kpi icon={<Sparkles className="h-4 w-4" />} label="New Reviews This Month" value={state.newReviews} bumpKey={state.newReviews} sub={<span><TrendingUp className="mr-1 inline h-3 w-3 text-emerald-400" />vs 6 / month before stands</span>} />
        <Kpi icon={<Trophy className="h-4 w-4" />} label="Top Button" value={<span className="text-[20px] sm:text-[22px]">{label(top)}</span>} bumpKey={top + state.buttons[top]} sub={state.buttons[top].toLocaleString() + ' clicks · ' + Math.round((state.buttons[top] / (clicks || 1)) * 100) + '% of all'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="NFC vs. QR Split" icon={<Nfc className="h-4 w-4" />} subtitle="How customers open your page" right={<span className="rounded-md border border-line px-2 py-0.5 text-[10.5px] text-mute">Live</span>}>
          <div className="flex items-center gap-5">
            <div className="relative h-[132px] w-[132px] shrink-0">
              <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90" aria-label={'NFC ' + nfcPct + '% / QR ' + qrPct + '%'}>
                <circle cx="66" cy="66" r={r} fill="none" stroke="#2a2a31" strokeWidth="13" />
                <circle cx="66" cy="66" r={r} fill="none" stroke="#C9A65C" strokeWidth="13" strokeDasharray={c * (nfc / mt) + ' ' + c} style={{ transition: 'stroke-dasharray .6s ease' }} />
                <circle cx="66" cy="66" r={r} fill="none" stroke="#E5E7EB" strokeOpacity=".75" strokeWidth="13" strokeDasharray={c * (qr / mt) + ' ' + c} strokeDashoffset={-c * (nfc / mt)} style={{ transition: 'all .6s ease' }} />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="text-[20px] font-semibold"><span key={mt} className="animate-bump">{mt.toLocaleString()}</span></div>
                  <div className="text-[10px] uppercase tracking-wider text-mute">opens</div>
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              {[
                { k: 'NFC Tap', v: nfc, p: nfcPct, color: '#C9A65C', icon: <Nfc className="h-3.5 w-3.5" /> },
                { k: 'QR Scan', v: qr, p: qrPct, color: '#E5E7EB', icon: <QrCode className="h-3.5 w-3.5" /> },
              ].map((x) => (
                <div key={x.k}>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: x.color }} />{x.k}</span>
                    <span className="font-semibold">{x.p}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#24242B]">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: x.p + '%', background: x.color }} />
                  </div>
                  <div className="mt-1 text-[11px] text-mute"><span key={x.v} className="animate-bump">{x.v.toLocaleString()}</span> opens</div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2" title="Per-Stand / Per-Staff Leaderboard" icon={<Trophy className="h-4 w-4" />} subtitle="Taps and Google review clicks by physical stand" right={<span className="hidden rounded-md border border-line px-2 py-0.5 text-[10.5px] text-mute sm:inline">Updates live</span>}>
          <div className="space-y-2" data-testid="leaderboard">
            {ranked.map((s, i) => (
              <div key={s.id + '-' + s.taps} className={cn('rounded-xl border border-line bg-ink/50 px-3 py-2.5', s.id === lastStand && 'animate-rowflash')}>
                <div className="flex items-center gap-3">
                  <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[12px] font-bold', i === 0 ? 'bg-gold text-ink' : 'bg-card2 text-mute')}>{i + 1}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-card text-[11px] font-semibold">{s.id === 'front' ? <Store className="h-3.5 w-3.5 text-gold" /> : s.staff.slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13.5px] font-medium">{s.name.en}</span>
                      <span className="shrink-0 text-[13.5px] font-semibold">{s.taps.toLocaleString()} <span className="text-[11px] font-normal text-mute">taps</span></span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#24242B]">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: (s.taps / max) * 100 + '%', background: i === 0 ? '#C9A65C' : '#6b6b75' }} />
                      </div>
                      <span className="shrink-0 text-[11px] text-mute"><Star className="mr-0.5 inline h-3 w-3 text-gold" />{s.reviews} review clicks</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Button Clicks" icon={<LayoutGrid className="h-4 w-4" />} subtitle="What customers do after the tap">
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {[...BUTTON_IDS].sort((a, b) => state.buttons[b] - state.buttons[a]).map((id) => (
              <div key={id} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-ink text-gold"><ButtonIcon id={id} className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="truncate">{label(id)}</span>
                    <span className="font-semibold"><span key={state.buttons[id]} className="animate-bump">{state.buttons[id]}</span></span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#24242B]">
                    <div className="h-full rounded-full bg-fg/70 transition-all duration-500" style={{ width: (state.buttons[id] / maxBtn) * 100 + '%' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Live Activity" icon={<Zap className="h-4 w-4" />} subtitle="From the Customer Hub, in real time">
          {state.events.length === 0 ? (
            <p className="text-[12.5px] leading-relaxed text-mute">No live taps yet. Switch to <span className="text-fg">Customer Hub View</span> and press any button. It appears here instantly.</p>
          ) : (
            <ul className="space-y-2">
              {state.events.slice(0, 5).map((e, k) => (
                <li key={e.id} className={cn('flex items-center gap-2.5 rounded-lg px-1 py-1 text-[12px]', k === 0 && 'animate-rowflash')}>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ink text-gold">{e.method === 'nfc' ? <Nfc className="h-3.5 w-3.5" /> : <QrCode className="h-3.5 w-3.5" />}</span>
                  <span className="min-w-0 flex-1 truncate"><span className="font-medium">{e.button === 'visit' ? 'Page opened' : label(e.button)}</span> <span className="text-mute">· {state.stands.find((s) => s.id === e.stand)?.name.en}</span></span>
                  <span className="shrink-0 text-[10.5px] text-mute">{ago(now - e.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

/* ---------------- My Page ---------------- */
function MyPage() {
  const { state, dispatch } = useStore()
  const { config, sim } = state
  const detected = typeof navigator !== 'undefined' ? navigator.language : 'en-US'
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_372px]" data-testid="mypage">
      <div className="space-y-4">
        <Card title="Buttons" icon={<LayoutGrid className="h-4 w-4" />} subtitle="Toggle, rename, reorder. Changes go live instantly on every stand.">
          <div className="space-y-2.5">
            {config.order.map((id, idx) => {
              const b = config.buttons[id]
              const meta = BUTTON_META[id]
              const spots = TODS.filter((t) => config.routing[t] === id)
              return (
                <div key={id} className={cn('rounded-xl border bg-ink/50 p-3 transition-colors', b.enabled ? 'border-line' : 'border-line/60 opacity-60')} data-editor={id}>
                  <div className="flex items-center gap-3">
                    <Toggle checked={b.enabled} onChange={(v) => dispatch({ type: 'button', id, patch: { enabled: v } })} label={'Show ' + meta.owner} color={config.accent} />
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-card" style={{ color: config.accent }}><ButtonIcon id={id} className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium">{meta.owner}</div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-mute">
                        {meta.note ?? (b.url || '—')}
                        {spots.map((t) => (
                          <span key={t} className="inline-flex items-center gap-1 rounded-md border border-gold/40 px-1.5 py-px text-[10px] text-gold-hi">{TOD_ICON[t]}{TOD_LABEL[t]} spotlight</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col">
                      <button type="button" aria-label="Move up" disabled={idx === 0} onClick={() => dispatch({ type: 'move', id, dir: -1 })} className="rounded p-0.5 text-mute hover:text-fg disabled:opacity-25"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" aria-label="Move down" disabled={idx === config.order.length - 1} onClick={() => dispatch({ type: 'move', id, dir: 1 })} className="rounded p-0.5 text-mute hover:text-fg disabled:opacity-25"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  {b.enabled && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <Field label="Label · EN" value={b.label.en} onChange={(v) => dispatch({ type: 'label', id, lang: 'en', value: v })} />
                      <Field label="Label · ES" value={b.label.es} onChange={(v) => dispatch({ type: 'label', id, lang: 'es', value: v })} />
                      {meta.urlLabel && <Field className="sm:col-span-2" mono label={meta.urlLabel} value={b.url} onChange={(v) => dispatch({ type: 'button', id, patch: { url: v } })} />}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Accent Color" icon={<Palette className="h-4 w-4" />} subtitle="Matches your stand and brand">
            <div className="grid grid-cols-5 gap-2">
              {ACCENTS.map((a) => (
                <button key={a.hex} type="button" title={a.name} aria-label={a.name} aria-pressed={config.accent === a.hex} onClick={() => dispatch({ type: 'config', patch: { accent: a.hex } })} className={cn('group flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors', config.accent === a.hex ? 'border-fg/70 bg-white/[0.04]' : 'border-line hover:border-mute/60')}>
                  <span className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-white/10" style={{ background: a.hex }}>{config.accent === a.hex && <Check className="h-4 w-4 text-ink" strokeWidth={3} />}</span>
                  <span className="text-center text-[9.5px] leading-tight text-mute">{a.name}</span>
                </button>
              ))}
            </div>
          </Card>
          <Card title="Language" icon={<Languages className="h-4 w-4" />} subtitle="English & Spanish built in">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-ink/50 p-3">
              <div>
                <div className="text-[13px] font-medium">EN / ES Auto-Detect</div>
                <div className="text-[11.5px] text-mute">Opens in the customer’s phone language</div>
              </div>
              <Toggle checked={config.autoDetect} color={config.accent} label="EN / ES Auto-Detect" onChange={(v) => { dispatch({ type: 'config', patch: { autoDetect: v } }); if (v) dispatch({ type: 'sim', patch: { lang: detectLang() } }) }} />
            </div>
            <div className="mt-3 flex items-center justify-between text-[12px] text-mute">
              <span>Detected here: <span className="font-mono text-fg">{detected}</span></span>
              <Segmented size="sm" value={sim.lang} onChange={(v) => dispatch({ type: 'sim', patch: { lang: v } })} options={[{ value: 'en', label: 'EN' }, { value: 'es', label: 'ES' }]} />
            </div>
          </Card>
        </div>

        <Card title="Time-of-Day Routing" icon={<Route className="h-4 w-4" />} subtitle="Spotlight a different button depending on when customers tap" right={<Segmented<Tod> size="sm" value={sim.tod} onChange={(v) => dispatch({ type: 'sim', patch: { tod: v } })} options={TODS.map((t) => ({ value: t, label: <>{TOD_ICON[t]}<span className="hidden sm:inline">{TOD_LABEL[t]}</span></> }))} />}>
          <div className="space-y-2">
            {TODS.map((t) => (
              <div key={t} className={cn('flex flex-wrap items-center gap-3 rounded-xl border p-3 transition-colors', sim.tod === t ? 'border-gold/50 bg-gold/[0.05]' : 'border-line bg-ink/50')}>
                <div className="flex w-[150px] items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-card text-gold">{TOD_ICON[t]}</span>
                  <div>
                    <div className="text-[13px] font-medium">{TOD_LABEL[t]}</div>
                    <div className="text-[10.5px] text-mute">{TOD_HOURS[t]}</div>
                  </div>
                </div>
                <span className="text-[11px] text-mute">→ spotlight</span>
                <select value={config.routing[t]} onChange={(e) => dispatch({ type: 'route', tod: t, id: e.target.value as ButtonId })} className="min-w-[180px] flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-fg outline-none focus:border-gold/70" aria-label={TOD_LABEL[t] + ' spotlight'}>
                  {BUTTON_IDS.map((id) => (
                    <option key={id} value={id} disabled={!config.buttons[id].enabled}>{config.buttons[id].label.en}{config.buttons[id].enabled ? '' : ' (hidden)'}</option>
                  ))}
                </select>
                {sim.tod === t && <span className="rounded-md bg-gold px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">Previewing</span>}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="lg:sticky lg:top-[136px] lg:self-start">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-mute">
            <span className="relative flex h-2 w-2"><span className="animate-ping2 absolute inline-flex h-full w-full rounded-full bg-emerald-400" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
            Live Preview
          </div>
          <span className="text-[11px] text-mute">{TOD_LABEL[sim.tod]} · {sim.lang.toUpperCase()}</span>
        </div>
        <PhoneFrame framedOnMobile>
          <CustomerHub preview />
        </PhoneFrame>
        <p className="mt-6 text-center text-[11px] text-mute">Preview is fully clickable · taps here aren’t counted</p>
      </div>
    </div>
  )
}

/* ---------------- Reviews & Alerts ---------------- */
const REVIEWS = [
  { name: 'Jason R.', stars: 5, date: '2 days ago', stand: 'carlos', lang: 'EN', text: 'Carlos is a magician with the fade. Tapped the stand at his chair and left this review in like 10 seconds. Best shop in Wynwood, hands down.', reply: 'Jason, thank you! Carlos is going to love this. See you in two weeks for the touch-up — just tap the stand to book. — Miami Fade Co.' },
  { name: 'Valentina G.', stars: 5, date: '4 days ago', stand: 'maria', lang: 'ES', text: 'María me hizo el mejor corte que he tenido en Miami. Pagar con Zelle desde el soporte fue rapidísimo. ¡Súper recomendado!', reply: '¡Gracias, Valentina! A María le va a encantar leer esto. Te esperamos pronto — reserva tu próxima cita tocando el soporte. — Miami Fade Co.' },
  { name: 'Marcus T.', stars: 4, date: '1 week ago', stand: 'front', lang: 'EN', text: 'Great cut and great vibe. Saturday had a bit of a wait, but the free Wi-Fi made it easy. Will be back.', reply: 'Thanks, Marcus! Saturdays get busy — book ahead from the stand next time and you’ll walk right in. Appreciate you!' },
  { name: 'Andrés M.', stars: 5, date: '1 week ago', stand: 'front', lang: 'ES', text: 'Excelente ambiente y atención. Guardé el contacto con un toque y ya reservé mi próximo corte con Carlos.', reply: '¡Mil gracias, Andrés! Nos encanta tenerte en la silla. ¡Nos vemos en tu próxima cita con Carlos!' },
]

function Reviews() {
  const { state, dispatch } = useStore()
  const { alerts } = state.config
  const sn = (id: string) => state.stands.find((s) => s.id === id)?.name.en ?? id
  const total = totalTaps(state)
  const topStand = [...state.stands].sort((a, b) => b.taps - a.taps)[0]
  const value = state.newReviews * 120
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]" data-testid="reviews">
      <Card title="Recent Google Reviews" icon={<Star className="h-4 w-4" />} subtitle="Suggested replies drafted in the reviewer’s language" right={<span className="flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-[12px]"><span className="font-semibold">4.9</span><Stars className="h-3 w-3" /></span>}>
        <div className="space-y-3">
          {REVIEWS.map((r) => (
            <article key={r.name} className="rounded-xl border border-line bg-ink/50 p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-card2 text-[12px] font-semibold">{r.name.split(' ').map((p) => p[0]).join('')}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold">{r.name}</div>
                  <div className="flex items-center gap-2 text-[11px] text-mute"><Stars n={r.stars} className="h-3 w-3" />{r.date}</div>
                </div>
                <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold text-mute">{r.lang}</span>
                <span className="rounded-md border border-gold/40 bg-gold/[0.06] px-2 py-0.5 text-[10.5px] text-gold-hi">via {sn(r.stand)}</span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-fg/90">“{r.text}”</p>
              <div className="mt-3 rounded-lg border border-dashed border-line bg-card/60 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mute">Suggested reply</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-mute">{r.reply}</p>
                <CopyButton text={r.reply} label="Copy Suggested Reply" variant="ghost" small className="mt-2.5" />
              </div>
            </article>
          ))}
        </div>
      </Card>

      <div className="space-y-4">
        <Card title="Alerts" icon={<Bell className="h-4 w-4" />} subtitle="Get pinged the moment a review lands">
          <div className="space-y-2">
            {[
              { k: 'whatsapp' as const, t: 'WhatsApp Alerts', d: '+1 (305) 555-0199', icon: <MessageCircle className="h-4 w-4 text-[#25D366]" /> },
              { k: 'email' as const, t: 'Email Alerts', d: 'owner@miamifadeco.com', icon: <Mail className="h-4 w-4 text-fg" /> },
            ].map((a) => (
              <div key={a.k} className="flex items-center gap-3 rounded-xl border border-line bg-ink/50 p-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-card">{a.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium">{a.t}</div>
                  <div className="truncate text-[11.5px] text-mute">{a.d}</div>
                </div>
                <Toggle checked={alerts[a.k]} label={a.t} onChange={(v) => dispatch({ type: 'alerts', patch: { [a.k]: v } })} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="WhatsApp New-Review Alert" icon={<MessageCircle className="h-4 w-4" />} subtitle={alerts.whatsapp ? 'Preview of what you’ll receive' : 'Off — turn on WhatsApp Alerts to receive'}>
          <div className={cn('rounded-xl bg-[#0B141A] p-3 transition-opacity', !alerts.whatsapp && 'opacity-35 grayscale')}>
            <div className="mb-2.5 flex items-center gap-2 border-b border-white/5 pb-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-[10px] font-bold text-ink">P</span>
              <div>
                <div className="text-[12.5px] font-semibold">PNTR Alerts</div>
                <div className="text-[10px] text-[#8696A0]">online</div>
              </div>
            </div>
            <div className="max-w-[92%] rounded-lg rounded-tl-none bg-[#202C33] px-3 py-2 text-[12.5px] leading-relaxed text-[#E9EDEF]">
              <div className="font-semibold">★★★★★ New Google review!</div>
              <div className="mt-1"><span className="font-semibold">Jason R.</span> via <span className="font-semibold">Chair 1 – Carlos</span></div>
              <div className="mt-1 italic text-[#D1D7DB]">“Carlos is a magician with the fade…”</div>
              <div className="mt-1.5">Suggested reply is ready. Tap to copy &amp; post →</div>
              <div className="mt-1 text-[#53BDEB]">pntr.link/r/mfc-8841</div>
              <div className="mt-1 text-right text-[10px] text-[#8696A0]">7:42 PM ✓✓</div>
            </div>
          </div>
        </Card>

        <Card title="Monthly ROI Summary" icon={<BarChart3 className="h-4 w-4" />} subtitle={'Sent on the 1st via ' + ([alerts.whatsapp && 'WhatsApp', alerts.email && 'Email'].filter(Boolean).join(' + ') || '— (alerts off)')}>
          <div className="rounded-xl border border-line bg-ink/60 p-4 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Your PNTR month · December</span>
              <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold-hi">ROI</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2.5">
              {[
                ['Taps & scans', total.toLocaleString()],
                ['New Google reviews', String(state.newReviews)],
                ['Top stand', topStand.name.en],
                ['Rating', '4.9 ★'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-card px-3 py-2">
                  <dt className="text-[10.5px] text-mute">{k}</dt>
                  <dd className="mt-0.5 truncate font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-gold/40 bg-gold/[0.06] px-3 py-2.5">
              <span className="text-[11.5px] text-mute">Est. value of new reviews</span>
              <span className="text-[16px] font-semibold text-gold-hi">≈ {value.toLocaleString()}</span>
            </div>
            <div className="mt-1.5 text-[10.5px] text-mute">{state.newReviews} reviews × $120 est. lifetime value per new client · Plan cost $29/mo</div>
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ---------------- Stands, Domain & Billing ---------------- */
function Stands() {
  const { state, dispatch } = useStore()
  const push = useToast()
  const now = useNow(5000)
  const [open, setOpen] = useState(false)
  const [order, setOrder] = useState({ staff: '', qty: 1, finish: 'Matte Black', placed: false })
  const lastTap = (id: string) => state.events.find((e) => e.stand === id)?.at
  return (
    <div className="grid gap-4 lg:grid-cols-2" data-testid="stands">
      <Card className="lg:row-span-2" title="Active Physical Stands" icon={<Nfc className="h-4 w-4" />} subtitle="NFC + QR counter stands linked to pntr.link/miami-fade" right={<span className="rounded-md border border-line px-2 py-0.5 text-[11px] text-mute">{state.stands.length} stands</span>}>
        <div className="space-y-2.5">
          {state.stands.map((s) => {
            const lt = lastTap(s.id)
            return (
              <div key={s.id} className="flex items-center gap-3 rounded-xl border border-line bg-ink/50 p-3">
                <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-[#0e0e11]">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true"><path d="M7 20h10l-1.5-14h-7L7 20Z" stroke="#9A9AA6" strokeWidth="1.2" /><rect x="9.6" y="8.5" width="4.8" height="4.8" stroke="#C9A65C" strokeWidth="1" /><path d="M5 20h14" stroke="#C9A65C" strokeWidth="1.2" /></svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-medium">{s.name.en}</div>
                  <div className="text-[11.5px] text-mute">{s.status === 'active' ? (lt ? 'Last tap ' + ago(now - lt) : 'NFC + QR · Matte Black') : 'Ships in 3–5 business days'}</div>
                </div>
                <div className="text-right">
                  <div className="text-[14px] font-semibold"><span key={s.taps} className="animate-bump">{s.taps.toLocaleString()}</span></div>
                  <div className="text-[10.5px] text-mute">taps</div>
                </div>
                {s.status === 'active' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Active</span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 px-2 py-0.5 text-[10.5px] font-medium text-gold-hi"><Package className="h-3 w-3" />Shipping</span>
                )}
              </div>
            )
          })}
        </div>
        <button type="button" data-testid="order-stand" onClick={() => { setOrder({ staff: '', qty: 1, finish: 'Matte Black', placed: false }); setOpen(true) }} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3 text-[14px] font-semibold text-ink transition-colors hover:bg-gold-hi">
          <Plus className="h-4 w-4" />
          Order Another Stand ($65)
        </button>
        <p className="mt-2 text-center text-[11px] text-mute">3D-printed by PNTR Studio in Miami · programmed & linked before it ships</p>
      </Card>

      <Card title="Custom Domain" icon={<Globe className="h-4 w-4" />} subtitle="Your own link instead of pntr.link" right={<div className="flex gap-1.5"><span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-300"><CheckCircle2 className="h-3 w-3" />DNS Verified</span><span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-300"><ShieldCheck className="h-3 w-3" />Active · SSL</span></div>}>
        <div className="rounded-xl border border-line bg-ink/50 p-3">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mute">Domain</div>
          <div className="mt-0.5 text-[16px] font-semibold">tap.miamifadeco.com</div>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-[#0e0e11] p-2 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-fg/90">CNAME&nbsp;&nbsp;tap&nbsp;&nbsp;→&nbsp;&nbsp;cname.pntr.link</code>
          <CopyButton text={'CNAME  tap  →  cname.pntr.link'} label="Copy" variant="subtle" small />
        </div>
        <CopyButton text={DNS_EMAIL} label="Forward to My Web Person" copiedLabel="Instructions copied — paste into an email" variant="ghost" className="mt-3 w-full" onCopied={() => push('DNS instructions copied to clipboard', 'ok')} />
      </Card>

      <Card title="Subscription" icon={<CreditCard className="h-4 w-4" />} subtitle="Smart Stand Pro · billed monthly" right={<span className="rounded-md bg-fg px-2 py-0.5 text-[11px] font-semibold text-ink">$29/mo</span>}>
        <div className="relative overflow-hidden rounded-xl border border-gold/50 bg-linear-to-br from-gold/[0.12] via-gold/[0.03] to-transparent p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold text-ink"><ShieldCheck className="h-5 w-5" /></span>
            <div>
              <div className="text-[15px] font-semibold">No-Brick Guarantee</div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-fg/80">If you ever cancel, every stand automatically redirects to your Google Reviews page, forever. Your stand never becomes a useless piece of plastic.</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-ink/60 px-3 py-2 font-mono text-[11.5px] text-mute">
            <span>pntr.link/miami-fade</span><span className="text-gold">→</span><span className="truncate">g.page/r/miami-fade-co/review</span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
          {[['Plan', 'Pro · 3 stands'], ['Next invoice', 'Jan 1, 2027'], ['Card', 'Visa •• 4242']].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-line bg-ink/50 px-3 py-2">
              <div className="text-[10.5px] text-mute">{k}</div>
              <div className="mt-0.5 truncate font-medium">{v}</div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={order.placed ? 'Order placed' : 'Order another stand'}>
        {order.placed ? (
          <div className="flex flex-col items-center py-2 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15"><Check className="h-7 w-7 text-emerald-400" /></div>
            <p className="mt-3 text-[14px] font-medium">{order.qty} × Smart Stand ({order.finish}) · {(order.qty * 65).toLocaleString()}</p>
            <p className="mt-1 text-[12.5px] text-mute">Ships in 3–5 business days, pre-linked to your page. It’s already listed under Active Physical Stands.</p>
            <button type="button" onClick={() => setOpen(false)} className="mt-5 w-full rounded-xl bg-fg py-2.5 text-[13.5px] font-semibold text-ink">Done</button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-ink/50 p-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#0e0e11]"><Nfc className="h-6 w-6 text-gold" /></div>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-semibold">PNTR Smart Counter Stand</div>
                <div className="text-[11.5px] text-mute">NFC + QR · 3D-printed · pre-programmed</div>
              </div>
              <div className="text-[15px] font-semibold">$65</div>
            </div>
            <Field label="Assign to (staff or spot)" value={order.staff} placeholder="e.g. Andre" onChange={(v) => setOrder({ ...order, staff: v })} />
            <div>
              <span className="mb-1 block text-[10.5px] font-medium uppercase tracking-[0.12em] text-mute">Finish</span>
              <Segmented size="sm" value={order.finish} onChange={(v) => setOrder({ ...order, finish: v })} options={[{ value: 'Matte Black', label: 'Matte Black' }, { value: 'Matte White', label: 'Matte White' }, { value: 'Black & Gold', label: 'Black & Gold' }]} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-mute">Quantity</span>
              <div className="flex items-center gap-3 rounded-xl border border-line p-1">
                <button type="button" aria-label="Decrease" onClick={() => setOrder({ ...order, qty: Math.max(1, order.qty - 1) })} className="rounded-lg p-1.5 hover:bg-white/5"><Minus className="h-4 w-4" /></button>
                <span className="w-5 text-center font-semibold">{order.qty}</span>
                <button type="button" aria-label="Increase" onClick={() => setOrder({ ...order, qty: Math.min(10, order.qty + 1) })} className="rounded-lg p-1.5 hover:bg-white/5"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
            <button
              type="button"
              data-testid="place-order"
              onClick={() => {
                dispatch({ type: 'addStands', staff: order.staff, qty: order.qty })
                setOrder({ ...order, placed: true })
                push('Order placed · ' + order.qty + ' stand' + (order.qty > 1 ? 's' : '') + ' shipping', 'ok')
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3 text-[14px] font-semibold text-ink hover:bg-gold-hi"
            >
              <Send className="h-4 w-4" />
              Place order · {(order.qty * 65).toLocaleString()}
            </button>
            <p className="text-center text-[11px] text-mute">Demo checkout · charged to Visa •• 4242</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
