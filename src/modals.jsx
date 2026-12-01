import { useState, useEffect, useRef } from 'react'
import { Modal, Btn, Input, Badge, Tabs, money, fmtDate, cx, Face } from './ui'
import { useStore, fitFor, nextMin } from './store'
import { FAQ } from './data'
import { CheckCircle2, AlertTriangle, XCircle, Mail, Smartphone, ShieldCheck, Gavel, Send, MessageCircle, X, Copy, Bell, Lock } from 'lucide-react'

/* ---------- Sign up (email only) ---------- */
export function AuthModal({ open, onClose, onDone, reason }) {
  const { setUser, toast } = useStore()
  const [email, setEmail] = useState(''); const [name, setName] = useState('')
  const submit = e => {
    e.preventDefault()
    const u = { email, name: name || email.split('@')[0] }
    setUser(u); toast('Welcome to Vihara', 'Your account is ready. Demo only: nothing was sent.', 'good'); onClose(); onDone && onDone(u)
  }
  return (
    <Modal open={open} onClose={onClose} sub="Free account" title={reason || 'Create your free account'}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5"><span className="text-sm font-medium">First name</span><Input value={name} onChange={e => setName(e.target.value)} placeholder="Alex" /></label>
          <label className="space-y-1.5"><span className="text-sm font-medium">Email</span><Input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        </div>
        <ul className="grid gap-2 rounded-xl bg-muted p-4 text-sm">
          {['Email only. No phone number needed.', 'Nobody calls you unless you ask.', 'Save homes, get reminders, register to bid.', 'We never ask for money or bank details by email or text.'].map(t =>
            <li key={t} className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 flex-none text-good" />{t}</li>)}
        </ul>
        <Btn className="w-full" size="lg" type="submit">Create account</Btn>
        <p className="text-center text-xs text-mfg">Concept demo. Your email stays in this browser only.</p>
      </form>
    </Modal>
  )
}

/* ---------- Can I buy this? ---------- */
const Q = [
  { k: 'pay', q: 'How would you pay for a home?', o: [['cash', 'Cash', 'My own money, or with partners'], ['private', 'Cash plus a private or hard-money lender', 'A short-term investor loan'], ['mortgage', 'A regular mortgage', 'A bank home loan'], ['unsure', 'Not sure yet', "That's fine, we'll help you work it out"]] },
  { k: 'ready', q: 'When could your money be ready?', o: [['now', 'Now', 'It is ready today'], ['30', 'Within 30 days', 'In time to close'], ['later', 'Later than 30 days', ''], ['unsure', 'Not sure', '']] },
  { k: 'repair', q: 'How do you feel about repairs?', o: [['big', 'Big repairs are fine', "I'll fix it up"], ['some', 'Some repairs are OK', 'Paint, floors, small things'], ['none', 'I want move-in ready', '']] },
  { k: 'inside', q: 'Do you need to see inside before you buy?', o: [['no', 'No, photos and records are enough', ''], ['yes', 'Yes, I need to see inside', '']] },
  { k: 'exp', q: 'Have you bought at an auction before?', o: [['yes', 'Yes', ''], ['no', 'No, this would be my first', '']] },
]
export function CheckModal({ open, onClose, listing, go, openRemind }) {
  const { setProfile, profile } = useStore()
  const [i, setI] = useState(0); const [a, setA] = useState({})
  useEffect(() => { if (open) { setI(0); setA({}) } }, [open])
  const done = i >= Q.length
  const res = done && listing ? fitFor(a, listing) : null
  const pick = v => { const n = { ...a, [Q[i].k]: v }; setA(n); if (i + 1 >= Q.length) setProfile(n); setI(i + 1) }
  return (
    <Modal open={open} onClose={onClose} sub={done ? 'Your answer' : `Can I buy this? · ${i + 1} of ${Q.length}`} title={done ? (listing ? listing.address : 'Saved') : Q[i].q}>
      {!done && <div className="space-y-4">
        <div className="flex gap-1.5">{Q.map((_, k) => <div key={k} className={cx('h-1.5 flex-1 rounded-full', k <= i ? 'bg-accent' : 'bg-line')} />)}</div>
        <div className="grid gap-2">{Q[i].o.map(([v, t, s]) =>
          <button key={v} onClick={() => pick(v)} className="rounded-xl border border-line p-4 text-left transition hover:border-accent hover:bg-accent/5">
            <div className="font-semibold">{t}</div>{s && <div className="text-sm text-mfg">{s}</div>}</button>)}</div>
        <div className="flex items-center justify-between text-xs text-mfg">
          {i > 0 ? <button className="font-semibold text-fg" onClick={() => setI(i - 1)}>← Back</button> : <span />}
          <span className="flex items-center gap-1"><Lock size={12} /> No sign-up. Never asks amounts or bank details.</span>
        </div>
      </div>}
      {done && res && <Verdict res={res} listing={listing} onClose={onClose} go={go} openRemind={openRemind} redo={() => { setI(0); setA({}) }} />}
      {done && !listing && <p>Saved. Every home now shows if it fits you.</p>}
    </Modal>
  )
}
export function Verdict({ res, listing, onClose, go, openRemind, redo }) {
  const map = { good: ['bg-goodsoft text-good', CheckCircle2, 'Yes, this home fits how you buy.'], warn: ['bg-warnsoft text-warn', AlertTriangle, 'Almost. Sort these first.'], bad: ['bg-badsoft text-bad', XCircle, "This one isn't right for you, and that's OK."] }
  const [cls, Icon, head] = map[res.v]
  return (
    <div className="space-y-4">
      <div className={cx('rounded-xl p-4', cls.split(' ')[0])}>
        <div className={cx('flex items-center gap-2 text-lg font-bold', cls.split(' ')[1])}><Icon size={22} />{head}</div>
        {res.v === 'good' && <p className="mt-1 text-sm">You can pay the way this home needs, you are OK with its condition, and you can close in {listing.closeDays} days.</p>}
        {[...res.why, ...res.todo].length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-fg">{[...res.why, ...res.todo].map(t => <li key={t}>{t}</li>)}</ul>}
        {res.v === 'bad' && <p className="mt-2 text-sm text-fg">Better to know now than after you bid. Never bid blind.</p>}
      </div>
      <div className="grid gap-2">
        {res.v !== 'bad' && <Btn onClick={() => { onClose(); openRemind && openRemind() }}>Remind me before the auction</Btn>}
        {res.v === 'bad' && <Btn onClick={() => { onClose(); go('homes-fit') }}>Show homes that fit me</Btn>}
        {res.v === 'warn' && <Btn variant="outline" onClick={() => { onClose(); go('learn') }}>Join the free Auction 101 class</Btn>}
        <button onClick={redo} className="text-sm font-semibold text-mfg hover:text-fg">Change my answers</button>
      </div>
    </div>
  )
}

/* ---------- Reminders ---------- */
export function RemindModal({ open, onClose, listing }) {
  const { setReminder, reminders, toast, notify, user } = useStore()
  const cur = listing && reminders[listing.id]
  const [r, setR] = useState({ d3: true, d1: true, h1: true, text: false, phone: '', outbid: false, email: '' })
  useEffect(() => { if (open) setR(cur || { d3: true, d1: true, h1: true, text: false, phone: '', outbid: false, email: user?.email || '' }) }, [open])
  if (!listing) return null
  const at = off => fmtDate(listing.start - off, { weekday: 'short' })
  const rows = [['d3', '3 days before', at(3 * 864e5)], ['d1', '1 day before', at(864e5)], ['h1', '1 hour before', at(36e5)]]
  return (
    <Modal open={open} onClose={onClose} sub="Auction reminders" title="Never miss the start">
      <div className="space-y-4">
        <p className="text-sm text-mfg">{listing.address} · {fmtDate(listing.start)}. Email by default. Texts only if you tick the box.</p>
        <div className="divide-y divide-line rounded-xl border border-line">
          {rows.map(([k, t, w]) => <label key={k} className="flex cursor-pointer items-center justify-between gap-3 p-3">
            <span><span className="font-medium">{t}</span><span className="block text-xs text-mfg tnum">{w}</span></span>
            <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" checked={r[k]} onChange={e => setR({ ...r, [k]: e.target.checked })} /></label>)}
        </div>
        {!user && <label className="block space-y-1.5"><span className="text-sm font-medium">Email</span><Input type="email" value={r.email} onChange={e => setR({ ...r, email: e.target.value })} placeholder="you@example.com" /></label>}
        <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" checked={r.text} onChange={e => setR({ ...r, text: e.target.checked })} />Also text me auction reminders</label>
        {r.text && <Input type="tel" placeholder="(555) 555-0123" value={r.phone} onChange={e => setR({ ...r, phone: e.target.value })} aria-label="Mobile number" />}
        <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" checked={r.outbid} onChange={e => setR({ ...r, outbid: e.target.checked })} /><span>Call me if I'm outbid on auction day <span className="text-mfg">(only because you ticked this)</span></span></label>
        <Btn className="w-full" size="lg" onClick={() => { setReminder(listing.id, r); notify(`Reminders set for ${listing.address}`); toast('Reminders set', `We'll remind you before ${fmtDate(listing.start)}. (Demo)`, 'good'); onClose() }}><Bell size={16} />Set my reminders</Btn>
      </div>
    </Modal>
  )
}

/* ---------- Register to bid + place bid ---------- */
export function BidModal({ open, onClose, listing, amount, go }) {
  const { registered, register, placeBid, toast, profile, setProfile } = useStore()
  const isReg = listing && registered[listing.id]
  const [stage, setStage] = useState(0); const [pay, setPay] = useState(profile?.pay || ''); const [agree, setAgree] = useState([false, false, false, false])
  useEffect(() => { if (open) { setStage(isReg ? 3 : 0); setAgree([false, false, false, false]) } }, [open])
  if (!listing) return null
  const blocked = pay === 'mortgage' && listing.cashOnly
  const terms = [`I understand it is sold as-is, with ${listing.inspection.toLowerCase()}.`, `I can pay in full within ${listing.closeDays} days of winning.`, 'A buyer\'s premium is added on top of my winning bid.', 'Winning is a commitment. Backing out can cost me money.']
  return (
    <Modal open={open} onClose={onClose} sub={stage < 3 ? `Register to bid · step ${stage + 1} of 3` : 'Confirm your bid'} title={stage < 3 ? listing.address : money(amount)}>
      {stage === 0 && <div className="space-y-4">
        <p className="font-semibold">How will you pay if you win?</p>
        <div className="grid gap-2">{[['cash', 'Cash'], ['private', 'Cash plus a private lender'], ['mortgage', 'A regular mortgage']].map(([v, t]) =>
          <button key={v} onClick={() => setPay(v)} className={cx('rounded-xl border p-3 text-left font-medium', pay === v ? 'border-accent bg-accent/10' : 'border-line')}>{t}</button>)}</div>
        {blocked && <div className="rounded-xl bg-warnsoft p-4 text-sm"><b className="text-warn">This home needs cash.</b> A regular mortgage usually won't work here. Talk to your lender first, or look at homes marked "Financing may work".<div className="mt-3"><Btn size="sm" variant="outline" onClick={() => { onClose(); go('homes-finance') }}>Show homes where financing may work</Btn></div></div>}
        <Btn className="w-full" disabled={!pay || blocked} onClick={() => { setProfile({ ...(profile || {}), pay }); setStage(1) }}>Continue</Btn>
      </div>}
      {stage === 1 && <div className="space-y-3">
        <p className="font-semibold">Read and tick each one</p>
        {terms.map((t, k) => <label key={k} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" checked={agree[k]} onChange={e => setAgree(agree.map((x, j) => j === k ? e.target.checked : x))} />{t}</label>)}
        <div className="flex gap-2"><Btn variant="outline" onClick={() => setStage(0)}>Back</Btn><Btn className="flex-1" disabled={agree.includes(false)} onClick={() => setStage(2)}>Continue</Btn></div>
      </div>}
      {stage === 2 && <div className="space-y-4">
        <div className="rounded-xl bg-muted p-4 text-sm"><div className="flex items-center gap-2 font-semibold"><ShieldCheck size={18} className="text-good" />Identity check</div><p className="mt-1 text-mfg">In the real product, a quick ID check happens here, inside the site. We never ask for money or bank details by email or text.</p></div>
        <Btn className="w-full" size="lg" onClick={() => { const p = 2000 + Math.floor(Math.random() * 7000); register(listing.id, p); toast("You're registered to bid", `Your bidder number is #${p}.`, 'good'); setStage(3) }}>Finish registration</Btn>
      </div>}
      {stage === 3 && <div className="space-y-4">
        <div className="rounded-xl border border-line p-4 text-sm">
          <div className="flex justify-between"><span className="text-mfg">Your bid</span><b className="tnum">{money(amount)}</b></div>
          <div className="mt-1 flex justify-between"><span className="text-mfg">Bidder number</span><b className="tnum">#{registered[listing.id]}</b></div>
          <div className="mt-1 flex justify-between"><span className="text-mfg">Closing</span><b>{listing.closeDays} days after the seller signs</b></div>
        </div>
        <p className="text-xs text-mfg">A buyer's premium is added to the winning bid. Bids are final. Demo: no real bid is placed.</p>
        <Btn className="w-full" size="lg" variant="accent" onClick={() => { placeBid(listing.id, amount); toast("You're the highest bidder", `${money(amount)} on ${listing.address}`, 'good'); onClose() }}><Gavel size={18} />Place bid {money(amount)}</Btn>
      </div>}
    </Modal>
  )
}

/* ---------- Pass it on / Send to partner ---------- */
export function PassModal({ open, onClose, listing, mode = 'investor', go }) {
  const { user, addPass, toast } = useStore()
  const [tab, setTab] = useState('text'); const [me, setMe] = useState(''); const [fr, setFr] = useState('Sam'); const [txt, setTxt] = useState(''); const [edited, setEdited] = useState(false)
  useEffect(() => { if (open) { setTab('text'); setEdited(false); setMe(user?.name || 'Alex') } }, [open])
  const inv = mode === 'investor'
  const sms = l => inv ? `Hi ${fr}, saw a bank-owned ${l.city} home on Vihara. Not for me, might suit you. For cash buyers, auction ${shortDate(l.start)}. Deal sheet: vihara.ai/p/k7Q2`
    : `Hi ${fr}, look at this ${l.city} home with me? Bank-owned, auction ${shortDate(l.start)}. Deal sheet: vihara.ai/p/k7Q2`
  const mail = l => `Hi ${fr},\n\n${inv ? "This one came up in my Vihara alerts. It isn't right for me, but I thought of you." : 'Want to look at this one with me before the auction?'}\n\n${l.address}, ${l.city}. ${l.beds} bed, ${l.baths} bath, built ${l.year}, about ${l.sqft.toLocaleString()} sq ft. Bank-owned, sold as-is, online auction on ${fmtDate(l.start)}.\n\n${l.cashOnly ? "Heads up: it's a cash buyer's deal. There's no inspection before the sale and the winner has 30 days to close, so a normal mortgage usually won't work.\n\n" : ''}Vihara made a free one-page deal sheet for it: how much cash it really takes, a repair range, the sale date and what nearby homes sold for:\nvihara.ai/p/k7Q2\n\nThe people behind Vihara come from five generations of auctioneers, with over 125 years of government and defense auctions. You only need an email to look. Nobody calls you unless you ask. They never ask for money or bank details by email or text.\n\n${inv ? "No pressure, and I get nothing if you sign up. I'd just rather you saw it before the auction than after.\n\n" : ''}${me}`
  useEffect(() => { if (open && listing && !edited) setTxt(tab === 'text' ? sms(listing) : mail(listing)) }, [open, tab, me, fr, listing, edited])
  if (!listing) return null
  return (
    <Modal open={open} onClose={onClose} wide sub={inv ? 'Pass it on' : 'Send to my partner'} title={inv ? 'Not for you? Pass it to someone it suits.' : 'Buying with someone? Send it to them.'}>
      <div className="space-y-4">
        <p className="text-sm text-mfg">It goes from <b className="text-fg">your</b> phone or email, in your words. Change anything. We never contact them unless they ask us to.</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5"><span className="text-sm font-medium">Your first name</span><Input value={me} onChange={e => { setMe(e.target.value); setEdited(false) }} /></label>
          <label className="space-y-1.5"><span className="text-sm font-medium">Their first name</span><Input value={fr} onChange={e => { setFr(e.target.value); setEdited(false) }} /></label>
        </div>
        <Tabs tabs={[['text', 'Text it'], ['email', 'Email it']]} value={tab} onChange={t => { setTab(t); setEdited(false) }} />
        {tab === 'text' && <div className="rounded-2xl bg-muted p-4"><div className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#2F7CF6] px-4 py-2.5 text-sm text-white">{txt}</div></div>}
        <textarea value={txt} onChange={e => { setTxt(e.target.value); setEdited(true) }} rows={tab === 'text' ? 3 : 10} className="w-full rounded-xl border border-line bg-card p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-accent/50" aria-label="Message" />
        {tab === 'text' && <div className="flex justify-between text-xs"><span className="text-mfg">Plain letters, so it stays one standard text.</span><span className={cx('tnum font-semibold', txt.length > 160 ? 'text-bad' : 'text-mfg')}>{txt.length} / 160</span></div>}
        {inv && <div className="rounded-xl border-l-4 border-good bg-goodsoft p-3 text-sm"><b>You get nothing for passing it on.</b> No gift, no points. They get a free deal sheet and the same free help anyone gets. That keeps it fair and legal under RESPA.</div>}
        <div className="grid gap-2 sm:grid-cols-3">
          <Btn onClick={() => { addPass(); toast(tab === 'text' ? 'Opening your texting app' : 'Opening your email app', 'In the real app your own app opens with these words. You press send. Vihara sends nothing.') }}>{tab === 'text' ? <Smartphone size={16} /> : <Mail size={16} />}{tab === 'text' ? 'Open my texts' : 'Open my email'}</Btn>
          <Btn variant="outline" onClick={() => { try { navigator.clipboard.writeText(txt).then(() => toast('Copied', 'Paste it anywhere you like.'), () => toast('Select the text and copy it')) } catch { toast('Select the text and copy it') } }}><Copy size={16} />Copy</Btn>
          <Btn variant="outline" onClick={() => { addPass(); onClose(); go('p-' + listing.id + '-' + encodeURIComponent((me || 'Alex').replace(/[^A-Za-z]/g, '')).slice(0, 16)) }}>See what {fr || 'they'} sees</Btn>
        </div>
      </div>
    </Modal>
  )
}
const shortDate = t => new Date(t).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')

/* ---------- Ask a question (chat) ---------- */
export function Chat({ open, onClose }) {
  const [msgs, setMsgs] = useState([{ me: false, t: "Hi, I'm [Buyer advisor], a real person on the Vihara team. Ask me anything about a home or how auctions work. I'll never call unless you ask." }])
  const [q, setQ] = useState(''); const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, open])
  const ask = text => {
    if (!text.trim()) return
    const f = FAQ.find(([k]) => k === text) || FAQ.find(([k, a]) => text.toLowerCase().split(/\W+/).filter(w => w.length > 4).some(w => (k + a).toLowerCase().includes(w)))
    setMsgs(m => [...m, { me: true, t: text }]); setQ('')
    setTimeout(() => setMsgs(m => [...m, { me: false, t: f ? f[1] : "Good question. I'll check and reply by email within a few hours. (Demo)" }]), 600)
  }
  if (!open) return null
  return (
    <div className="anim-in fixed z-40 flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-pop" style={{ right: 'max(16px, env(safe-area-inset-right,0px))', bottom: 'calc(84px + env(safe-area-inset-bottom,0px))', width: 'min(380px, calc(100vw - 32px))', height: 'min(540px, calc(100vh - 140px))' }}>
      <div className="flex items-center gap-3 border-b border-line bg-primary p-4 text-pfg">
        <Face label="Photo" size={40} /><div className="min-w-0 flex-1"><div className="font-semibold">[Buyer advisor name]</div><div className="text-xs opacity-80">Real person · replies by chat or email</div></div>
        <button onClick={onClose} aria-label="Close chat" className="rounded-full p-1.5 hover:bg-white/10"><X size={18} /></button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.map((m, k) => <div key={k} className={cx('max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm', m.me ? 'ml-auto rounded-br-md bg-primary text-pfg' : 'rounded-bl-md bg-muted')}>{m.t}</div>)}
        <div className="flex flex-wrap gap-1.5">{FAQ.slice(0, 5).map(([k]) => <button key={k} onClick={() => ask(k)} className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-muted">{k}</button>)}</div>
        <div ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); ask(q) }} className="flex gap-2 border-t border-line p-3"><Input value={q} onChange={e => setQ(e.target.value)} placeholder="Type a question" aria-label="Your question" /><Btn type="submit" aria-label="Send"><Send size={16} /></Btn></form>
    </div>
  )
}
