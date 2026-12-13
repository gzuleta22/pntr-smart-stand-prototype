import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, Copy, Star, X } from 'lucide-react'
import QRCode from 'qrcode'

export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    ta.remove()
    return ok
  }
}

export function Toggle({ checked, onChange, label, color = '#C9A65C' }: { checked: boolean; onChange: (v: boolean) => void; label?: string; color?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200', checked ? 'border-transparent' : 'border-line bg-[#1d1d23]')}
      style={checked ? { background: color } : undefined}
    >
      <span className={cn('inline-block h-[18px] w-[18px] rounded-full shadow transition-transform duration-200', checked ? 'translate-x-[22px] bg-ink' : 'translate-x-[3px] bg-mute')} />
    </button>
  )
}

type CopyVariant = 'gold' | 'accent' | 'ghost' | 'subtle'
export function CopyButton({ text, label, copiedLabel = 'Copied!', className, variant = 'gold', onCopied, small = false }: { text: string; label: string; copiedLabel?: string; className?: string; variant?: CopyVariant; onCopied?: () => void; small?: boolean }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const v: Record<CopyVariant, string> = {
    gold: 'bg-gold text-ink hover:bg-gold-hi',
    accent: 'bg-[var(--accent)] text-ink hover:brightness-110',
    ghost: 'border border-line bg-white/[0.02] text-fg hover:border-gold/60 hover:text-gold-hi',
    subtle: 'bg-white/[0.06] text-fg hover:bg-white/[0.1]',
  }
  return (
    <button
      type="button"
      data-copied={copied ? 'true' : 'false'}
      onClick={async () => {
        await copyText(text)
        setCopied(true)
        onCopied?.()
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), 1700)
      }}
      className={cn('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all active:scale-[.98]', small ? 'px-3 py-1.5 text-[12px]' : 'px-4 py-2.5 text-[13.5px]', v[variant], copied && variant !== 'gold' && variant !== 'accent' && '!border-emerald-500/50 !text-emerald-300', className)}
    >
      {copied ? <Check className={small ? 'h-3.5 w-3.5' : 'h-4 w-4'} /> : <Copy className={small ? 'h-3.5 w-3.5' : 'h-4 w-4'} />}
      {copied ? copiedLabel : label}
    </button>
  )
}

export function QR({ value, size = 132, fg = '#0B0B0D', bg = '#FFFFFF', label = 'QR code' }: { value: string; size?: number; fg?: string; bg?: string; label?: string }) {
  const { n, path } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' })
    const size = qr.modules.size
    const data = qr.modules.data
    let p = ''
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) p += 'M' + (x + 2) + ' ' + (y + 2) + 'h1v1h-1z'
    return { n: size, path: p }
  }, [value])
  return (
    <svg viewBox={'0 0 ' + (n + 4) + ' ' + (n + 4)} width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={label}>
      <rect width={n + 4} height={n + 4} fill={bg} />
      <path d={path} fill={fg} />
    </svg>
  )
}

export function Stars({ n = 5, className = 'h-3.5 w-3.5', color = '#C9A65C' }: { n?: number; className?: string; color?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className={className} style={{ color: i < n ? color : '#3a3a44', fill: i < n ? color : 'transparent' }} strokeWidth={1.5} />
      ))}
    </span>
  )
}

export function InstagramIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" />
    </svg>
  )
}

export function Segmented<V extends string>({ value, options, onChange, size = 'md', className }: { value: V; options: { value: V; label: ReactNode }[]; onChange: (v: V) => void; size?: 'sm' | 'md'; className?: string }) {
  return (
    <div className={cn('inline-flex shrink-0 items-center rounded-xl border border-line bg-ink/70 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-all',
            size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-3 py-1.5 text-[13px]',
            o.value === value ? 'bg-fg text-ink shadow-sm' : 'text-mute hover:text-fg',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Card({ children, className, title, icon, right, subtitle }: { children: ReactNode; className?: string; title?: ReactNode; icon?: ReactNode; right?: ReactNode; subtitle?: ReactNode }) {
  return (
    <section className={cn('rounded-2xl border border-line bg-card p-4 sm:p-5', className)}>
      {title && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold tracking-tight text-fg">
              {icon && <span className="text-gold">{icon}</span>}
              {title}
            </h3>
            {subtitle && <p className="mt-0.5 text-[12px] text-mute">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

export function Field({ label, value, onChange, placeholder, className, mono = false }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; className?: string; mono?: boolean }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1 block text-[10.5px] font-medium uppercase tracking-[0.12em] text-mute">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn('w-full rounded-lg border border-line bg-ink px-3 py-2 text-[13px] text-fg outline-none transition-colors placeholder:text-[#55555f] focus:border-gold/70', mono && 'font-mono text-[12px]')}
      />
    </label>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="animate-fade fixed inset-0 z-[90] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div className="animate-toast w-full max-w-md rounded-t-3xl border border-line bg-card p-6 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-[17px] font-semibold tracking-tight">{title}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-full border border-line p-1.5 text-mute hover:text-fg">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

type ToastKind = 'log' | 'info' | 'ok'
type ToastItem = { id: number; msg: string; kind: ToastKind }
const ToastCtx = createContext<(msg: string, kind?: ToastKind) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const push = useCallback((msg: string, kind: ToastKind = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-2), { id, msg, kind }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex w-[min(92vw,520px)] -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} role="status" className="animate-toast flex items-center gap-2.5 rounded-full border border-line bg-[#141418]/95 px-4 py-2.5 text-[13px] text-fg shadow-[0_20px_50px_-15px_rgba(0,0,0,.9)] backdrop-blur">
            {t.kind === 'log' && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping2 absolute inline-flex h-full w-full rounded-full bg-gold" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
              </span>
            )}
            {t.kind === 'ok' && <Check className="h-4 w-4 text-emerald-400" />}
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

export function useNow(ms = 5000) {
  const [n, setN] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setN(Date.now()), ms)
    return () => window.clearInterval(t)
  }, [ms])
  return n
}

export function ago(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 5) return 'just now'
  if (s < 60) return s + 's ago'
  const m = Math.round(s / 60)
  if (m < 60) return m + 'm ago'
  const h = Math.round(m / 60)
  if (h < 24) return h + 'h ago'
  return Math.round(h / 24) + 'd ago'
}

export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="29" height="29" rx="7" stroke="#34343d" />
        <path d="M11 23V9h7a4.5 4.5 0 0 1 0 9h-7" stroke="#FAFAFA" strokeWidth="1.3" />
        <path d="M7 26.5h18" stroke="#C9A65C" strokeWidth="1.1" />
        <circle cx="25" cy="7" r="1.1" fill="#C9A65C" />
      </svg>
      <div className="hidden leading-none sm:block">
        <div className="text-[12.5px] font-light tracking-[0.42em] text-fg">
          PNTR<span className="text-mute"> STUDIO</span>
        </div>
        <div className="mt-1.5 h-px w-full bg-linear-to-r from-gold/80 via-gold/30 to-transparent" />
        <div className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.34em] text-mute">Smart Stand · SaaS</div>
      </div>
    </div>
  )
}
