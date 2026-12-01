import { useEffect } from 'react'
import { X } from 'lucide-react'

export const cx = (...a) => a.filter(Boolean).join(' ')
export const money = n => '$' + Math.round(n).toLocaleString('en-US')

export function Btn({ variant = 'primary', size = 'md', className = '', ...p }) {
  const v = {
    primary: 'bg-primary text-pfg hover:opacity-90 shadow-sm',
    accent: 'bg-accent text-afg hover:opacity-90 shadow-sm',
    outline: 'border border-line bg-card hover:bg-muted text-fg',
    ghost: 'hover:bg-muted text-fg',
    good: 'bg-good text-card hover:opacity-90',
  }[variant]
  const s = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-5 text-base' }[size]
  return <button className={cx('inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap', v, s, className)} {...p} />
}

export function Badge({ tone = 'muted', className = '', children }) {
  const t = {
    muted: 'bg-muted text-mfg', accent: 'bg-accent/15 text-accent', good: 'bg-goodsoft text-good', warn: 'bg-warnsoft text-warn',
    bad: 'bg-badsoft text-bad', primary: 'bg-soft text-primary', live: 'bg-bad text-white', glass: 'bg-black/55 text-white backdrop-blur',
  }[tone]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', t, className)}>{children}</span>
}

export function Card({ className = '', ...p }) { return <div className={cx('rounded-2xl border border-line bg-card shadow-card', className)} {...p} /> }

export function Input({ className = '', ...p }) {
  return <input className={cx('h-10 w-full min-w-0 rounded-lg border border-line bg-card px-3 text-sm placeholder:text-mfg focus:outline-none focus:ring-2 focus:ring-accent/50', className)} {...p} />
}

export function Modal({ open, onClose, title, sub, children, wide }) {
  useEffect(() => {
    if (!open) return
    const k = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4" onMouseDown={e => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true">
      <div className={cx('anim-in w-full max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-card shadow-pop border border-line', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')} style={{ paddingBottom: 'env(safe-area-inset-bottom,0px)' }}>
        <div className="flex items-start justify-between gap-4 p-5 pb-0">
          <div className="min-w-0">{sub && <p className="text-xs font-semibold uppercase tracking-wider text-accent">{sub}</p>}<h3 className="mt-1 text-xl font-bold">{title}</h3></div>
          <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 flex-none place-items-center rounded-full bg-muted hover:bg-line"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={cx('flex gap-1 overflow-x-auto no-scrollbar rounded-xl bg-muted p-1', className)} role="tablist">
      {tabs.map(([k, label]) => (
        <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}
          className={cx('flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition', value === k ? 'bg-card text-fg shadow-sm' : 'text-mfg hover:text-fg')}>{label}</button>
      ))}
    </div>
  )
}

export function Face({ label = 'Photo', size = 48 }) {
  return <div className="grid flex-none place-items-center rounded-full border-2 border-dashed border-line bg-muted text-center text-[10px] leading-tight text-mfg" style={{ width: size, height: size }}>{label}</div>
}

export function fmtLeft(ms) {
  if (ms <= 0) return 'Ended'
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  return `${m}m ${String(sec).padStart(2, '0')}s`
}
export function fmtDate(t, opts = {}) {
  return new Date(t).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', ...opts }) + ' ET'
}
