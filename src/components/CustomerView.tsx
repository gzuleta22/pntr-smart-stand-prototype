import type { ReactNode } from 'react'
import { Activity, ArrowRight, MousePointerClick, Nfc, QrCode, Radio, Smartphone, Sun, Sunset, Moon, LayoutDashboard } from 'lucide-react'
import { useStore, type Method, type Tod } from '../state'
import { CustomerHub } from './CustomerHub'
import { PhoneFrame } from './PhoneFrame'
import { Segmented, ago, cn, useNow, useToast } from '../ui'

export function SimulatorBar() {
  const { state, dispatch } = useStore()
  const push = useToast()
  const { sim } = state
  const stands = state.stands.filter((s) => s.status === 'active')
  return (
    <div className="border-b border-line bg-card/70 px-3 py-2.5 sm:rounded-2xl sm:border" data-testid="simulator">
      <div className="no-scrollbar flex items-center gap-3 overflow-x-auto lg:justify-center">
        <div className="flex shrink-0 items-center gap-2 pr-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping2 absolute inline-flex h-full w-full rounded-full bg-gold" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
          </span>
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-mute">Demo Simulator</span>
        </div>
        <Divider />
        <Group label="Stand tapped">
          <Segmented size="sm" value={sim.stand} onChange={(v) => dispatch({ type: 'sim', patch: { stand: v } })} options={stands.map((s) => ({ value: s.id, label: s.name.en }))} />
        </Group>
        <Divider />
        <Group label="Method">
          <Segmented<Method>
            size="sm"
            value={sim.method}
            onChange={(v) => dispatch({ type: 'sim', patch: { method: v } })}
            options={[
              { value: 'nfc', label: <><Nfc className="h-3.5 w-3.5" />NFC Tap</> },
              { value: 'qr', label: <><QrCode className="h-3.5 w-3.5" />QR Scan</> },
            ]}
          />
        </Group>
        <Divider />
        <Group label="Time of day">
          <Segmented<Tod>
            size="sm"
            value={sim.tod}
            onChange={(v) => dispatch({ type: 'sim', patch: { tod: v } })}
            options={[
              { value: 'morning', label: <><Sun className="h-3.5 w-3.5" />Morning</> },
              { value: 'afternoon', label: <><Sunset className="h-3.5 w-3.5" />Afternoon</> },
              { value: 'evening', label: <><Moon className="h-3.5 w-3.5" />Evening</> },
            ]}
          />
        </Group>
        <Divider />
        <button
          type="button"
          data-testid="simulate-tap"
          onClick={() => {
            dispatch({ type: 'log', button: 'visit' })
            push('+1 ' + (sim.method === 'nfc' ? 'NFC tap' : 'QR scan') + ' logged for ' + (state.stands.find((s) => s.id === sim.stand)?.name.en ?? ''), 'log')
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-gold/50 bg-gold/10 px-3 py-1.5 text-[12px] font-semibold text-gold-hi transition-colors hover:bg-gold/20"
        >
          {sim.method === 'nfc' ? <Radio className="h-3.5 w-3.5" /> : <QrCode className="h-3.5 w-3.5" />}
          Simulate {sim.method === 'nfc' ? 'tap' : 'scan'}
        </button>
      </div>
    </div>
  )
}

function Divider() {
  return <span className="hidden h-6 w-px shrink-0 bg-line sm:block" />
}
function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="hidden text-[11px] text-mute 2xl:inline">{label}</span>
      {children}
    </div>
  )
}

export function CustomerView({ onOpenOwner }: { onOpenOwner: () => void }) {
  const { state } = useStore()
  const now = useNow(4000)
  const BTN: Record<string, string> = Object.fromEntries(Object.entries(state.config.buttons).map(([k, v]) => [k, v.label.en]))
  return (
    <div className="mx-auto max-w-[1400px] pb-12 sm:px-6 sm:pt-5">
      <SimulatorBar />
      <div className="mt-0 flex justify-center gap-10 sm:mt-6">
        <aside className="hidden w-[290px] shrink-0 pt-8 xl:block">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold">Customer Hub</div>
          <h2 className="mt-2 text-[22px] font-semibold leading-tight tracking-tight">What opens after a tap or scan</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-mute">No app, no login. The stand on the counter opens this page instantly. Everything inside the phone is clickable.</p>
          <ol className="mt-6 space-y-4">
            {[
              { i: <Smartphone className="h-4 w-4" />, t: 'Tap or scan the stand', d: 'Pick which stand and method in the simulator bar.' },
              { i: <MousePointerClick className="h-4 w-4" />, t: 'Use any button', d: 'Review, pay, Wi-Fi, booking, Instagram, save contact.' },
              { i: <Activity className="h-4 w-4" />, t: 'Watch it sync live', d: 'Every click lands in the Owner Dashboard instantly.' },
            ].map((s, k) => (
              <li key={k} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-card text-gold">{s.i}</span>
                <div>
                  <div className="text-[13px] font-medium">{s.t}</div>
                  <div className="text-[12px] text-mute">{s.d}</div>
                </div>
              </li>
            ))}
          </ol>
        </aside>

        <PhoneFrame>
          <CustomerHub />
        </PhoneFrame>

        <aside className="hidden w-[290px] shrink-0 pt-8 xl:block">
          <div className="flex items-center justify-between">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold">Live tap log</div>
            <span className="text-[11px] text-mute">{state.session} this session</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-card">
            {state.events.length === 0 ? (
              <div className="p-4 text-[12.5px] leading-relaxed text-mute">Tap any button inside the phone. Each tap is logged here and in the Owner Dashboard.</div>
            ) : (
              <ul className="divide-y divide-line">
                {state.events.slice(0, 7).map((e, k) => (
                  <li key={e.id} className={cn('flex items-center gap-2.5 px-3.5 py-2.5 text-[12px]', k === 0 && 'animate-rowflash')}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-ink text-gold">{e.method === 'nfc' ? <Nfc className="h-3.5 w-3.5" /> : <QrCode className="h-3.5 w-3.5" />}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{e.button === 'visit' ? 'Page opened' : BTN[e.button]}</div>
                      <div className="truncate text-[11px] text-mute">{state.stands.find((s) => s.id === e.stand)?.name.en}</div>
                    </div>
                    <span className="shrink-0 text-[10.5px] text-mute">{ago(now - e.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" onClick={onOpenOwner} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 py-2.5 text-[13px] font-medium text-fg transition-colors hover:border-gold/60">
            <LayoutDashboard className="h-4 w-4 text-gold" />
            See it in the Owner Dashboard
            <ArrowRight className="h-4 w-4 text-mute" />
          </button>
        </aside>
      </div>
    </div>
  )
}
