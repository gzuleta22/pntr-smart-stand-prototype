import type { ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { BIZ } from '../data'
import { cn } from '../ui'

export function PhoneFrame({ children, url = BIZ.slug, framedOnMobile = false }: { children: ReactNode; url?: string; framedOnMobile?: boolean }) {
  const sm = framedOnMobile ? '' : 'sm:'
  return (
    <div className={cn('relative', framedOnMobile ? 'w-auto' : 'w-full sm:w-auto')}>
      <div
        className={cn(
          'relative mx-auto overflow-hidden',
          framedOnMobile
            ? 'h-[700px] w-[352px] rounded-[52px] border border-[#2c2c34] bg-[#050506] p-[10px] shadow-[0_40px_120px_-30px_rgba(0,0,0,.95),0_0_0_1px_rgba(201,166,92,.14)]'
            : 'h-[calc(100dvh-210px)] min-h-[600px] w-full bg-ink sm:h-[700px] sm:w-[352px] sm:rounded-[52px] sm:border sm:border-[#2c2c34] sm:bg-[#050506] sm:p-[10px] sm:shadow-[0_40px_120px_-30px_rgba(0,0,0,.95),0_0_0_1px_rgba(201,166,92,.14)]',
        )}
      >
        <div className={cn('relative flex h-full flex-col overflow-hidden bg-ink', sm + 'rounded-[42px]')}>
          <div className={cn('relative hidden h-11 shrink-0 items-center justify-between px-7 pt-1 text-[12.5px] font-semibold text-fg', sm + 'flex')}>
            <span>9:41</span>
            <div className="absolute left-1/2 top-2.5 h-[27px] w-[98px] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/5" />
            <span className="flex items-center gap-1.5">
              <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden="true"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
              <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden="true"><path d="M7.5 2.2c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.4 9.4 0 0 0 7.5.6 9.4 9.4 0 0 0 .9 3.2L2 4.3a7.8 7.8 0 0 1 5.5-2.1Zm0 3.2c1.2 0 2.4.5 3.2 1.3l1.1-1.1a6.2 6.2 0 0 0-8.6 0l1.1 1.1c.8-.8 2-1.3 3.2-1.3Zm0 3.1c-.5 0-.9.2-1.2.5l1.2 1.2 1.2-1.2c-.3-.3-.7-.5-1.2-.5Z" /></svg>
              <svg width="25" height="12" viewBox="0 0 25 12" fill="none" aria-hidden="true"><rect x=".5" y=".5" width="21" height="11" rx="3.5" stroke="currentColor" strokeOpacity=".4" /><rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" /><path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" fill="currentColor" fillOpacity=".4" /></svg>
            </span>
          </div>
          <div className={cn('shrink-0 px-3 pb-2 pt-2', sm + 'pt-0')}>
            <div className="flex items-center justify-center gap-1.5 rounded-xl border border-line bg-card py-1.5 text-[12px] text-mute">
              <Lock className="h-3 w-3 text-gold/80" />
              <span className="text-fg/90">{url}</span>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">{children}</div>
          <div className={cn('relative hidden h-5 shrink-0', sm + 'block')}>
            <div className="absolute bottom-1.5 left-1/2 h-[4px] w-28 -translate-x-1/2 rounded-full bg-white/70" />
          </div>
        </div>
      </div>
      <div className={cn('pointer-events-none absolute -bottom-4 left-1/2 hidden h-px w-56 -translate-x-1/2 gold-hairline', sm + 'block')} />
    </div>
  )
}
