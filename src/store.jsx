import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { LISTINGS as BASE } from './data'
import { NYC } from './ny'
const LISTINGS = [...BASE, ...NYC]

const KEY = 'vihara-mvp-v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { } }

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const NAMES = ['Bidder 4127', 'Bidder 2290', 'Bidder 3318', 'Bidder 1876', 'Bidder 5502', 'Bidder 2741']
const step = bid => bid < 100000 ? 1000 : 2500
export const nextMin = l => l.bids === 0 ? l.startBid : l.bid + step(l.bid)

// What fits this buyer, from their "Can I buy this?" answers
export function fitFor(profile, l) {
  if (!profile) return null
  const why = [], todo = []
  if (profile.pay === 'mortgage' && l.cashOnly) why.push('A regular mortgage usually will not work here: no inspection and only ' + l.closeDays + ' days to close.')
  if (profile.inside === 'yes' && !/Interior/.test(l.inspection)) why.push('You cannot see inside this home before the sale.')
  if (profile.repair === 'none' && l.year < 1990) why.push(`This ${l.year} home is sold as-is and will likely need repairs.`)
  if (why.length) return { v: 'bad', why, todo }
  if (profile.pay === 'unsure') todo.push('Decide how you would pay. The free Auction 101 class covers cash, partners and private lenders.')
  if (profile.pay === 'mortgage') todo.push('Financing may work here. Talk to your lender before you register.')
  if (profile.ready === 'later' || profile.ready === 'unsure') todo.push(`Get your money ready to close within ${l.closeDays} days of winning.`)
  if (profile.repair === 'some' && l.year < 1990) todo.push('Check the repair range on the deal sheet first.')
  const first = profile.exp === 'no' ? ['First auction? Join the free Auction 101 class and watch one live first.'] : []
  return { v: todo.length ? 'warn' : 'good', why, todo: [...todo, ...first] }
}

export function StoreProvider({ children }) {
  const init = load()
  const [user, setUser] = useState(init.user || null)
  const [saved, setSaved] = useState(init.saved || [])
  const [reminders, setReminders] = useState(init.reminders || {})
  const [registered, setRegistered] = useState(init.registered || {})
  const [profile, setProfile] = useState(init.profile || null)
  const [checklist, setChecklist] = useState(init.checklist || {})
  const [lessons, setLessons] = useState(init.lessons || {})
  const [classSeat, setClassSeat] = useState(init.classSeat || false)
  const [passes, setPasses] = useState(init.passes || 0)
  const [alerts, setAlerts] = useState(init.alerts || [])
  const [notes, setNotes] = useState(init.notes || [])
  const [listings, setListings] = useState(() => LISTINGS.map(l => ({ ...l, history: seedHistory(l) })))
  const [myBids, setMyBids] = useState({}) // id -> my top amount (session only)
  const [toasts, setToasts] = useState([])
  const [now, setNow] = useState(Date.now())
  const ref = useRef({}); ref.current = { listings, myBids, user }

  useEffect(() => save({ user, saved, reminders, registered, profile, checklist, lessons, classSeat, passes, alerts, notes }),
    [user, saved, reminders, registered, profile, checklist, lessons, classSeat, passes, alerts, notes])

  const toast = useCallback((title, body, tone = 'default') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(t => [...t, { id, title, body, tone }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 5000)
  }, [])
  const notify = useCallback((text) => setNotes(n => [{ text, t: Date.now(), read: false }, ...n].slice(0, 20)), [])

  // clock
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i) }, [])

  // other bidders on live auctions
  useEffect(() => {
    let to
    const tick = () => {
      const { listings, myBids } = ref.current
      const live = listings.filter(l => l.status === 'live' && l.end > Date.now())
      if (live.length) {
        const l = live[Math.floor(Math.random() * live.length)]
        const amt = nextMin(l) + (Math.random() < .3 ? step(l.bid) : 0)
        const who = NAMES[Math.floor(Math.random() * NAMES.length)]
        const wasMine = l.leader === 'you'
        setListings(ls => ls.map(x => x.id !== l.id ? x : extend({ ...x, bid: amt, bids: x.bids + 1, leader: who, history: [{ who, amt, t: Date.now() }, ...x.history].slice(0, 30), watching: x.watching + (Math.random() < .5 ? 1 : 0) })))
        if (wasMine) { toast("You've been outbid", `${l.address}: someone bid ${'$' + amt.toLocaleString()}. Bid again or let it go.`, 'bad'); notify(`Outbid on ${l.address} at $${amt.toLocaleString()}`) }
      }
      to = setTimeout(tick, 9000 + Math.random() * 9000)
    }
    to = setTimeout(tick, 7000)
    return () => clearTimeout(to)
  }, [toast, notify])

  const placeBid = (id, amt) => {
    setListings(ls => ls.map(x => x.id !== id ? x : extend({ ...x, bid: amt, bids: x.bids + 1, leader: 'you', history: [{ who: 'You', amt, t: Date.now(), me: true }, ...x.history].slice(0, 30) })))
    setMyBids(m => ({ ...m, [id]: amt }))
    notify(`You bid $${amt.toLocaleString()} on ${LISTINGS.find(l => l.id === id).address}`)
  }

  const value = {
    user, setUser, saved, toggleSave: id => setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]),
    reminders, setReminder: (id, r) => setReminders(m => ({ ...m, [id]: r })), registered, register: (id, paddle) => setRegistered(m => ({ ...m, [id]: paddle })),
    profile, setProfile, checklist, setChecklist, lessons, setLessons, classSeat, setClassSeat, passes, addPass: () => setPasses(p => p + 1),
    alerts, addAlert: a => setAlerts(x => x.includes(a) ? x : [...x, a]), notes, notify, readNotes: () => setNotes(n => n.map(x => ({ ...x, read: true }))),
    listings, myBids, placeBid, toasts, toast, now,
    reset: () => { try { localStorage.removeItem(KEY) } catch { } location.hash = ''; location.reload() },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

function extend(l) { // anti-sniping: bids in the last 2 minutes add 2 minutes
  if (l.end - Date.now() < 120e3) return { ...l, end: l.end + 120e3, extended: true }
  return l
}

function seedHistory(l) {
  if (!l.bids) return []
  const h = []; let a = l.bid; const t = Date.now()
  for (let i = 0; i < Math.min(l.bids, 8); i++) { h.push({ who: NAMES[(i * 3 + l.bids) % NAMES.length], amt: a, t: t - (i + 1) * 7 * 60e3 }); a -= step(a) }
  return h
}
