import { useEffect, useMemo, useRef, useState } from 'react'
import { Gavel, Send, RotateCcw, Bell, MapPin, BedDouble, Bath, CheckCircle2, ChevronDown, Check } from 'lucide-react'
import { useStore } from './store'
import { Btn, Badge, Input, cx, money } from './ui'
import House from './House'

/* ---------- maps ---------- */
const BOX = { n: 40.925, s: 40.485, w: -74.28, e: -73.69 }
const W = 1000, H = 1000 * (BOX.n - BOX.s) / ((BOX.e - BOX.w) * Math.cos(40.7 * Math.PI / 180))
const px = (lat, lng) => [((lng - BOX.w) / (BOX.e - BOX.w)) * W, ((BOX.n - lat) / (BOX.n - BOX.s)) * H]
const poly = pts => pts.map(([a, b]) => px(a, b).map(v => v.toFixed(1)).join(',')).join(' ')
const LAND = {
  nj: [[40.93, -74.30], [40.93, -73.935], [40.85, -73.962], [40.76, -74.022], [40.70, -74.045], [40.66, -74.09], [40.648, -74.18], [40.60, -74.212], [40.55, -74.25], [40.48, -74.27], [40.48, -74.30]],
  north: [[40.93, -73.935], [40.93, -73.68], [40.885, -73.68], [40.89, -73.79], [40.915, -73.84], [40.912, -73.908]],
  manhattan: [[40.700, -74.018], [40.711, -73.977], [40.744, -73.971], [40.775, -73.941], [40.797, -73.928], [40.835, -73.934], [40.873, -73.910], [40.878, -73.925], [40.851, -73.947], [40.800, -73.972], [40.754, -74.009], [40.705, -74.020]],
  bronx: [[40.878, -73.925], [40.873, -73.910], [40.835, -73.934], [40.801, -73.912], [40.806, -73.870], [40.818, -73.800], [40.860, -73.785], [40.890, -73.795], [40.915, -73.84], [40.912, -73.908]],
  bkqns: [[40.703, -73.995], [40.680, -74.020], [40.640, -74.040], [40.610, -74.040], [40.575, -74.010], [40.570, -73.940], [40.580, -73.870], [40.600, -73.770], [40.612, -73.740], [40.660, -73.700], [40.770, -73.690], [40.800, -73.760], [40.792, -73.840], [40.776, -73.905], [40.750, -73.950], [40.730, -73.962], [40.705, -73.990]],
  si: [[40.645, -74.080], [40.640, -74.170], [40.600, -74.205], [40.560, -74.220], [40.505, -74.255], [40.495, -74.240], [40.520, -74.150], [40.570, -74.090], [40.605, -74.058]],
}
const LABELS = [['MANHATTAN', 40.785, -73.968], ['BRONX', 40.855, -73.86], ['QUEENS', 40.725, -73.82], ['BROOKLYN', 40.655, -73.965], ['STATEN ISLAND', 40.585, -74.16], ['NEW JERSEY', 40.80, -74.17]]

function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) }
const AREA_W = 1000, AREA_H = 760
const posOf = (kind, h) => kind === 'nyc' ? px(h.lat, h.lng) : (() => { const k = hash(h.id); return [80 + k % 840, 80 + (k >> 8) % 520] })()

// Animated viewBox: the map glides to wherever the matching homes are.
function useViewBox(target) {
  const [vb, setVb] = useState(target); const cur = useRef(target)
  useEffect(() => {
    const from = cur.current, t0 = performance.now(), dur = 700; let raf
    const ease = t => 1 - Math.pow(1 - t, 3)
    const f = now => {
      const p = Math.min(1, (now - t0) / dur), e = ease(p)
      const v = from.map((x, i) => x + (target[i] - x) * e); cur.current = v; setVb(v)
      if (p < 1) raf = requestAnimationFrame(f)
    }
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf)
  }, [target.join(',')])
  return vb
}

function MapView({ kind, homes, match, active, onPick, label }) {
  const full = kind === 'nyc' ? [0, 0, W, H] : [0, 0, AREA_W, AREA_H]
  const pts = homes.filter(h => match.has(h.id)).map(h => posOf(kind, h))
  let target = full
  if (pts.length && pts.length < homes.length) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const cx_ = (x0 + x1) / 2, cy_ = (y0 + y1) / 2
    let w = Math.max(x1 - x0 + 260, full[2] * 0.45), h = Math.max(y1 - y0 + 240, full[3] * 0.45)
    const r = full[2] / full[3]; if (w / h > r) h = w / r; else w = h * r
    w = Math.min(w, full[2]); h = Math.min(h, full[3])
    target = [Math.max(0, Math.min(full[2] - w, cx_ - w / 2)), Math.max(0, Math.min(full[3] - h, cy_ - h / 2)), w, h]
  }
  const vb = useViewBox(target)
  const s = vb[2] / full[2] // keep dots the same size on screen while zooming
  return (
    <svg viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label={`Map of homes in ${label}`}>
      {kind === 'nyc' ? <>
        <rect x="-500" y="-500" width={W + 1000} height={H + 1000} fill="#BFD9EE" />
        {Object.entries(LAND).map(([k, p]) => <polygon key={k} points={poly(p)} fill={k === 'nj' || k === 'north' ? '#E4E7E1' : '#F2F0EA'} stroke="#D3D0C6" strokeWidth="2" />)}
        <polygon points={poly([[40.80, -73.958], [40.768, -73.981], [40.764, -73.973], [40.797, -73.949]])} fill="#C7DDB8" />
        {[[40.66, -73.97, 22], [40.75, -73.84, 26], [40.87, -73.87, 20], [40.58, -74.14, 24]].map(([a, b, r], i) => { const [x, y] = px(a, b); return <circle key={i} cx={x} cy={y} r={r} fill="#CFE3C0" /> })}
        {LABELS.map(([t, a, b]) => { const [x, y] = px(a, b); return <text key={t} x={x} y={y} textAnchor="middle" fontSize={17 * Math.max(s, .55)} fontWeight="700" letterSpacing="3" fill="#8F96A0" fontFamily="Inter, sans-serif">{t}</text> })}
      </> : <>
        <rect x="-500" y="-500" width={AREA_W + 1000} height={AREA_H + 1000} fill="#F2F0EA" />
        <path d="M-500 600 C 200 560, 320 680, 520 640 S 860 560, 1500 620 L1500 1300 L-500 1300Z" fill="#BFD9EE" />
        {[120, 260, 400, 540, 680, 820].map(x => <rect key={x} x={x} y="-500" width="10" height="1800" fill="#fff" />)}
        {[100, 220, 340, 460].map(y => <rect key={y} x="-500" y={y} width="2000" height="10" fill="#fff" />)}
        <rect x="-500" y="280" width="2000" height="18" fill="#F7E3B5" /><rect x="600" y="-500" width="18" height="1800" fill="#F7E3B5" />
        {[[300, 150, 60], [760, 400, 50], [140, 420, 40]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#CFE3C0" />)}
        <text x="500" y="44" textAnchor="middle" fontSize="20" fontWeight="700" letterSpacing="4" fill="#8F96A0" fontFamily="Inter, sans-serif">{label.toUpperCase()}</text>
      </>}
      {homes.map(h => {
        const [x, y] = posOf(kind, h), on = match.has(h.id), act = active === h.id, k = Math.max(s, .45)
        return <g key={h.id} transform={`translate(${x} ${y}) scale(${k})`} style={{ transition: 'opacity .5s', cursor: on ? 'pointer' : 'default' }} opacity={on ? 1 : 0.22} onClick={() => on && onPick(h.id)}>
          {on && <circle r={act ? 34 : 24} fill="#C48A2C" opacity=".25"><animate attributeName="r" values={act ? '30;40;30' : '22;28;22'} dur="2s" repeatCount="indefinite" /></circle>}
          <circle r={act ? 16 : 12} fill={on ? (act ? '#C48A2C' : '#143054') : '#7C8592'} stroke="#fff" strokeWidth="4" />
          {on && <g transform="translate(0 -38)"><rect x="-38" y="-15" width="76" height="28" rx="14" fill={act ? '#C48A2C' : '#143054'} /><text y="5" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff" fontFamily="Inter, sans-serif">{'$' + Math.round(h.bid / 1000) + 'K'}</text></g>}
        </g>
      })}
    </svg>
  )
}

/* ---------- the 5 questions ---------- */
const PLACES = [['nyc', 'New York City'], ['ca', 'California'], ['md', 'Baltimore, MD'], ['la', 'Louisiana'], ['any', 'Anywhere']]
const Q = [
  { k: 'place', short: 'Area', ask: "Hi! Talk to me and I'll make finding a home easy. First: where do you want to buy?", opts: PLACES },
  { k: 'beds', short: 'Bedrooms', ask: 'How many bedrooms do you need?', opts: [['1', '1 bedroom'], ['2', '2 bedrooms'], ['3', '3 bedrooms'], ['4', '4 or more'], ['0', 'Any']] },
  { k: 'budget', short: 'Budget', ask: "What's the most you'd want to spend?", opts: [['300000', 'Up to $300K'], ['500000', 'Up to $500K'], ['700000', 'Up to $700K'], ['0', 'No limit']] },
  { k: 'pay', short: 'Pay with', ask: 'How would you pay? (This decides which homes really work for you.)', opts: [['cash', 'Cash'], ['private', 'Cash + private lender'], ['loan', 'A mortgage'], ['unsure', 'Not sure yet']] },
  { k: 'cond', short: 'Repairs', ask: 'Last one. How do you feel about repairs?', opts: [['fixer', 'Fixer-upper is fine'], ['some', 'Some repairs OK'], ['ready', 'Move-in ready only']] },
]
function filterHomes(all, a) {
  return all.filter(h => {
    if (a.place === 'nyc' && h.state !== 'NY') return false
    if (a.place === 'ca' && h.state !== 'CA') return false
    if (a.place === 'md' && h.state !== 'MD') return false
    if (a.place === 'la' && h.state !== 'LA') return false
    if (a.beds && a.beds !== '0' && (a.beds === '4' ? h.beds < 4 : h.beds !== +a.beds)) return false
    if (a.budget && a.budget !== '0' && h.bid > +a.budget) return false
    if (a.pay === 'loan' && h.cashOnly) return false
    if (a.cond === 'ready' && !(h.year >= 1990 || /Interior/.test(h.inspection))) return false
    if (a.cond === 'some' && h.year < 1920) return false
    return true
  })
}
const label = (k, v) => (Q.find(q => q.k === k).opts.find(o => o[0] === v) || [, v])[1]

export default function Finder() {
  const { listings, addAlert, toast } = useStore()
  const [a, setA] = useState({})
  const [msgs, setMsgs] = useState([{ bot: true, t: Q[0].ask }])
  const [step, setStep] = useState(0)
  const [typing, setTyping] = useState(false)
  const [txt, setTxt] = useState('')
  const [active, setActive] = useState(null)
  const [pulse, setPulse] = useState(null) // "12 → 6" banner on the map
  const [edit, setEdit] = useState(null)
  const chatEnd = useRef(null)
  useEffect(() => { const el = chatEnd.current; if (el) el.parentElement.scrollTo({ top: el.parentElement.scrollHeight, behavior: 'smooth' }) }, [msgs, typing])
  useEffect(() => { if (!pulse) return; const t = setTimeout(() => setPulse(null), 2600); return () => clearTimeout(t) }, [pulse])

  const kind = a.place === 'nyc' ? 'nyc' : 'area'
  const pool = useMemo(() => a.place && a.place !== 'any' ? filterHomes(listings, { place: a.place }) : listings, [listings, a.place])
  const matches = useMemo(() => filterHomes(listings, a), [listings, a])
  const shownList = step === 0 ? pool : matches
  const matchSet = useMemo(() => new Set(shownList.map(m => m.id)), [shownList])
  const placeName = a.place ? label('place', a.place) : 'All areas'

  const apply = (next, k, v, isEdit) => {
    const prev = filterHomes(listings, a).length, n = filterHomes(listings, next).length
    setA(next); setActive(null); setPulse({ from: k === 'place' && !isEdit ? null : prev, to: n, key: Date.now() })
    return { prev, n }
  }
  const answer = (k, v) => {
    const next = { ...a, [k]: v }; const { prev, n } = apply(next, k, v)
    setMsgs(m => [...m, { bot: false, t: label(k, v) }]); setTyping(true)
    const s = step + 1; setStep(s)
    setTimeout(() => {
      setTyping(false)
      let reply
      if (n === 0) reply = `Hmm, nothing matches exactly right now. Change an answer on the right, or I can alert you the day one comes in.`
      else if (k === 'place') reply = v === 'nyc' ? `Great choice. I found ${n} bank-owned homes across New York City. See them on the map →` : `I found ${n} homes in ${label('place', v)}. They're on the map →`
      else if (k === 'pay' && v === 'loan') reply = `Good to know. Most auction homes need cash (no inspection, about 30 days to close), so I kept only the ${n} where financing may work. No nasty surprises later.`
      else if (k === 'pay' && v === 'unsure') reply = `No problem. I kept all ${n}. Our free Auction 101 class explains cash, partners and lenders in plain words.`
      else if (n === prev) reply = `Good news: all ${n} still fit.`
      else reply = `Done. I narrowed it from ${prev} to ${n} ${n === 1 ? 'home' : 'homes'} →`
      const out = [{ bot: true, t: reply }]
      if (s < Q.length) out.push({ bot: true, t: Q[s].ask })
      else out.push({ bot: true, t: n ? `That's everything. Here ${n === 1 ? 'is your best match' : `are your ${n} best matches`}. Every one fits how you buy, so you won't waste money or time on the wrong home. Change any answer on the right and I'll update instantly.` : 'Want me to alert you when a match comes in?' })
      setMsgs(m => [...m, ...out])
    }, 550)
  }
  const change = (k, v) => {
    setEdit(null); if (a[k] === v) return
    const { prev, n } = apply({ ...a, [k]: v }, k, v, true)
    setMsgs(m => [...m, { bot: false, t: `Change ${Q.find(q => q.k === k).short.toLowerCase()} to: ${label(k, v)}` }, { bot: true, t: n === prev ? `Updated. Still ${n} ${n === 1 ? 'home' : 'homes'}.` : `Updated. Now ${n} ${n === 1 ? 'home' : 'homes'} (was ${prev}).` }])
  }
  const onType = e => {
    e.preventDefault(); const t = txt.trim().toLowerCase(); if (!t || step >= Q.length) return
    const q = Q[step]
    let hit = q.opts.find(([v, l]) => l.toLowerCase().includes(t) || t.includes(l.toLowerCase()))
    if (!hit && q.k === 'place') hit = /new york|nyc|\bny\b|brooklyn|queens|bronx/.test(t) ? q.opts[0] : /calif|\bca\b|fresno|stockton/.test(t) ? q.opts[1] : /balt|maryland/.test(t) ? q.opts[2] : /louisiana|shreveport|baton/.test(t) ? q.opts[3] : null
    if (!hit && q.k === 'beds') { const d = t.match(/\d/); if (d) hit = q.opts.find(o => o[0] === (+d[0] >= 4 ? '4' : d[0])) }
    if (!hit && q.k === 'budget') { const d = t.replace(/[,$]/g, '').match(/(\d+)\s*(k|thousand)?/); if (d) { const v = +d[1] * (d[2] || +d[1] < 5000 ? 1000 : 1); hit = q.opts.find(o => +o[0] >= v && o[0] !== '0') || q.opts[3] } }
    if (!hit && q.k === 'pay') hit = /cash/.test(t) ? q.opts[0] : /loan|mortgage|bank/.test(t) ? q.opts[2] : null
    if (!hit && q.k === 'cond') hit = /fix|any|fine|big/.test(t) ? q.opts[0] : /move|ready|new/.test(t) ? q.opts[2] : /some|small/.test(t) ? q.opts[1] : null
    setTxt('')
    if (hit) answer(q.k, hit[0])
    else setMsgs(m => [...m, { bot: false, t: txt }, { bot: true, t: 'Sorry, this example only understands a few answers. Tap one of the buttons.' }])
  }
  const reset = () => { setA({}); setStep(0); setMsgs([{ bot: true, t: Q[0].ask }]); setActive(null); setEdit(null); setPulse(null) }
  const pick = id => { setActive(id); document.getElementById('fc-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }) }

  return (
    <div className="flex flex-col md:flex-row" style={{ height: 'calc(100dvh - 64px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))', minHeight: 560 }}>
      {/* LEFT: the chat */}
      <section className="order-2 flex min-h-0 flex-1 flex-col border-line bg-card md:order-1 md:w-[380px] md:flex-none md:border-r lg:w-[420px]" aria-label="Home finder chat">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-primary text-pfg"><Gavel size={18} /></span>
          <div className="min-w-0 flex-1"><p className="truncate font-bold">Talk to me</p><p className="truncate text-xs text-mfg">I'll make finding a home easy · <span className="font-semibold text-accent">Example</span></p></div>
          <button onClick={reset} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-mfg hover:bg-muted hover:text-fg"><RotateCcw size={14} />Restart</button>
        </div>
        <div className="flex gap-1 px-4 pt-3">{Q.map((q, i) => <div key={i} className="flex-1"><div className={cx('h-1.5 rounded-full transition-colors', i < step ? 'bg-accent' : 'bg-line')} /><p className={cx('mt-1 truncate text-[10px] font-semibold uppercase tracking-wide', i < step ? 'text-accent' : 'text-mfg')}>{q.short}</p></div>)}</div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {msgs.map((m, i) => <div key={i} className={cx('anim-in max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed', m.bot ? 'rounded-bl-md bg-muted' : 'ml-auto rounded-br-md bg-primary text-pfg')}>{m.t}</div>)}
          {typing && <div className="flex w-16 gap-1 rounded-2xl bg-muted px-4 py-3">{[0, 1, 2].map(i => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-mfg" style={{ animationDelay: i * .12 + 's' }} />)}</div>}
          {!typing && step < Q.length && <div className="flex flex-wrap gap-2 pt-1">{Q[step].opts.map(([v, l]) => <button key={v} onClick={() => answer(Q[step].k, v)} className="rounded-full border border-accent/60 bg-card px-3.5 py-1.5 text-sm font-semibold text-fg transition hover:bg-accent hover:text-afg">{l}</button>)}</div>}
          {!typing && step >= Q.length && <div className="flex flex-wrap gap-2 pt-1">
            <Btn size="sm" onClick={() => { addAlert('finder'); toast('Alert set', "We'll email you new homes that match your answers. (Demo)", 'good') }}><Bell size={14} />Alert me to new matches</Btn>
            <Btn size="sm" variant="outline" onClick={reset}><RotateCcw size={14} />Start over</Btn></div>}
          <div ref={chatEnd} />
        </div>
        <form onSubmit={onType} className="flex gap-2 border-t border-line p-3"><Input value={txt} onChange={e => setTxt(e.target.value)} placeholder={step < Q.length ? 'Type, e.g. "I want a house in New York"' : 'Change answers on the map side'} disabled={step >= Q.length} aria-label="Type your answer" /><Btn type="submit" aria-label="Send" disabled={step >= Q.length}><Send size={16} /></Btn></form>
      </section>

      {/* RIGHT: what changes */}
      <section className="relative order-1 h-[46%] flex-none overflow-hidden bg-[#BFD9EE] md:order-2 md:h-auto md:min-w-0 md:flex-1" aria-label="Map and matching homes">
        <div className="absolute inset-0"><MapView kind={kind} homes={pool} match={matchSet} active={active} onPick={pick} label={placeName} /></div>

        {/* answer chips: tap to change */}
        <div className="absolute inset-x-0 top-0 flex flex-wrap items-start gap-1.5 p-3">
          <span className="flex items-center gap-1 rounded-full bg-card/95 px-3 py-1.5 text-xs font-bold shadow-card"><MapPin size={13} className="text-accent" />{placeName}</span>
          {Q.slice(1).map(q => a[q.k] && <div key={q.k} className="relative">
            <button onClick={() => setEdit(edit === q.k ? null : q.k)} className={cx('flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold shadow-card', edit === q.k ? 'bg-accent text-afg' : 'bg-card/95 text-fg hover:bg-card')}>{label(q.k, a[q.k])}<ChevronDown size={13} /></button>
            {edit === q.k && <div className="anim-in absolute left-0 top-9 z-10 w-48 rounded-xl border border-line bg-card p-1 shadow-pop">{q.opts.map(([v, l]) => <button key={v} onClick={() => change(q.k, v)} className={cx('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted', a[q.k] === v && 'font-bold text-accent')}>{l}{a[q.k] === v && <Check size={14} />}</button>)}</div>}
          </div>)}
          {step > 1 && <span className="rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">Tap an answer to change it</span>}
        </div>

        {/* live update banner */}
        {pulse && <div key={pulse.key} className="anim-in absolute left-1/2 top-16 -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-pfg shadow-pop">
          {pulse.from === null || pulse.from === pulse.to ? `${pulse.to} ${pulse.to === 1 ? 'home' : 'homes'} match` : <>{pulse.from} → <span className="text-accent">{pulse.to}</span> {pulse.to === 1 ? 'home' : 'homes'}</>}</div>}

        {/* results strip */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/35 to-transparent pt-10">
          <div className="flex items-center justify-between px-3 pb-2 text-white"><p className="text-sm font-bold drop-shadow">{shownList.length} {step === 0 ? (shownList.length === 1 ? 'home to explore' : 'homes to explore') : (shownList.length === 1 ? 'home matches you' : 'homes match you')}</p><a href="#homes" className="text-xs font-semibold underline drop-shadow">See all as a list</a></div>
          <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-3 pb-3">
            {shownList.length === 0 && <div className="rounded-xl bg-card p-4 text-sm text-mfg shadow-card">No exact matches. Tap an answer above to change it.</div>}
            {shownList.map(h => <a key={h.id} id={'fc-' + h.id} href={'#l-' + h.id} onMouseEnter={() => setActive(h.id)} onFocus={() => setActive(h.id)}
              className={cx('anim-in flex w-72 flex-none snap-start overflow-hidden rounded-xl bg-card shadow-pop transition', active === h.id ? 'ring-2 ring-accent' : '')}>
              <House style={h.style} pal={h.pal} className="h-auto w-24 flex-none" />
              <div className="min-w-0 flex-1 space-y-0.5 p-2.5">
                <p className="tnum text-base font-extrabold">{money(h.bid)}</p>
                <p className="truncate text-sm font-semibold">{h.address}</p>
                <p className="truncate text-xs text-mfg">{h.area || `${h.city}, ${h.state}`}</p>
                <div className="flex items-center gap-2 text-xs text-mfg"><span className="flex items-center gap-1"><BedDouble size={12} />{h.beds}</span><span className="flex items-center gap-1"><Bath size={12} />{h.baths}</span>{h.cashOnly ? <Badge tone="accent">Cash</Badge> : <Badge tone="primary">Loan may work</Badge>}{step >= Q.length && <CheckCircle2 size={14} className="text-good" />}</div>
              </div>
            </a>)}
          </div>
        </div>
      </section>
    </div>
  )
}
