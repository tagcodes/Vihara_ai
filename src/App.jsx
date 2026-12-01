import { useEffect, useMemo, useState } from 'react'
import { Search, Heart, Bell, Gavel, Clock, MapPin, BedDouble, Bath, Ruler, Calendar, ShieldCheck, Share2, MessageCircle, Check, ChevronRight, ChevronLeft, Users, Eye, AlertTriangle, BookOpen, LayoutDashboard, LogOut, Menu, X, CheckCircle2, XCircle, HelpCircle, TrendingUp, Sparkles, Info, Home as HomeIcon, Filter, PlayCircle, Award, Lock, ArrowRight, UserPlus, Timer } from 'lucide-react'
import { StoreProvider, useStore, fitFor, nextMin } from './store'
import { LISTINGS, STATES, FAQ, PIPE } from './data'
import House from './House'
import { Btn, Badge, Card, Input, Tabs, Face, cx, money, fmtLeft, fmtDate } from './ui'
import { AuthModal, CheckModal, RemindModal, BidModal, PassModal, Verdict } from './modals'
import Finder from './finder'
import { Modal } from './ui'

export default function App() { return <StoreProvider><Shell /></StoreProvider> }

function useRoute() {
  const get = () => (location.hash || '#').slice(1) || 'home'
  const [r, setR] = useState(get)
  useEffect(() => { const f = () => { setR(get()); window.scrollTo(0, 0) }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  return r
}
const go = r => { location.hash = r }

function Shell() {
  const route = useRoute()
  const st = useStore()
  const [modal, setModal] = useState(null) // {kind, listing, ...}
  const [faq, setFaq] = useState(false)
  const open = (kind, listing, extra = {}) => setModal({ kind, listing, ...extra })
  const close = () => setModal(null)
  const needUser = (reason, then) => st.user ? then() : setModal({ kind: 'auth', reason, then })

  let page
  if (route === 'home') page = <HomePage open={open} />
  else if (route.startsWith('homes')) page = <HomesPage key={route} preset={route} open={open} />
  else if (route.startsWith('l-')) page = <ListingPage id={route.slice(2)} open={open} needUser={needUser} setChat={setFaq} />
  else if (route.startsWith('p-')) page = <FriendPage route={route} open={open} />
  else if (route === 'account') page = <AccountPage open={open} needUser={needUser} />
  else if (route === 'learn') page = <LearnPage needUser={needUser} />
  else if (route === 'team') page = <TeamPage />
  else if (route === 'finder') page = <Finder />
  else page = <HomePage open={open} />

  return (
    <div className="min-h-full">
      <Nav route={route} needUser={needUser} />
      <main key={route.split('-')[0]} className="anim-in">{page}</main>
      {route !== 'finder' && <Footer />}
      {route !== 'finder' && <a href="#finder" className="fixed z-40 flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-afg shadow-pop hover:opacity-90" style={{ right: 'max(16px, env(safe-area-inset-right,0px))', bottom: 'calc(16px + env(safe-area-inset-bottom,0px))' }}>
        <MessageCircle size={18} /><span>Talk to me</span></a>}
      <Modal open={faq} onClose={() => setFaq(false)} sub="Quick answers" title="Questions people ask">
        <div>{FAQ.map(([q, a]) => <details key={q} className="group border-b border-line py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">{q}<ChevronRight size={18} className="flex-none transition group-open:rotate-90" /></summary><p className="mt-2 text-sm text-mfg">{a}</p></details>)}</div>
      </Modal>
      <AuthModal open={modal?.kind === 'auth'} reason={modal?.reason} onClose={close} onDone={() => modal?.then && setTimeout(modal.then, 50)} />
      <CheckModal open={modal?.kind === 'check'} listing={modal?.listing} onClose={close} go={go} openRemind={() => modal?.listing && setTimeout(() => open('remind', modal.listing), 50)} />
      <RemindModal open={modal?.kind === 'remind'} listing={modal?.listing} onClose={close} />
      <BidModal open={modal?.kind === 'bid'} listing={modal?.listing && st.listings.find(l => l.id === modal.listing.id)} amount={modal?.amount} onClose={close} go={go} />
      <PassModal open={modal?.kind === 'pass'} listing={modal?.listing} mode={modal?.mode} onClose={close} go={go} />
      <Toasts />
    </div>
  )
}

/* ---------------- chrome ---------------- */
function Logo() {
  return <a href="#" className="flex items-center gap-2.5">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-pfg"><Gavel size={18} /></span>
    <span className="font-display text-xl font-extrabold tracking-tight">Vihara</span>
    <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-mfg">Concept</span>
  </a>
}
function Nav({ route, needUser }) {
  const { user, setUser, saved, notes, readNotes } = useStore()
  const [menu, setMenu] = useState(false); const [bell, setBell] = useState(false)
  const unread = notes.filter(n => !n.read).length
  const links = [['homes', 'Find homes'], ['learn', 'Auction 101'], ['team', 'Team dashboard']]
  return (
    <header className="sticky z-30 border-b border-line bg-card/85 backdrop-blur" style={{ top: 'env(safe-area-inset-top,0px)' }}>
      <div className="gutter mx-auto flex h-16 max-w-7xl items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">{links.map(([k, t]) => <a key={k} href={'#' + k} className={cx('rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted', route.startsWith(k) ? 'text-fg' : 'text-mfg')}>{t}</a>)}</nav>
        <div className="ml-auto flex items-center gap-1">
          <a href="#account" className="relative rounded-lg p-2 hover:bg-muted" aria-label="Saved homes"><Heart size={20} />{saved.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-afg">{saved.length}</span>}</a>
          <div className="relative">
            <button onClick={() => { setBell(!bell); readNotes() }} className="relative rounded-lg p-2 hover:bg-muted" aria-label="Notifications"><Bell size={20} />{unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-bad ring-2 ring-card" />}</button>
            {bell && <div className="anim-in absolute right-0 top-12 w-80 max-w-[calc(100vw-32px)] rounded-2xl border border-line bg-card p-2 shadow-pop">
              <p className="px-3 py-2 text-sm font-semibold">Notifications</p>
              {notes.length === 0 && <p className="px-3 pb-3 text-sm text-mfg">Nothing yet. Set a reminder or place a bid and updates show here.</p>}
              <div className="max-h-80 overflow-y-auto">{notes.map((n, i) => <div key={i} className="rounded-lg px-3 py-2 text-sm hover:bg-muted">{n.text}<div className="text-xs text-mfg">{new Date(n.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div></div>)}</div>
            </div>}
          </div>
          {user ? <a href="#account" className="ml-1 hidden items-center gap-2 rounded-lg py-1 pl-1 pr-3 hover:bg-muted sm:flex"><span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-bold text-afg">{user.name[0]?.toUpperCase()}</span><span className="text-sm font-medium">{user.name}</span></a>
            : <Btn size="sm" className="ml-1 hidden sm:inline-flex" onClick={() => needUser(null, () => { })}>Sign up free</Btn>}
          <button className="rounded-lg p-2 hover:bg-muted md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {menu && <div className="gutter border-t border-line pb-4 md:hidden" onClick={() => setMenu(false)}>
        {[...links, ['account', 'My account']].map(([k, t]) => <a key={k} href={'#' + k} className="block rounded-lg px-3 py-3 font-medium hover:bg-muted">{t}</a>)}
        {!user ? <Btn className="mt-2 w-full" onClick={() => needUser(null, () => { })}>Sign up free</Btn> : <Btn variant="outline" className="mt-2 w-full" onClick={() => setUser(null)}>Sign out</Btn>}
      </div>}
    </header>
  )
}
function Footer() {
  const { reset } = useStore()
  return (
    <footer className="mt-20 border-t border-line bg-card">
      <div className="gutter mx-auto grid max-w-7xl gap-8 py-12 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2"><Logo /><p className="max-w-md text-sm text-mfg">Bank-owned homes, sold by online auction. Five generations of auctioneers, over 125 years of government and defense auctions (from Vihara's own materials).</p>
          <p className="flex items-center gap-2 text-sm font-semibold"><HomeIcon size={16} />Equal Housing Opportunity</p></div>
        <div className="space-y-2 text-sm"><p className="font-semibold">Buy</p><a href="#homes" className="block text-mfg hover:text-fg">Find homes</a><a href="#learn" className="block text-mfg hover:text-fg">Auction 101</a><a href="#account" className="block text-mfg hover:text-fg">My account</a></div>
        <div className="space-y-2 text-sm"><p className="font-semibold">Safety</p><p className="text-mfg">We never ask for money or bank details by email or text.</p><p className="text-mfg">Before wiring money, call the title company on a number you find yourself.</p></div>
      </div>
      <div className="gutter mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-xs text-mfg">
        <p><b>Concept MVP</b> built for a growth case study. Not Vihara's live website. Only the Baltimore home is a real listing; other homes, bids and people are sample data. House pictures are illustrations.</p>
        <button onClick={reset} className="font-semibold underline">Reset demo</button>
      </div>
    </footer>
  )
}
function Toasts() {
  const { toasts } = useStore()
  return <div className="pointer-events-none fixed left-1/2 z-[60] flex w-[min(420px,calc(100vw-32px))] -translate-x-1/2 flex-col gap-2" style={{ top: 'calc(76px + env(safe-area-inset-top,0px))' }}>
    {toasts.map(t => <div key={t.id} className={cx('anim-in pointer-events-auto rounded-xl border bg-card p-4 shadow-pop', t.tone === 'good' ? 'border-good/40' : t.tone === 'bad' ? 'border-bad/50' : 'border-line')}>
      <div className="flex items-center gap-2 text-sm font-semibold">{t.tone === 'good' ? <CheckCircle2 size={16} className="text-good" /> : t.tone === 'bad' ? <AlertTriangle size={16} className="text-bad" /> : <Info size={16} className="text-primary" />}{t.title}</div>
      {t.body && <p className="mt-1 text-sm text-mfg">{t.body}</p>}</div>)}
  </div>
}

/* ---------------- shared bits ---------------- */
function Status({ l, now, big }) {
  const left = (l.status === 'live' ? l.end : l.start) - now
  if (l.status === 'live' && l.end > now) return <Badge tone="live" className={big ? 'text-sm' : ''}><span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />Live · {fmtLeft(l.end - now)} left</Badge>
  if (l.status === 'live') return <Badge tone="glass">Auction ended</Badge>
  return <Badge tone="glass"><Calendar size={12} />{left > 0 && left < 7 * 864e5 ? 'Starts in ' + fmtLeft(left) : fmtDate(l.start, { hour: undefined, minute: undefined }).replace(' ET', '')}</Badge>
}
function FitBadge({ l }) {
  const { profile } = useStore(); const f = fitFor(profile, l)
  if (!f) return null
  return f.v === 'good' ? <Badge tone="good"><CheckCircle2 size={12} />Fits you</Badge> : f.v === 'warn' ? <Badge tone="warn"><AlertTriangle size={12} />Almost fits</Badge> : <Badge tone="bad"><XCircle size={12} />Not for you</Badge>
}
function ListingCard({ l }) {
  const { saved, toggleSave, now, myBids } = useStore()
  const isSaved = saved.includes(l.id)
  return (
    <Card className="group relative overflow-hidden transition hover:-translate-y-0.5 hover:shadow-pop">
      <a href={'#l-' + l.id} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <House style={l.style} pal={l.pal} v={0} className="h-full w-full transition duration-500 group-hover:scale-105" label={`Illustration of ${l.address}`} />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5"><Status l={l} now={now} />{l.real && <Badge tone="glass">Real listing</Badge>}</div>
          <div className="absolute bottom-3 left-3"><Badge tone="glass"><Eye size={12} />{l.watching} watching</Badge></div>
        </div>
        <div className="space-y-2 p-4">
          <div className="flex flex-wrap gap-1.5">{l.cashOnly ? <Badge tone="accent">Cash buyers</Badge> : <Badge tone="primary">Financing may work</Badge>}<FitBadge l={l} />{myBids[l.id] && <Badge tone={l.leader === 'you' ? 'good' : 'bad'}>{l.leader === 'you' ? 'You lead' : 'Outbid'}</Badge>}</div>
          <div><h3 className="truncate text-base font-bold">{l.address}</h3><p className="flex items-center gap-1 text-sm text-mfg"><MapPin size={13} />{l.area || l.city}, {l.state} {l.zip}</p></div>
          <div className="flex gap-4 text-sm text-mfg"><span className="flex items-center gap-1"><BedDouble size={14} />{l.beds} bd</span><span className="flex items-center gap-1"><Bath size={14} />{l.baths} ba</span><span className="flex items-center gap-1"><Ruler size={14} />{l.sqft.toLocaleString()} sqft</span></div>
          <div className="flex items-end justify-between border-t border-line pt-3">
            <div><p className="text-xs text-mfg">{l.bids ? 'Current bid' : 'Starting bid'}</p><p className="tnum text-lg font-bold">{money(l.bid)}</p></div>
            <p className="text-xs text-mfg">{l.bids} bids</p>
          </div>
        </div>
      </a>
      <SaveHeart id={l.id} />
    </Card>
  )
}
function SaveHeart({ id }) {
  const { saved, toggleSave, toast } = useStore(); const on = saved.includes(id)
  return <button onClick={() => { toggleSave(id); toast(on ? 'Removed from saved' : 'Saved', on ? '' : 'Find it any time under My account.') }} aria-label={on ? 'Remove from saved' : 'Save home'}
    className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-slate-800 shadow hover:scale-105"><Heart size={18} className={on ? 'fill-red-500 text-red-500' : ''} /></button>
}

/* ---------------- Home ---------------- */
function HomePage({ open }) {
  const { listings, now, profile } = useStore()
  const [q, setQ] = useState('')
  const live = listings.filter(l => l.status === 'live')
  const soon = listings.filter(l => l.status !== 'live').sort((a, b) => a.start - b.start)
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-card">
        <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'radial-gradient(rgb(var(--fg)) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="gutter relative mx-auto grid max-w-7xl items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-4 rounded-2xl border border-accent/40 bg-accent/10 px-5 py-3">
              <span className="tnum font-display text-6xl font-extrabold leading-none text-accent sm:text-7xl">125+</span>
              <span className="text-sm font-extrabold uppercase leading-tight tracking-wider">Years of auctions<span className="mt-1 block text-xs font-semibold normal-case tracking-normal text-mfg">5 generations of government and defense sales</span></span>
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">Don't fear losing money or making the <span className="text-accent">wrong move.</span></h1>
            <p className="max-w-xl text-lg text-mfg"><b className="text-fg">Vihara is here to help you make a good decision and put your money to the right use.</b> Know if a home fits you before you bid, learn the auction for free, and never bid blind.</p>
            <form onSubmit={e => { e.preventDefault(); go(q.trim() ? 'homes-q-' + q.trim().replace(/[^A-Za-z0-9]+/g, '-') : 'homes') }} className="flex max-w-xl gap-2 rounded-2xl border border-line bg-card p-2 shadow-card">
              <div className="flex min-w-0 flex-1 items-center gap-2 px-2"><Search size={18} className="flex-none text-mfg" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="City, state or ZIP" className="h-10 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-mfg" aria-label="Search by city, state or ZIP" /></div>
              <Btn size="lg" type="submit">Search</Btn>
            </form>
            <a href="#finder" className="flex max-w-xl items-center gap-3 rounded-2xl bg-primary p-4 text-pfg shadow-card hover:opacity-95"><MessageCircle size={22} className="flex-none" /><span className="flex-1"><b className="block">Not sure where to start? Talk to me.</b><span className="text-sm opacity-85">5 quick questions and I'll show you homes that fit, on a map.</span></span><ArrowRight size={20} /></a>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-mfg">
              {['Email-only sign-up', 'No calls unless you ask', 'Free Auction 101'].map(t => <span key={t} className="flex items-center gap-1.5"><Check size={16} className="text-good" />{t}</span>)}
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-line shadow-pop"><House style="row" pal={LISTINGS[0].pal} v={1} className="aspect-[4/3] w-full" label="Illustration of a Baltimore rowhome" /></div>
            <Card className="absolute -bottom-6 left-4 right-4 flex items-center gap-4 p-4 sm:left-auto sm:right-[-12px] sm:w-80">
              <div className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-goodsoft text-good"><CheckCircle2 size={22} /></div>
              <div className="min-w-0"><p className="text-sm font-bold">Can I buy this?</p><p className="text-sm text-mfg">5 taps. No sign-up. Never asks for amounts.</p></div>
            </Card>
          </div>
        </div>
      </section>

      <section className="gutter mx-auto max-w-7xl pt-14">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[[listings.length, 'homes at auction'], [Object.keys(STATES).length, 'states'], ['125+', 'years of auctions'], ['5', 'generations of auctioneers']].map(([n, t]) =>
            <Card key={t} className="p-5"><p className="tnum font-display text-3xl font-extrabold">{n}</p><p className="text-sm text-mfg">{t}</p></Card>)}
        </div>
      </section>

      {live.length > 0 && <section className="gutter mx-auto max-w-7xl pt-14">
        <div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="flex items-center gap-2 text-2xl font-bold"><span className="live-dot h-2.5 w-2.5 rounded-full bg-bad" />Live now</h2><p className="text-mfg">Bidding is open. Watch or join.</p></div><a href="#homes-live" className="flex items-center gap-1 text-sm font-semibold text-primary">See all <ChevronRight size={16} /></a></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{live.map(l => <div key={l.id} className="relative"><ListingCard l={l} /></div>)}</div>
      </section>}

      <section className="gutter mx-auto max-w-7xl pt-14">
        <div className="mb-5 flex items-end justify-between gap-4"><div><h2 className="text-2xl font-bold">Coming up</h2><p className="text-mfg">Look now, learn first, bid when you're ready.</p></div><a href="#homes" className="flex items-center gap-1 text-sm font-semibold text-primary">All homes <ChevronRight size={16} /></a></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{soon.slice(0, 6).map(l => <div key={l.id} className="relative"><ListingCard l={l} /></div>)}</div>
      </section>

      <section className="gutter mx-auto max-w-7xl pt-20">
        <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-semibold uppercase tracking-wider text-accent">How it works</p><h2 className="mt-2 text-3xl font-bold">From "just looking" to the keys, with a person beside you</h2></div>
        <div className="mt-10 grid gap-5 md:grid-cols-4">
          {[[CheckCircle2, 'Check it fits', 'Answer 5 quick questions. Every home then shows if it fits how you pay.'], [BookOpen, 'Learn for free', 'Join Auction 101 with a family auctioneer. Watch one auction live.'], [Gavel, 'Register and bid', 'Email, a few questions, an ID check. Bid from your phone.'], [Award, 'Close with help', 'A named person walks you from winning bid to keys.']].map(([I, t, d], i) =>
            <Card key={t} className="p-6"><div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-soft text-primary"><I size={22} /></span><span className="font-display text-3xl font-extrabold text-line">{i + 1}</span></div><h3 className="mt-4 font-bold">{t}</h3><p className="mt-1 text-sm text-mfg">{d}</p></Card>)}
        </div>
      </section>

      <section className="gutter mx-auto max-w-7xl pt-20">
        <Card className="grid overflow-hidden lg:grid-cols-2">
          <div className="space-y-5 p-8 lg:p-12">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Who's behind the gavel</p>
            <h2 className="text-3xl font-bold">Five generations. Over 125 years of government and defense auctions.</h2>
            <blockquote className="border-l-4 border-accent pl-4 text-lg">"We'd rather you skip a home than bid on one you don't understand."</blockquote>
            <div className="flex items-center gap-3"><Face label="Photo with consent" size={56} /><div><p className="font-semibold">[Family auctioneer name]</p><p className="text-sm text-mfg">Auctioneer, fifth generation</p></div></div>
            <div className="flex flex-wrap gap-3"><Btn onClick={() => go('learn')}><PlayCircle size={18} />Join free Auction 101</Btn><Btn variant="outline" onClick={() => open('check', null)}>{profile ? 'Update my answers' : 'Check what I can buy'}</Btn></div>
          </div>
          <div className="grid content-center gap-3 bg-muted p-8 lg:p-12">
            {[[ShieldCheck, 'The truth box', 'Cash, inspection, occupancy and title said plainly on every home.'], [Lock, 'We never ask for money by email or text', 'If anyone does, it isn\'t us.'], [Users, 'Real, named people', 'The same advisor from first question to closing.'], [Bell, 'Reminders, not pressure', 'No countdown tricks. Email by default. Texts only if you ask.']].map(([I, t, d]) =>
              <div key={t} className="flex gap-3 rounded-xl bg-card p-4"><I size={20} className="mt-0.5 flex-none text-good" /><div><p className="font-semibold">{t}</p><p className="text-sm text-mfg">{d}</p></div></div>)}
          </div>
        </Card>
      </section>
    </>
  )
}

/* ---------------- Search ---------------- */
function HomesPage({ preset, open }) {
  const { listings, profile, addAlert, alerts, toast } = useStore()
  const qp = preset.startsWith('homes-q-') ? preset.slice(8).replace(/-/g, ' ') : ''
  const [q, setQ] = useState(qp)
  const [state, setState] = useState('all'); const [pay, setPay] = useState(preset === 'homes-finance' ? 'fin' : 'all'); const [status, setStatus] = useState(preset === 'homes-live' ? 'live' : 'all')
  const [beds, setBeds] = useState(0); const [fit, setFit] = useState(preset === 'homes-fit'); const [sort, setSort] = useState('soon'); const [email, setEmail] = useState('')
  const [showF, setShowF] = useState(false)
  const res = useMemo(() => {
    let r = listings.filter(l => {
      const t = (l.address + ' ' + l.city + ' ' + l.state + ' ' + STATES[l.state] + ' ' + l.zip).toLowerCase()
      if (q && !q.toLowerCase().split(/[\s,]+/).filter(Boolean).every(w => t.includes(w))) return false
      if (state !== 'all' && l.state !== state) return false
      if (pay === 'cash' && !l.cashOnly) return false
      if (pay === 'fin' && l.cashOnly) return false
      if (status === 'live' && l.status !== 'live') return false
      if (status === 'upcoming' && l.status === 'live') return false
      if (beds && l.beds < beds) return false
      if (fit && profile && fitFor(profile, l).v === 'bad') return false
      return true
    })
    const s = { soon: (a, b) => (a.status === 'live' ? a.end : a.start) - (b.status === 'live' ? b.end : b.start), low: (a, b) => a.bid - b.bid, high: (a, b) => b.bid - a.bid, new: (a, b) => b.year - a.year }[sort]
    return r.sort(s)
  }, [listings, q, state, pay, status, beds, fit, sort, profile])
  const Sel = ({ label, value, onChange, opts }) => <label className="block space-y-1.5"><span className="text-xs font-semibold uppercase tracking-wider text-mfg">{label}</span>
    <select value={value} onChange={e => onChange(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm">{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  const filters = <div className="space-y-5">
    <Sel label="State" value={state} onChange={setState} opts={[['all', 'All states'], ...Object.entries(STATES)]} />
    <Sel label="How you pay" value={pay} onChange={setPay} opts={[['all', 'Any'], ['cash', 'Cash buyers'], ['fin', 'Financing may work']]} />
    <Sel label="Auction" value={status} onChange={setStatus} opts={[['all', 'Live and upcoming'], ['live', 'Live now'], ['upcoming', 'Upcoming']]} />
    <div className="space-y-1.5"><span className="text-xs font-semibold uppercase tracking-wider text-mfg">Bedrooms</span><div className="flex gap-1">{[0, 2, 3, 4].map(b => <button key={b} onClick={() => setBeds(b)} className={cx('h-9 flex-1 rounded-lg border text-sm font-semibold', beds === b ? 'border-primary bg-primary text-pfg' : 'border-line')}>{b ? b + '+' : 'Any'}</button>)}</div></div>
    <div className="rounded-xl border border-line p-4">
      <label className="flex cursor-pointer items-center justify-between gap-3"><span className="text-sm font-semibold">Only homes I can buy</span><input type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" checked={fit} disabled={!profile} onChange={e => setFit(e.target.checked)} /></label>
      <p className="mt-1 text-xs text-mfg">{profile ? 'Based on your 5 answers.' : 'Answer 5 quick questions first.'}</p>
      {!profile && <Btn size="sm" variant="outline" className="mt-3 w-full" onClick={() => open('check', null)}>Check what I can buy</Btn>}
    </div>
  </div>
  return (
    <div className="gutter mx-auto max-w-7xl py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold">Homes at auction</h1><p className="text-mfg">{res.length} {res.length === 1 ? 'home' : 'homes'}{q ? ` matching "${q}"` : ''}</p></div>
        <div className="flex w-full gap-2 sm:w-auto">
          <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-card px-3 sm:w-72"><Search size={16} className="text-mfg" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="City, state or ZIP" className="w-full min-w-0 bg-transparent text-sm outline-none" aria-label="Search" /></div>
          <select value={sort} onChange={e => setSort(e.target.value)} className="h-10 rounded-lg border border-line bg-card px-2 text-sm" aria-label="Sort"><option value="soon">Ending soonest</option><option value="low">Lowest bid</option><option value="high">Highest bid</option><option value="new">Newest built</option></select>
          <Btn variant="outline" className="lg:hidden" onClick={() => setShowF(!showF)} aria-label="Filters"><Filter size={16} /></Btn>
        </div>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className={cx('lg:block', showF ? 'block' : 'hidden')}><Card className="p-5 lg:sticky lg:top-24">{filters}</Card></aside>
        <div className="min-w-0">
          {res.length > 0 ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{res.map(l => <div key={l.id} className="relative"><ListingCard l={l} /></div>)}</div> :
            <Card className="mx-auto max-w-xl p-8 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-soft text-primary"><Bell size={26} /></div>
              <h2 className="mt-4 text-2xl font-bold">No homes {q ? `in ${q}` : 'match'} yet</h2>
              <p className="mt-2 text-mfg">Banks send us new homes every week. Get an email the day one {q ? `in ${q} ` : ''}is listed. Email only, stop any time.</p>
              {alerts.includes(q || 'filters') ? <p className="mt-5 flex items-center justify-center gap-2 font-semibold text-good"><CheckCircle2 size={18} />Alert set. We'll email you.</p> :
                <form onSubmit={e => { e.preventDefault(); addAlert(q || 'filters'); toast('Alert set', `We'll email ${email} when a home ${q ? 'in ' + q + ' ' : ''}is listed. (Demo)`, 'good') }} className="mt-5 flex flex-col gap-2 sm:flex-row"><Input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" /><Btn type="submit">Alert me</Btn></form>}
              <button onClick={() => { setQ(''); setState('all'); setPay('all'); setStatus('all'); setBeds(0); setFit(false) }} className="mt-4 text-sm font-semibold text-primary">Clear search and see all homes</button>
            </Card>}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Listing ---------------- */
function ListingPage({ id, open, needUser, setChat }) {
  const { listings, now, profile, saved, toggleSave, reminders, registered, myBids, toast } = useStore()
  const l = listings.find(x => x.id === id)
  const [img, setImg] = useState(0); const [tab, setTab] = useState('truth')
  const [amt, setAmt] = useState('')
  useEffect(() => { setImg(0); setTab('truth') }, [id])
  if (!l) return <div className="gutter mx-auto max-w-7xl py-20 text-center"><h1 className="text-2xl font-bold">Home not found</h1><a href="#homes" className="text-primary">Back to homes</a></div>
  const isLive = l.status === 'live' && l.end > now, ended = l.status === 'live' && l.end <= now
  const min = nextMin(l), fit = fitFor(profile, l)
  const bidVal = Number(String(amt).replace(/[^0-9]/g, '')) || min
  const doBid = v => {
    if (v < min) { toast('Bid too low', `The next bid must be at least ${money(min)}.`, 'bad'); return }
    needUser('Create a free account to bid', () => open('bid', l, { amount: v }))
  }
  const left = (isLive ? l.end : l.start) - now
  const photos = [0, 1, 2, 3, 4]
  return (
    <div className="gutter mx-auto max-w-7xl py-6">
      <nav className="mb-4 flex items-center gap-1 text-sm text-mfg"><a href="#homes" className="flex items-center gap-1 hover:text-fg"><ChevronLeft size={16} />Homes</a><span>/</span><span>{STATES[l.state]}</span><span>/</span><span className="truncate text-fg">{l.city}</span></nav>
      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-2xl border border-line">
          <House style={l.style} pal={l.pal} v={img} className="aspect-[16/10] w-full" label={`Illustration ${img + 1} of ${l.address}`} />
          <div className="absolute left-3 top-3 flex gap-1.5"><Status l={l} now={now} big />{l.real && <Badge tone="glass">Real listing · facts checked 28 Nov 2026</Badge>}</div>
          <div className="absolute bottom-3 right-3"><Badge tone="glass">{img + 1} / {l.photos} photos</Badge></div>
          <button onClick={() => setImg((img + 4) % 5)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-800 shadow" aria-label="Previous photo"><ChevronLeft size={20} /></button>
          <button onClick={() => setImg((img + 1) % 5)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-800 shadow" aria-label="Next photo"><ChevronRight size={20} /></button>
        </div>
        <div className="grid grid-cols-4 gap-3 md:grid-cols-2">
          {photos.slice(1).map(p => <button key={p} onClick={() => setImg(p)} className={cx('overflow-hidden rounded-xl border-2', img === p ? 'border-accent' : 'border-transparent')} aria-label={`Show picture ${p + 1}`}><House style={l.style} pal={l.pal} v={p} className="aspect-[4/3] h-full w-full" /></button>)}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-8">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">{l.cashOnly ? <Badge tone="accent">Best for cash buyers</Badge> : <Badge tone="primary">Financing may work</Badge>}<Badge>Bank-owned (REO)</Badge><Badge>Sold as-is</Badge><FitBadge l={l} /></div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{l.address}</h1>
            <p className="flex items-center gap-1.5 text-mfg"><MapPin size={16} />{l.area || l.city}, {l.state} {l.zip}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[[BedDouble, l.beds, 'Bedrooms'], [Bath, l.baths, 'Bathrooms'], [Ruler, l.sqft.toLocaleString(), 'Sq ft'], [HomeIcon, l.year, 'Built']].map(([I, v, t]) =>
                <div key={t} className="rounded-xl border border-line bg-card p-3"><I size={18} className="text-mfg" /><p className="tnum mt-1 text-lg font-bold">{v}</p><p className="text-xs text-mfg">{t}</p></div>)}
            </div>
          </div>

          {fit ? <div className={cx('rounded-2xl p-5', fit.v === 'good' ? 'bg-goodsoft' : fit.v === 'warn' ? 'bg-warnsoft' : 'bg-badsoft')}>
            <div className="flex flex-wrap items-center justify-between gap-3"><p className={cx('flex items-center gap-2 font-bold', fit.v === 'good' ? 'text-good' : fit.v === 'warn' ? 'text-warn' : 'text-bad')}>{fit.v === 'good' ? <CheckCircle2 size={20} /> : fit.v === 'warn' ? <AlertTriangle size={20} /> : <XCircle size={20} />}{fit.v === 'good' ? 'This home fits how you buy' : fit.v === 'warn' ? 'Almost a fit: a few things to sort' : "This home isn't right for you"}</p>
              <button className="text-sm font-semibold underline" onClick={() => open('check', l)}>Change answers</button></div>
            {[...fit.why, ...fit.todo].length > 0 && <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">{[...fit.why, ...fit.todo].map(t => <li key={t}>{t}</li>)}</ul>}
          </div> :
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-dashed border-accent/50 bg-accent/5 p-5 sm:flex-row sm:items-center">
              <div><p className="font-bold">Can I buy this?</p><p className="text-sm text-mfg">5 quick taps. No sign-up. We never ask how much money you have.</p></div>
              <Btn variant="accent" onClick={() => open('check', l)}>Check in 5 taps</Btn></div>}

          <div>
            <Tabs tabs={[['truth', 'Truth box'], ['about', 'About'], ['terms', 'Auction terms'], ['nearby', 'Nearby sales']]} value={tab} onChange={setTab} />
            <Card className="mt-4 overflow-hidden">
              {tab === 'truth' && <div>
                <div className="flex items-center justify-between gap-3 border-b border-line bg-accent/10 px-5 py-3"><p className="font-semibold">What you should know before you bid</p><Badge tone="accent">Read this first</Badge></div>
                <dl className="divide-y divide-line">
                  {[['How you pay', l.cashOnly ? <><b>Cash buyers.</b> No inspection and {l.closeDays} days to close, so most normal mortgages won't work.</> : <><b>Financing may work.</b> {l.closeDays} days to close. Talk to your lender before you register.</>],
                  ['Seeing inside', l.inspection], ['Condition', `Sold as-is. Built in ${l.year}. Heating: ${l.heating}.`],
                  ['Anyone living there?', l.occupancy === 'Not stated' ? <>Not stated. <button className="font-semibold text-primary underline" onClick={() => setChat(true)}>Ask us</button> and we'll say what we know.</> : l.occupancy],
                  ['Title', 'No promise on title. Get a title search and talk to a real estate attorney first.'], ['After you win', `${l.closeDays} days to pay after the seller signs. A named person helps you to closing.`]].map(([k, v]) =>
                    <div key={k} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[180px_minmax(0,1fr)]"><dt className="text-sm font-semibold">{k}</dt><dd className="text-sm text-mfg">{v}</dd></div>)}
                </dl></div>}
              {tab === 'about' && <div className="space-y-4 p-5"><p className="leading-relaxed">{l.blurb}</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">{[['Type', l.type], ['Stories', l.stories], ['Lot', l.lot], ['Heating', l.heating], ['Occupancy', l.occupancy], ['Photos', l.photos]].map(([k, v]) => <div key={k}><span className="text-mfg">{k}: </span><b>{v}</b></div>)}</div></div>}
              {tab === 'terms' && <div className="space-y-3 p-5 text-sm">
                {[['Auction window', `${fmtDate(l.start)} to ${fmtDate(l.end, { weekday: undefined, month: undefined, day: undefined })}`], ['Bid steps', l.bid < 100000 ? '$1,000' : '$2,500'], ['No sniping', 'A bid in the last 2 minutes adds 2 more minutes.'], ['Seller', 'The bank may accept, counter or reject the top bid.'], ['Buyer\'s premium', 'Added on top of the winning bid. Shown in full before you bid.'], ['Closing', `${l.closeDays} days after the seller signs.`]].map(([k, v]) => <div key={k} className="flex flex-col justify-between gap-1 border-b border-line pb-3 last:border-0 sm:flex-row"><span className="font-semibold">{k}</span><span className="text-mfg sm:text-right">{v}</span></div>)}
              </div>}
              {tab === 'nearby' && <div className="p-5"><p className="mb-3 text-sm text-mfg">From public records, added by our team. Sample numbers in this demo.</p>
                <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm"><thead><tr className="text-left text-xs uppercase tracking-wider text-mfg"><th className="pb-2">Address</th><th className="pb-2">Sold</th><th className="pb-2">Beds</th><th className="pb-2 text-right">Price</th></tr></thead>
                  <tbody className="divide-y divide-line">{[1, 2, 3].map(i => <tr key={i}><td className="py-2.5">{100 * i + 17} block, same area</td><td>{['Sep', 'Aug', 'Jun'][i - 1]} 2026</td><td>{l.beds + (i === 2 ? 1 : 0)}</td><td className="tnum text-right font-semibold">{money(l.startBid * (1.6 + i * .25))}</td></tr>)}</tbody></table></div></div>}
            </Card>
          </div>

          <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
            <Face label="Photo with consent" size={64} />
            <div className="flex-1"><p className="font-bold">[Family auctioneer name] runs this sale</p><p className="text-sm text-mfg">Five generations of auctioneers. Over 125 years of government and defense auctions.</p></div>
            <Btn variant="outline" onClick={() => go('learn')}><PlayCircle size={16} />Auction 101</Btn>
          </Card>
        </div>

        {/* bid panel */}
        <div>
          <div className="space-y-4 lg:sticky lg:top-24">
            <Card className="overflow-hidden">
              <div className={cx('px-5 py-3 text-sm font-semibold', isLive ? 'bg-bad text-white' : 'bg-primary text-pfg')}>
                <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2">{isLive ? <><span className="live-dot h-2 w-2 rounded-full bg-white" />Live auction</> : ended ? 'Auction ended' : <><Calendar size={16} />Online auction</>}</span><span className="tnum flex items-center gap-1"><Timer size={15} />{ended ? 'Closed' : fmtLeft(left)}</span></div>
              </div>
              <div className="space-y-4 p-5">
                <div className="flex items-end justify-between"><div><p className="text-sm text-mfg">{l.bids ? 'Current bid' : 'Starting bid'}</p><p className="tnum font-display text-4xl font-extrabold">{money(l.bid)}</p></div><div className="text-right text-sm text-mfg"><p className="tnum">{l.bids} bids</p><p className="tnum">{l.watching} watching</p></div></div>
                {l.extended && isLive && <p className="rounded-lg bg-warnsoft px-3 py-2 text-xs font-semibold text-warn">Late bid: 2 minutes added so nobody gets sniped.</p>}
                {myBids[l.id] && <p className={cx('rounded-lg px-3 py-2 text-sm font-semibold', l.leader === 'you' ? 'bg-goodsoft text-good' : 'bg-badsoft text-bad')}>{l.leader === 'you' ? (ended ? '🎉 You won! A named person will email you the next steps.' : "You're the highest bidder") : `You've been outbid. Your bid: ${money(myBids[l.id])}`}</p>}
                {isLive && <>
                  <div className="grid grid-cols-3 gap-2">{[min, min + (l.bid < 1e5 ? 1000 : 2500), min + (l.bid < 1e5 ? 4000 : 10000)].map(v => <button key={v} onClick={() => setAmt(String(v))} className={cx('tnum rounded-lg border py-2 text-sm font-semibold', bidVal === v ? 'border-accent bg-accent/10' : 'border-line hover:bg-muted')}>{money(v)}</button>)}</div>
                  <div className="flex gap-2"><div className="flex h-12 min-w-0 flex-1 items-center rounded-lg border border-line bg-card px-3"><span className="text-mfg">$</span><input inputMode="numeric" value={amt} onChange={e => setAmt(e.target.value)} placeholder={min.toLocaleString()} className="tnum w-full min-w-0 bg-transparent px-1 text-lg font-semibold outline-none" aria-label="Your bid" /></div>
                    <Btn size="lg" variant="accent" onClick={() => doBid(bidVal)}><Gavel size={18} />Bid</Btn></div>
                  <p className="text-xs text-mfg">Next bid at least {money(min)}. {registered[l.id] ? `You're bidder #${registered[l.id]}.` : 'You will register in 3 short steps first.'}</p>
                </>}
                {!isLive && !ended && <>
                  <p className="text-sm"><b>{fmtDate(l.start)}</b><br /><span className="text-mfg">Bid from your phone or laptop.</span></p>
                  <Btn className="w-full" size="lg" onClick={() => needUser('Create a free account to register', () => open('bid', l, { amount: l.startBid }))}>{registered[l.id] ? <><CheckCircle2 size={18} />Registered · #{registered[l.id]}</> : 'Register to bid'}</Btn>
                </>}
                <div className="grid grid-cols-2 gap-2">
                  <Btn variant="outline" onClick={() => open('remind', l)}><Bell size={16} />{reminders[l.id] ? 'Reminders on' : 'Remind me'}</Btn>
                  <Btn variant="outline" onClick={() => { toggleSave(l.id); toast(saved.includes(l.id) ? 'Removed from saved' : 'Saved to My account') }}><Heart size={16} className={saved.includes(l.id) ? 'fill-red-500 text-red-500' : ''} />{saved.includes(l.id) ? 'Saved' : 'Save'}</Btn>
                </div>
              </div>
              {l.history.length > 0 && <div className="border-t border-line px-5 py-4"><p className="mb-2 text-sm font-semibold">Bid history</p>
                <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">{l.history.slice(0, 8).map((h, i) => <li key={h.t + h.who} className={cx('flex justify-between rounded-md px-2 py-1', i === 0 && 'flash', h.me && 'font-semibold text-good')}><span>{h.who}</span><span className="tnum">{money(h.amt)}</span></li>)}</ul></div>}
            </Card>
            <Card className="p-5">
              <p className="text-sm font-semibold">Not for you? Pass it on.</p>
              <p className="mt-1 text-sm text-mfg">Send it from your own phone or email. You get nothing for it; they get a free deal sheet.</p>
              <div className="mt-3 grid grid-cols-2 gap-2"><Btn variant="outline" size="sm" onClick={() => open('pass', l, { mode: 'investor' })}><Share2 size={15} />Pass it on</Btn><Btn variant="outline" size="sm" onClick={() => open('pass', l, { mode: 'partner' })}><UserPlus size={15} />My partner</Btn></div>
            </Card>
            <Card className="flex items-center gap-3 p-5">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-soft text-primary"><HelpCircle size={22} /></span><div className="min-w-0 flex-1"><p className="font-semibold">Got questions?</p><p className="text-xs text-mfg">Plain answers on cash, inspection, title</p></div>
              <Btn size="sm" variant="outline" onClick={() => setChat(true)}><HelpCircle size={15} />FAQ</Btn>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Friend landing ---------------- */
function FriendPage({ route, open }) {
  const { listings, toast } = useStore()
  const parts = route.slice(2)
  const l = listings.find(x => parts.startsWith(x.id)) || listings[0]
  const sender = decodeURIComponent(parts.slice(l.id.length + 1)) || 'Alex'
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false)
  return (
    <div className="gutter mx-auto max-w-3xl space-y-8 py-8">
      <div className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-pfg"><span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-accent text-lg font-bold text-afg">{sender[0]?.toUpperCase()}</span><div><p><b>{sender}</b> passed this home to you.</p><p className="text-sm opacity-80">"Not for me, but I thought of you."</p></div></div>
      <div className="space-y-3"><h1 className="text-3xl font-extrabold sm:text-4xl">Never bid blind. Here's what to know before this home goes to auction.</h1>
        <p className="text-lg text-mfg">A bank-owned {l.type.toLowerCase()} in {l.city}, sold by online auction on {fmtDate(l.start)}. {l.cashOnly ? 'Best for cash buyers.' : 'Financing may work.'}</p></div>
      <Card className="overflow-hidden"><House style={l.style} pal={l.pal} v={0} className="aspect-[16/8] w-full" />
        <div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><p className="font-bold">{l.address}, {l.city}, {l.state}</p><p className="text-sm text-mfg">{l.beds} bed · {l.baths} bath · {l.sqft.toLocaleString()} sq ft · built {l.year} · sold as-is</p></div><a href={'#l-' + l.id} className="flex items-center gap-1 text-sm font-semibold text-primary">Full listing <ArrowRight size={15} /></a></div></Card>
      <Card className="p-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Free, no strings</p>
        <h2 className="mt-1 text-2xl font-bold">Get the one-page deal sheet</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">{['How much cash it really takes, all in', 'A repair range, from photos and age', 'The sale date and steps after you win', 'What nearby homes sold for'].map(t => <p key={t} className="flex gap-2 text-sm"><CheckCircle2 size={16} className="mt-0.5 flex-none text-good" />{t}</p>)}</div>
        {sent ? <p className="mt-5 flex items-center gap-2 rounded-xl bg-goodsoft p-4 font-semibold text-good"><CheckCircle2 size={18} />On its way to {email}. (Demo: nothing was sent.)</p> :
          <form onSubmit={e => { e.preventDefault(); setSent(true); toast('Deal sheet on its way', '(Demo)', 'good') }} className="mt-5 flex flex-col gap-2 sm:flex-row"><Input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" className="h-12" /><Btn size="lg" type="submit">Send me the deal sheet</Btn></form>}
        <p className="mt-2 text-xs text-mfg">Email only. No phone number. No calls unless you ask.</p>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-goodsoft p-5"><p className="font-bold text-good">Good fit if</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>you're buying with cash</li><li>you're OK with repairs</li><li>you can close within {l.closeDays} days</li></ul></div>
        <div className="rounded-2xl bg-warnsoft p-5"><p className="font-bold text-warn">Not a fit if</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>you need a regular mortgage</li><li>you want to see inside first</li></ul><a href="#homes" className="mt-2 inline-block text-sm font-semibold underline">That's fine. See other homes</a></div>
      </div>
      <Btn variant="outline" className="w-full" onClick={() => open('check', l)}>Not sure? Check if you can buy it in 5 taps</Btn>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="space-y-3 p-5"><div className="flex items-center gap-3"><Face label="Photo with consent" size={52} /><div><p className="font-semibold">[Family auctioneer name]</p><p className="text-xs text-mfg">Auctioneer, fifth generation</p></div></div><p className="text-sm">"My family has run auctions for five generations: over 125 years of government and defense sales. We'd rather you skip a home than bid on one you don't understand."</p></Card>
        <Card className="space-y-3 p-5"><div className="flex items-center gap-3"><Face label="Photo with consent" size={52} /><div><p className="font-semibold">[Buyer advisor name]</p><p className="text-xs text-mfg">Your contact for questions</p></div></div><p className="text-sm">Same person from your first question to closing. Calls only when you ask.</p></Card>
      </div>
      <div className="rounded-2xl border-l-4 border-good bg-goodsoft p-4 text-sm"><b>Why did {sender} send this?</b> They saw a home that didn't suit them and thought of you. They get nothing for it, not now and not if you buy. You get the same free help as everyone.</div>
      <div><h2 className="mb-2 text-xl font-bold">Questions people ask</h2>{FAQ.map(([q, a]) => <details key={q} className="group border-b border-line py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">{q}<ChevronRight size={18} className="flex-none transition group-open:rotate-90" /></summary><p className="mt-2 text-sm text-mfg">{a}</p></details>)}</div>
      <div className="rounded-2xl border border-bad/40 bg-badsoft p-4 text-sm"><b>Wire safety:</b> before you ever send money for a home, call the title company on a number you find yourself. If anyone asks you to wire money by email or text, it isn't us.</div>
    </div>
  )
}

/* ---------------- Account ---------------- */
function AccountPage({ open, needUser }) {
  const { user, setUser, saved, listings, reminders, registered, myBids, profile, classSeat, checklist } = useStore()
  const [tab, setTab] = useState('saved')
  if (!user) return <div className="gutter mx-auto max-w-md py-20 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-soft text-primary"><Heart size={26} /></div><h1 className="mt-4 text-2xl font-bold">Your homes, reminders and bids</h1><p className="mt-2 text-mfg">Create a free account with just your email. No phone number.</p><Btn className="mt-5" size="lg" onClick={() => needUser(null, () => { })}>Sign up free</Btn></div>
  const sv = listings.filter(l => saved.includes(l.id)), rm = listings.filter(l => reminders[l.id]), bd = listings.filter(l => myBids[l.id] || registered[l.id])
  const done = Object.values(checklist).filter(Boolean).length
  const Grid = ({ items, empty }) => items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(l => <div key={l.id} className="relative"><ListingCard l={l} /></div>)}</div> : <Card className="p-10 text-center text-mfg">{empty} <a href="#homes" className="font-semibold text-primary">Browse homes</a></Card>
  return (
    <div className="gutter mx-auto max-w-7xl py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-2xl font-bold text-afg">{user.name[0]?.toUpperCase()}</span><div><h1 className="text-2xl font-bold">Hi, {user.name}</h1><p className="text-sm text-mfg">{user.email}</p></div></div>
        <Btn variant="outline" onClick={() => setUser(null)}><LogOut size={16} />Sign out</Btn>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5"><p className="text-sm text-mfg">Saved homes</p><p className="tnum text-3xl font-bold">{sv.length}</p></Card>
        <Card className="p-5"><p className="text-sm text-mfg">Reminders</p><p className="tnum text-3xl font-bold">{rm.length}</p></Card>
        <Card className="p-5"><p className="text-sm text-mfg">Can I buy? answers</p><p className="mt-1 font-semibold">{profile ? <span className="text-good">Saved</span> : <button className="text-primary underline" onClick={() => open('check', null)}>Answer 5 taps</button>}</p></Card>
        <Card className="p-5"><p className="text-sm text-mfg">Auction 101</p><p className="mt-1 font-semibold">{classSeat ? <span className="text-good">Seat saved</span> : <a href="#learn" className="text-primary underline">Join free</a>} · {done}/7 checklist</p></Card>
      </div>
      <Tabs className="mt-8 max-w-md" tabs={[['saved', 'Saved'], ['bids', 'Bids'], ['rem', 'Reminders']]} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'saved' && <Grid items={sv} empty="No saved homes yet." />}
        {tab === 'bids' && <Grid items={bd} empty="You haven't registered or bid yet." />}
        {tab === 'rem' && <Grid items={rm} empty="No reminders yet." />}
      </div>
    </div>
  )
}

/* ---------------- Learn ---------------- */
const LESSONS = [
  ['How a bank-owned auction runs', '4 min', 'Banks take homes back when loans aren\'t repaid. We list them, buyers bid online, and the bank accepts, counters or rejects the top bid.'],
  ['Why most of these homes need cash', '3 min', 'No inspection, sold as-is, and about 30 days to close. Most lenders won\'t lend on a home nobody can inspect.'],
  ['Working out your real total', '5 min', 'Winning bid + buyer\'s premium + closing costs + repairs + holding costs. Know this number before you bid.'],
  ['When to walk away', '3 min', 'Set your top number before the auction starts and stick to it. Skipping a home is a good decision, not a loss.'],
]
const CL = ['I know how I\'ll pay: cash, partners or a private lender', 'I\'ve worked out my real total beyond the winning bid', 'I\'ve read the repair range and I\'m OK with it', 'I\'ve ordered a title search, or talked to an attorney', 'I can close within 30 days of winning', 'I\'ve watched one live auction', 'I never wire money from instructions in an email or text']
function LearnPage({ needUser }) {
  const { classSeat, setClassSeat, lessons, setLessons, checklist, setChecklist, toast, notify } = useStore()
  const done = Object.values(checklist).filter(Boolean).length, ld = Object.values(lessons).filter(Boolean).length
  return (
    <>
      <section className="border-b border-line bg-card"><div className="gutter mx-auto grid max-w-7xl items-center gap-10 py-12 lg:grid-cols-2">
        <div className="space-y-5"><Badge tone="accent">Free for everyone</Badge><h1 className="text-4xl font-extrabold sm:text-5xl">Auction 101</h1><p className="text-lg text-mfg">Learn how it works before you bid a dollar. A live online class with a family auctioneer, then watch a real auction together.</p>
          <div className="flex flex-wrap gap-3">{classSeat ? <Btn variant="good" size="lg"><CheckCircle2 size={18} />Seat saved · Thu 7 PM ET</Btn> : <Btn size="lg" onClick={() => needUser('Save your free seat', () => { setClassSeat(true); notify('Auction 101 seat saved: Thursday, 7 PM ET'); toast('Seat saved', 'Link and recording come by email. (Demo)', 'good') })}>Save my free seat</Btn>}<Btn size="lg" variant="outline" onClick={() => toast('Watch-along added', 'Next live auction, explained as it happens. (Demo)', 'good')}><PlayCircle size={18} />Add live watch-along</Btn></div>
          <p className="text-sm text-mfg">Email only. Nobody calls you.</p></div>
        <Card className="p-6"><div className="flex items-center gap-4"><Face label="Photo with consent" size={64} /><div><p className="font-bold">[Family auctioneer name]</p><p className="text-sm text-mfg">Hosts every class · fifth generation</p></div></div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">{[['45 min', 'live class'], ['Thu', '7 PM ET'], ['Q&A', 'ask anything']].map(([a, b]) => <div key={b} className="rounded-xl bg-muted p-3"><p className="font-bold">{a}</p><p className="text-xs text-mfg">{b}</p></div>)}</div></Card>
      </div></section>
      <section className="gutter mx-auto grid max-w-7xl gap-8 py-12 lg:grid-cols-2">
        <div><div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold">Short lessons</h2><span className="tnum text-sm text-mfg">{ld}/{LESSONS.length} done</span></div>
          <div className="space-y-3">{LESSONS.map(([t, m, b], i) => <details key={t} className="group rounded-2xl border border-line bg-card p-5" onToggle={e => e.currentTarget.open && setLessons({ ...lessons, [i]: true })}>
            <summary className="flex cursor-pointer list-none items-center gap-3"><span className={cx('grid h-9 w-9 flex-none place-items-center rounded-full text-sm font-bold', lessons[i] ? 'bg-goodsoft text-good' : 'bg-muted')}>{lessons[i] ? <Check size={16} /> : i + 1}</span><span className="flex-1 font-semibold">{t}</span><span className="text-xs text-mfg">{m}</span></summary>
            <p className="mt-3 pl-12 text-sm text-mfg">{b}</p></details>)}</div></div>
        <div><div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold">First-auction checklist</h2><span className="tnum text-sm text-mfg">{done}/7</span></div>
          <Card className="p-5"><div className="mb-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-good transition-all" style={{ width: done / 7 * 100 + '%' }} /></div>
            <div className="space-y-1">{CL.map((t, i) => <label key={i} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-muted"><input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-[rgb(var(--good))]" checked={!!checklist[i]} onChange={e => setChecklist({ ...checklist, [i]: e.target.checked })} /><span className={cx('text-sm', checklist[i] && 'text-mfg line-through')}>{t}</span></label>)}</div>
            {done === 7 && <p className="mt-4 rounded-xl bg-goodsoft p-3 text-sm font-semibold text-good">You're ready to bid with your eyes open.</p>}</Card></div>
      </section>
      <section className="gutter mx-auto max-w-7xl"><h2 className="mb-4 text-2xl font-bold">Auction words, in plain English</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['REO', 'The bank took the home back and now sells it.'], ['As-is', 'You get the home exactly as it is. No repairs, no take-backs.'], ['Reserve', 'The lowest price the seller will accept.'], ['Buyer\'s premium', 'An extra charge on top of the winning bid.'], ['Title search', 'Checks for old debts or claims on the home.'], ['Closing', 'The day the money is paid and the home is yours.']].map(([k, v]) => <Card key={k} className="p-5"><p className="font-bold text-accent">{k}</p><p className="mt-1 text-sm text-mfg">{v}</p></Card>)}</div></section>
    </>
  )
}

/* ---------------- Team dashboard ---------------- */
function TeamPage() {
  const { listings, profile, passes, myBids, registered } = useStore()
  const youReady = profile && (profile.pay === 'cash' || profile.pay === 'private') && (profile.ready === 'now' || profile.ready === '30')
  const auctions = listings.slice().sort((a, b) => a.start - b.start).slice(0, 7).map((l, i) => ({ l, n: [3, 2, 1, 4, 2, 3, 1][i] + (youReady && registered[l.id] ? 1 : 0) }))
  const max = 5
  const avg = (auctions.reduce((s, a) => s + a.n, 0) / auctions.length).toFixed(1)
  const kpi = [['Cash-ready bidders / auction', avg, 'target 2+', TrendingUp], ['Cash-ready this week', 14 + (youReady ? 1 : 0), '+5 vs last week', Users], ['Homes passed on', 23 + passes, 'k-factor 0.13', Share2], ['Auctions under 2', auctions.filter(a => a.n < 2).length, 'need attention', AlertTriangle]]
  const sources = [['Pass it on', 31], ['Auction 101', 24], ['Attorney / CPA partners', 18], ['Facebook ad', 15], ['Send to partner', 8], ['Search', 4]]
  return (
    <div className="gutter mx-auto max-w-7xl py-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><Badge tone="primary"><LayoutDashboard size={12} />Team view</Badge><h1 className="mt-2 text-3xl font-bold">Growth dashboard</h1><p className="text-mfg">One number matters: cash-ready bidders per auction. Sample data, with your demo actions added live.</p></div><Badge>Week of 30 Nov</Badge></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{kpi.map(([t, v, s, I]) => <Card key={t} className="p-5"><div className="flex items-center justify-between text-sm text-mfg">{t}<I size={16} /></div><p className="tnum mt-2 font-display text-3xl font-extrabold">{v}</p><p className="text-xs text-mfg">{s}</p></Card>)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="min-w-0 p-6"><h2 className="font-bold">Cash-ready bidders per upcoming auction</h2><p className="text-sm text-mfg">Dashed line = 2 bidders, the minimum for a healthy sale.</p>
          <div className="relative mt-6 flex h-56 items-end gap-3">
            <div className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-accent" style={{ bottom: `${2 / max * 100}%` }}><span className="absolute -top-5 right-0 text-xs font-semibold text-accent">target 2</span></div>
            {[1, 2, 3, 4].map(g => <div key={g} className="pointer-events-none absolute inset-x-0 border-t border-line/60" style={{ bottom: `${g / max * 100}%` }} />)}
            {auctions.map(({ l, n }) => <div key={l.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"><span className="tnum text-xs font-semibold">{n}</span><div className={cx('w-full max-w-12 rounded-t-md transition-all', n < 2 ? 'bg-bad/70' : 'bg-primary')} style={{ height: `${n / max * 100}%` }} /></div>)}
          </div>
          <div className="mt-2 flex gap-3">{auctions.map(({ l }) => <span key={l.id} className="min-w-0 flex-1 truncate text-center text-[11px] text-mfg">{l.city}</span>)}</div>
        </Card>
        <Card className="p-6"><h2 className="font-bold">Where cash-ready bidders come from</h2><p className="text-sm text-mfg">Share of this month's cash-ready bidders.</p>
          <div className="mt-5 space-y-3">{sources.map(([s, p]) => <div key={s}><div className="mb-1 flex justify-between text-sm"><span>{s}</span><span className="tnum font-semibold">{p}%</span></div><div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-accent" style={{ width: p / 31 * 100 + '%' }} /></div></div>)}</div></Card>
      </div>
      <Card className="mt-6 overflow-hidden"><div className="flex items-center justify-between p-6 pb-3"><h2 className="font-bold">Bidder pipeline</h2><span className="text-xs text-mfg">Example rows</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead><tr className="border-y border-line bg-muted text-left text-xs uppercase tracking-wider text-mfg">{['Buyer', 'Came from', 'Home', 'Stage', 'Cash ready', 'Next step'].map(h => <th key={h} className="px-6 py-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {profile && <tr className="bg-goodsoft/60"><td className="px-6 py-3 font-semibold">You (demo)</td><td className="px-6 py-3">"Can I buy this?"</td><td className="px-6 py-3">{Object.keys(registered)[0] ? listings.find(l => l.id === Object.keys(registered)[0]).city : '-'}</td><td className="px-6 py-3"><Badge tone={youReady ? 'good' : 'warn'}>{youReady ? 'Cash-ready' : 'Learning'}</Badge></td><td className="px-6 py-3">{{ now: 'Now', '30': '30 days', later: 'Later', unsure: 'Not sure' }[profile.ready] || '-'}</td><td className="px-6 py-3">Reminders, deal sheet. Call only if asked</td></tr>}
            {PIPE.map(p => <tr key={p.name}><td className="px-6 py-3 font-medium">{p.name}</td><td className="px-6 py-3">{p.src}</td><td className="px-6 py-3">{p.home}</td><td className="px-6 py-3"><Badge tone={p.stage === 'Cash-ready' ? 'good' : p.stage === 'Registered' ? 'primary' : p.stage === 'Good drop' ? 'muted' : 'warn'}>{p.stage}</Badge></td><td className="px-6 py-3">{p.when}</td><td className="px-6 py-3 text-mfg">{p.next}</td></tr>)}
          </tbody></table></div></Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6"><h2 className="font-bold">"Pass it on" loop this week</h2>
          <div className="mt-5 grid grid-cols-4 gap-2 text-center">{[['Passed', 23 + passes], ['Opened', 16 + Math.min(passes, 3)], ['Deal sheets', 9], ['Cash-ready', 3]].map(([t, v], i) => <div key={t} className="rounded-xl bg-muted p-3"><p className="tnum font-display text-2xl font-extrabold">{v}</p><p className="text-xs text-mfg">{t}</p></div>)}</div>
          <p className="mt-4 text-xs text-mfg">Counting only. Nobody is rewarded for passing a home on (RESPA).</p></Card>
        <Card className="p-6"><h2 className="font-bold">Good drops vs bad drops</h2>
          <div className="mt-4 space-y-3 text-sm"><p className="flex gap-2"><Badge tone="good">Good</Badge>Loan buyers who leave after "Can I buy this?" get alerts. The salesperson's time goes to people who can buy.</p><p className="flex gap-2"><Badge tone="bad">Bad</Badge>Cash buyers who leave out of fear: is the site real, is the deal safe. Truth box, real faces and Auction 101 fight this.</p></div></Card>
      </div>
    </div>
  )
}
