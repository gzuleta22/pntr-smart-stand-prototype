import { useEffect, useState } from 'react'
import { LayoutDashboard, RotateCcw, Smartphone } from 'lucide-react'
import { StoreProvider, totalTaps, useStore } from './state'
import { BrandMark, ToastProvider, cn, useToast } from './ui'
import { CustomerView } from './components/CustomerView'
import { OwnerDashboard, type OwnerTab } from './components/Owner'

type View = 'customer' | 'owner'
const TABS: OwnerTab[] = ['overview', 'mypage', 'reviews', 'stands']

function parseHash(): { view: View; tab: OwnerTab } {
  const h = window.location.hash.replace('#', '')
  const [v, t] = h.split('/')
  const tab = (TABS as string[]).includes(t) ? (t as OwnerTab) : 'overview'
  return { view: v === 'owner' ? 'owner' : 'customer', tab }
}

function Shell() {
  const { state, dispatch } = useStore()
  const push = useToast()
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = (view: View, tab: OwnerTab = route.tab) => {
    const h = view === 'owner' ? '#owner/' + tab : '#customer'
    if (window.location.hash !== h) window.history.replaceState(null, '', h)
    setRoute({ view, tab })
    window.scrollTo({ top: 0 })
  }
  const total = totalTaps(state)

  return (
    <div className="app-bg min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-2 px-3 sm:gap-3 sm:px-6">
          <BrandMark />
          <div className="flex flex-1 justify-center">
            <div className="flex rounded-2xl border border-line bg-card p-1 shadow-[0_0_0_1px_rgba(201,166,92,.06)]" role="tablist" aria-label="View">
              {([
                { id: 'customer' as const, label: 'Customer Hub View', short: 'Customer', icon: <Smartphone className="h-4 w-4" /> },
                { id: 'owner' as const, label: 'Owner Dashboard View', short: 'Owner', icon: <LayoutDashboard className="h-4 w-4" /> },
              ]).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  data-view={v.id}
                  aria-selected={route.view === v.id}
                  onClick={() => go(v.id)}
                  className={cn('inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition-all sm:px-4', route.view === v.id ? 'bg-gold text-ink shadow-[0_6px_20px_-8px_rgba(201,166,92,.8)]' : 'text-mute hover:text-fg')}
                >
                  {v.icon}
                  <span className="md:hidden">{v.short}</span>
                  <span className="hidden md:inline">{v.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2" data-testid="live-pill" title="Shared live state across both views">
            <div className="flex items-center gap-2 rounded-full border border-line bg-card px-2.5 py-1.5 text-[12px] sm:px-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping2 absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="hidden text-mute lg:inline">Live sync</span>
              <span className="font-semibold tabular-nums"><span key={total} className="animate-bump">{total.toLocaleString()}</span></span>
              <span className="hidden text-mute sm:inline">taps</span>
            </div>
            <button
              type="button"
              aria-label="Reset demo"
              title="Reset demo"
              onClick={() => { dispatch({ type: 'reset' }); push('Demo reset to starting data', 'ok') }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1.5 text-[12px] text-mute transition-colors hover:text-fg"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {route.view === 'customer' ? <CustomerView onOpenOwner={() => go('owner', 'overview')} /> : <OwnerDashboard tab={route.tab} setTab={(t) => go('owner', t)} />}
      </main>

      <footer className="border-t border-line py-6 text-center text-[11px] text-mute">
        Interactive prototype · demo business MIAMI FADE CO. · <span className="tracking-[0.2em] text-fg/70">POWERED BY PNTR STUDIO</span>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </StoreProvider>
  )
}
