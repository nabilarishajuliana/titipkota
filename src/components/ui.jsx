// Komponen UI dasar yang dipakai di seluruh aplikasi.
import { Link } from 'react-router-dom'
import { Icon } from './Icon'
import { TONE, STATUS } from '../lib/status'
import { angka, inisial, parseAngka } from '../lib/format'

const cx = (...a) => a.filter(Boolean).join(' ')

// ---------- Tombol ----------
const VARIAN = {
  primary: 'bg-primary text-white hover:bg-primary-dark active:bg-primary-dark',
  accent: 'bg-accent text-white hover:bg-accent-dark',
  wa: 'bg-wa text-white hover:brightness-95',
  ghost: 'bg-white text-ink border-[1.5px] border-line hover:bg-line2',
  soft: 'bg-primary-soft text-primary-dark hover:bg-primary-mid/60',
  danger: 'bg-bad-soft text-bad hover:bg-bad/15',
  dark: 'bg-night text-white hover:bg-night/90',
  white: 'bg-white text-primary-dark hover:bg-white/90',
  glass: 'bg-white/18 text-white border border-white/25 hover:bg-white/25',
}
const UKURAN = {
  lg: 'px-4 py-3.5 text-[15px] rounded-xl',
  md: 'px-3.5 py-2.5 text-[13.5px] rounded-[10px]',
  sm: 'px-2.5 py-1.5 text-[12px] rounded-lg',
}

export function Button({ variant = 'primary', size = 'lg', full = true, to, icon, className, children, ...props }) {
  const kelas = cx(
    'inline-flex items-center justify-center gap-2 font-bold tracking-tight transition active:scale-[.985]',
    'disabled:opacity-40 disabled:pointer-events-none select-none',
    full && 'w-full',
    VARIAN[variant],
    UKURAN[size],
    className,
  )
  const isi = (
    <>
      {icon && <Icon name={icon} className={size === 'sm' ? 'size-3.5' : 'size-[18px]'} />}
      {children}
    </>
  )
  if (to)
    return (
      <Link to={to} className={kelas} {...props}>
        {isi}
      </Link>
    )
  return (
    <button type="button" className={kelas} {...props}>
      {isi}
    </button>
  )
}

// ---------- Kartu & teks ----------
export function Card({ className, flat, tint, children, ...props }) {
  return (
    <div
      className={cx(
        'rounded-2xl p-4',
        tint ? 'bg-primary-soft border border-primary-mid' : flat ? 'bg-white border border-line' : 'bg-white shadow-card',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function SecHead({ title, action, className }) {
  return (
    <div className={cx('flex items-baseline justify-between mb-2.5', !className?.includes('mt-') && 'mt-5', className)}>
      <h3 className="text-[14.5px] font-bold tracking-tight">{title}</h3>
      {action}
    </div>
  )
}

export function Badge({ tone = 'gray', className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 px-2 py-[3px] rounded-full text-[10.5px] font-bold tracking-wide whitespace-nowrap',
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, tone: 'gray' }
  return <Badge tone={s.tone}>{s.label}</Badge>
}

export function KategoriBadge({ kategori }) {
  return kategori === 'katalog' ? <Badge tone="acc">🧾 Katalog</Badge> : <Badge tone="pri">✍️ Titip Bebas</Badge>
}

export function KV({ k, v, strong, muted, className }) {
  return (
    <div className={cx('flex justify-between items-center gap-3 py-2 text-[13.5px]', className)}>
      <span className={cx(strong ? 'font-bold text-ink' : 'text-ink2', muted && 'text-ink3')}>{k}</span>
      <span className={cx('text-right', strong ? 'text-[17px] font-extrabold text-primary-dark' : 'font-semibold', muted && 'text-ink3 font-medium')}>
        {v}
      </span>
    </div>
  )
}

export function InfoBox({ tone = 'pri', icon = '💡', children, className }) {
  const warna = {
    pri: 'bg-primary-soft text-primary-dark',
    warn: 'bg-warn-soft text-[#7A5308]',
    bad: 'bg-bad-soft text-bad',
    ok: 'bg-ok-soft text-[#1F6B43]',
  }[tone]
  return (
    <div className={cx('flex gap-2.5 rounded-xl p-3 text-[12.5px] leading-relaxed', warna, className)}>
      <span className="text-[15px] leading-5 shrink-0">{icon}</span>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function Empty({ icon = '📭', title, children, action }) {
  return (
    <div className="text-center px-6 py-12">
      <div className="text-5xl mb-3 opacity-60">{icon}</div>
      <h4 className="text-[16px] font-bold mb-1">{title}</h4>
      {children && <p className="text-[13.5px] text-ink3 leading-relaxed">{children}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}

// ---------- Avatar ----------
const WARNA_AVATAR = [
  'bg-linear-to-br from-[#2A9D8F] to-[#1F7A6F]',
  'bg-linear-to-br from-[#E76F51] to-[#C24B2C]',
  'bg-linear-to-br from-[#5B8DEF] to-[#3A68C4]',
  'bg-linear-to-br from-[#9B6FD4] to-[#7347B0]',
  'bg-linear-to-br from-[#DE9B27] to-[#B87B12]',
]
const UK_AVATAR = {
  xs: 'size-8 rounded-[10px] text-[12px]',
  sm: 'size-10 rounded-xl text-[14px]',
  md: 'size-12 rounded-[14px] text-[17px]',
  lg: 'size-[72px] rounded-[22px] text-[26px]',
}

export function Avatar({ nama, warna, foto, size = 'md', className }) {
  const idx = warna ?? [...(nama || '')].reduce((s, c) => s + c.charCodeAt(0), 0) % WARNA_AVATAR.length
  return (
    <div
      className={cx(
        'grid place-items-center shrink-0 font-extrabold text-white tracking-tight overflow-hidden',
        UK_AVATAR[size],
        !foto && WARNA_AVATAR[idx % WARNA_AVATAR.length],
        className,
      )}
    >
      {foto ? <img src={foto} alt="" className="size-full object-cover" /> : inisial(nama)}
    </div>
  )
}

export function Rating({ pj, className }) {
  if (!pj?.jumlahUlasan) return <span className={cx('text-ink3', className)}>Baru</span>
  return (
    <span className={cx('inline-flex items-center gap-0.5', className)}>
      <Icon name="star" className="size-3 text-[#F2B01E]" fill="currentColor" strokeWidth={0} />
      {pj.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 })} ({pj.jumlahUlasan})
    </span>
  )
}

// ---------- Form ----------
export function Field({ label, hint, error, optional, children, className }) {
  return (
    <div className={cx('mb-3.5', className)}>
      {label && (
        <label className="block text-[12.5px] font-bold text-ink2 mb-1.5">
          {label} {optional && <span className="font-medium text-ink3">(opsional)</span>}
        </label>
      )}
      {children}
      {error ? (
        <div className="text-[11.5px] text-bad font-semibold mt-1">{error}</div>
      ) : (
        hint && <div className="text-[11.5px] text-ink3 mt-1 leading-snug">{hint}</div>
      )}
    </div>
  )
}

const INPUT =
  'w-full px-3.5 py-3 rounded-xl border-[1.5px] border-line bg-white text-[15px] text-ink placeholder:text-ink3 transition focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary-soft'

export function Input({ className, prefix, error, ...props }) {
  if (prefix)
    return (
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-ink3 pointer-events-none">
          {prefix}
        </span>
        <input
          className={cx(INPUT, error && 'border-bad', className)}
          style={{ paddingLeft: `${prefix.length * 8 + 22}px` }}
          {...props}
        />
      </div>
    )
  return <input className={cx(INPUT, error && 'border-bad', className)} {...props} />
}

export function Textarea({ className, ...props }) {
  return <textarea className={cx(INPUT, 'resize-none leading-relaxed', className)} rows={3} {...props} />
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cx(INPUT, 'appearance-none', className)} {...props}>
      {children}
    </select>
  )
}

export function HargaInput({ value, onChange, placeholder = '0', className, inputClassName, ...props }) {
  return (
    <div className={cx('relative', className)}>
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12.5px] font-bold text-ink3 pointer-events-none">Rp</span>
      <input
        inputMode="numeric"
        value={value ? angka(value) : ''}
        onChange={(e) => onChange(parseAngka(e.target.value) || null)}
        placeholder={placeholder}
        className={cx(
          'w-full pl-9 pr-3 py-2.5 rounded-[10px] border-[1.5px] border-line bg-white text-[14px] font-semibold placeholder:font-normal placeholder:text-ink3 focus:outline-none focus:border-primary',
          inputClassName,
        )}
        {...props}
      />
    </div>
  )
}

export function Stepper({ value, onChange, min = 0, max = 99 }) {
  return (
    <div className="inline-flex items-center rounded-[10px] border-[1.5px] border-line bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        className="size-8 grid place-items-center text-ink2 disabled:opacity-30"
        disabled={value <= min}
        aria-label="Kurangi"
      >
        <Icon name="minus" className="size-4" />
      </button>
      <span className="w-7 text-center text-[14px] font-bold">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        className="size-8 grid place-items-center text-primary-dark disabled:opacity-30"
        disabled={value >= max}
        aria-label="Tambah"
      >
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  )
}

export function Switch({ checked, onChange, label, desc }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center gap-3 py-3 text-left"
    >
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-semibold">{label}</div>
        {desc && <div className="text-[11.5px] text-ink3 mt-0.5 leading-snug">{desc}</div>}
      </div>
      <span className={cx('relative w-11 h-6 rounded-full transition shrink-0', checked ? 'bg-primary' : 'bg-line')}>
        <span className={cx('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </span>
    </button>
  )
}

export function Chip({ active, onClick, children, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'shrink-0 px-3.5 py-2 rounded-full border-[1.5px] text-[13px] font-semibold whitespace-nowrap transition',
        active ? 'bg-primary border-primary text-white' : 'bg-white border-line text-ink2 hover:border-primary-mid',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Segmented({ value, onChange, options, className }) {
  return (
    <div className={cx('flex bg-line2 rounded-xl p-[3px] gap-[3px]', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            'flex-1 py-2.5 rounded-[9px] text-[13px] font-bold transition',
            value === o.value ? 'bg-white text-primary-dark shadow-[0_1px_4px_rgba(22,38,44,.1)]' : 'text-ink2',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Check({ checked, onClick, tone = 'ok', size = 'md', disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={checked}
      className={cx(
        'grid place-items-center shrink-0 border-2 transition disabled:opacity-40',
        size === 'md' ? 'size-[26px] rounded-[8px]' : 'size-[22px] rounded-[7px]',
        checked
          ? tone === 'ok'
            ? 'bg-ok border-ok text-white'
            : 'bg-primary border-primary text-white'
          : 'bg-white border-line text-transparent hover:border-primary-mid',
      )}
    >
      <Icon name="check" className="size-3.5" strokeWidth={3} />
    </button>
  )
}

export function Progress({ value, className }) {
  return (
    <div className={cx('h-2 rounded-full bg-line2 overflow-hidden', className)}>
      <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Stat({ n, l, className, tone }) {
  return (
    <div className={cx('bg-white rounded-xl shadow-card px-2.5 py-3 text-center', className)}>
      <div className={cx('text-[19px] font-extrabold tracking-tight leading-tight', tone)}>{n}</div>
      <div className="text-[10.5px] text-ink3 font-semibold mt-0.5 leading-tight">{l}</div>
    </div>
  )
}
