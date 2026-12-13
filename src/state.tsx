import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react'

export type ButtonId = 'review' | 'pay' | 'wifi' | 'book' | 'instagram' | 'contact'
export type Tod = 'morning' | 'afternoon' | 'evening'
export type Method = 'nfc' | 'qr'
export type Lang = 'en' | 'es'
export interface ButtonCfg { enabled: boolean; label: { en: string; es: string }; url: string }
export interface Stand { id: string; name: { en: string; es: string }; staff: string; status: 'active' | 'shipping'; taps: number; reviews: number }
export interface TapEvent { id: number; at: number; stand: string; method: Method; button: ButtonId | 'visit' }
export interface Config {
  buttons: Record<ButtonId, ButtonCfg>
  order: ButtonId[]
  accent: string
  autoDetect: boolean
  routing: Record<Tod, ButtonId>
  alerts: { whatsapp: boolean; email: boolean }
}
export interface Sim { stand: string; method: Method; tod: Tod; lang: Lang }
export interface State {
  v: number
  config: Config
  stands: Stand[]
  method: Record<Method, number>
  buttons: Record<ButtonId, number>
  newReviews: number
  session: number
  events: TapEvent[]
  sim: Sim
}

const VERSION = 1
const KEY = 'pntr-smart-stand-demo-v1'
export const BUTTON_IDS: ButtonId[] = ['review', 'pay', 'wifi', 'book', 'instagram', 'contact']
export const TODS: Tod[] = ['morning', 'afternoon', 'evening']

export function detectLang(): Lang {
  try { return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en' } catch { return 'en' }
}

export function initialState(): State {
  return {
    v: VERSION,
    config: {
      buttons: {
        review: { enabled: true, label: { en: 'Leave a Google Review', es: 'Déjanos una reseña en Google' }, url: 'https://g.page/r/miami-fade-co/review' },
        pay: { enabled: true, label: { en: 'Pay Us', es: 'Páganos' }, url: '' },
        wifi: { enabled: true, label: { en: 'Guest Wi-Fi', es: 'Wi-Fi para invitados' }, url: '' },
        book: { enabled: true, label: { en: 'Book Next Cut', es: 'Reserva tu próximo corte' }, url: 'https://miamifadeco.com/book' },
        instagram: { enabled: true, label: { en: 'Instagram', es: 'Instagram' }, url: 'https://instagram.com/miamifadeco' },
        contact: { enabled: true, label: { en: '1-Tap Save Contact', es: 'Guardar contacto en 1 toque' }, url: '' },
      },
      order: [...BUTTON_IDS],
      accent: '#C9A65C',
      autoDetect: true,
      routing: { morning: 'book', afternoon: 'pay', evening: 'review' },
      alerts: { whatsapp: true, email: false },
    },
    stands: [
      { id: 'front', name: { en: 'Front Counter', es: 'Mostrador' }, staff: 'Shop', status: 'active', taps: 412, reviews: 9 },
      { id: 'carlos', name: { en: 'Chair 1 – Carlos', es: 'Silla 1 – Carlos' }, staff: 'Carlos', status: 'active', taps: 356, reviews: 12 },
      { id: 'maria', name: { en: 'Chair 2 – Maria', es: 'Silla 2 – María' }, staff: 'Maria', status: 'active', taps: 298, reviews: 7 },
    ],
    method: { nfc: 702, qr: 364 },
    buttons: { review: 388, pay: 241, wifi: 176, book: 152, instagram: 71, contact: 38 },
    newReviews: 23,
    session: 0,
    events: [],
    sim: { stand: 'carlos', method: 'nfc', tod: 'evening', lang: detectLang() },
  }
}

export type Action =
  | { type: 'log'; button: ButtonId | 'visit' }
  | { type: 'sim'; patch: Partial<Sim> }
  | { type: 'config'; patch: Partial<Config> }
  | { type: 'button'; id: ButtonId; patch: Partial<ButtonCfg> }
  | { type: 'label'; id: ButtonId; lang: Lang; value: string }
  | { type: 'move'; id: ButtonId; dir: -1 | 1 }
  | { type: 'route'; tod: Tod; id: ButtonId }
  | { type: 'alerts'; patch: Partial<Config['alerts']> }
  | { type: 'addStands'; staff: string; qty: number }
  | { type: 'reset' }
  | { type: 'hydrate'; state: State }

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'log': {
      const isReview = a.button === 'review'
      const now = Date.now()
      const ev: TapEvent = { id: now + Math.random(), at: now, stand: s.sim.stand, method: s.sim.method, button: a.button }
      const method = { ...s.method }
      method[s.sim.method] += 1
      const buttons = { ...s.buttons }
      if (a.button !== 'visit') buttons[a.button] += 1
      return {
        ...s,
        stands: s.stands.map((st) => (st.id === s.sim.stand ? { ...st, taps: st.taps + 1, reviews: st.reviews + (isReview ? 1 : 0) } : st)),
        method,
        buttons,
        newReviews: s.newReviews + (isReview ? 1 : 0),
        session: s.session + 1,
        events: [ev, ...s.events].slice(0, 40),
      }
    }
    case 'sim':
      return { ...s, sim: { ...s.sim, ...a.patch } }
    case 'config':
      return { ...s, config: { ...s.config, ...a.patch } }
    case 'button':
      return { ...s, config: { ...s.config, buttons: { ...s.config.buttons, [a.id]: { ...s.config.buttons[a.id], ...a.patch } } } }
    case 'label': {
      const b = s.config.buttons[a.id]
      return { ...s, config: { ...s.config, buttons: { ...s.config.buttons, [a.id]: { ...b, label: { ...b.label, [a.lang]: a.value } } } } }
    }
    case 'move': {
      const o = [...s.config.order]
      const i = o.indexOf(a.id)
      const j = i + a.dir
      if (i < 0 || j < 0 || j >= o.length) return s
      const tmp = o[i]
      o[i] = o[j]
      o[j] = tmp
      return { ...s, config: { ...s.config, order: o } }
    }
    case 'route':
      return { ...s, config: { ...s.config, routing: { ...s.config.routing, [a.tod]: a.id } } }
    case 'alerts':
      return { ...s, config: { ...s.config, alerts: { ...s.config.alerts, ...a.patch } } }
    case 'addStands': {
      const added: Stand[] = []
      let chairs = s.stands.filter((x) => x.id !== 'front').length
      for (let k = 0; k < a.qty; k++) {
        chairs += 1
        const staff = (a.staff.trim() || 'New Barber') + (a.qty > 1 ? ' ' + (k + 1) : '')
        added.push({ id: 'stand-' + Date.now() + '-' + k, name: { en: 'Chair ' + chairs + ' – ' + staff, es: 'Silla ' + chairs + ' – ' + staff }, staff, status: 'shipping', taps: 0, reviews: 0 })
      }
      return { ...s, stands: [...s.stands, ...added] }
    }
    case 'reset': {
      const fresh = initialState()
      return fresh
    }
    case 'hydrate':
      return a.state
  }
}

const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null)

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw) as State
      if (p && p.v === VERSION) return p
    }
  } catch {
    /* ignore */
  }
  return initialState()
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try { dispatch({ type: 'hydrate', state: JSON.parse(e.newValue) as State }) } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('StoreProvider missing')
  return c
}

export const totalTaps = (s: State) => s.stands.reduce((n, x) => n + x.taps, 0)
export function topButton(s: State): ButtonId {
  return BUTTON_IDS.reduce<ButtonId>((best, id) => (s.buttons[id] > s.buttons[best] ? id : best), 'review')
}
export function standName(s: State, id: string, lang: Lang = 'en') {
  return s.stands.find((x) => x.id === id)?.name[lang] ?? id
}
