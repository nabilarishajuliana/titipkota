// Kerangka satu layar di dalam bingkai HP: header, isi yang bisa di-scroll, footer, bottom nav.
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon'

export function TopBar({ title, subtitle, back, right, dark }) {
  const nav = useNavigate()
  const kembali = () => (typeof back === 'string' ? nav(back) : nav(-1))
  return (
    <div
      className={`shrink-0 flex items-center gap-3 px-4 pt-3 pb-3 border-b ${
        dark ? 'bg-night border-white/10 text-white' : 'bg-white border-line'
      }`}
    >
      {back && (
        <button
          type="button"
          onClick={kembali}
          className={`size-9 rounded-[10px] grid place-items-center shrink-0 ${dark ? 'bg-white/10' : 'bg-line2 text-ink2'}`}
          aria-label="Kembali"
        >
          <Icon name="back" className="size-5" />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-[16.5px] font-bold tracking-tight truncate">{title}</div>
        {subtitle && <div className={`text-[11.5px] font-medium truncate ${dark ? 'text-white/60' : 'text-ink3'}`}>{subtitle}</div>}
      </div>
      {right}
    </div>
  )
}

export function IconBtn({ icon, onClick, label, badge, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`relative size-9 rounded-[10px] grid place-items-center bg-line2 text-ink2 shrink-0 ${className}`}
    >
      <Icon name={icon} className="size-[18px]" />
      {badge ? (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] font-bold grid place-items-center">
          {badge}
        </span>
      ) : null}
    </button>
  )
}

export function Screen({ title, subtitle, back, right, header, footer, nav, children, bodyClass = '' }) {
  return (
    <div className="relative flex flex-col h-full bg-bg">
      {header ?? (title ? <TopBar title={title} subtitle={subtitle} back={back} right={right} /> : null)}
      <div className={`flex-1 overflow-y-auto overflow-x-hidden overscroll-contain no-scrollbar ${bodyClass}`}>{children}</div>
      {footer && (
        <div className="shrink-0 bg-white border-t border-line px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(22,38,44,.05)]">
          {footer}
        </div>
      )}
      {nav}
    </div>
  )
}
