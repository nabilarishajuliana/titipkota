// Bottom sheet (di dalam bingkai HP) dan toast notifikasi.
import { useEffect } from 'react'
import { Icon } from './Icon'
import { useApp } from '../context/AppContext'

export function Sheet({ open, onClose, title, children, footer }) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <div className="absolute inset-0 bg-night/50 animate-muncul" onClick={onClose} />
      <div className="relative bg-white rounded-t-3xl max-h-[88%] flex flex-col animate-naik shadow-lift">
        <div className="flex items-center gap-3 px-5 pt-4 pb-3">
          <div className="flex-1 text-[16.5px] font-bold tracking-tight">{title}</div>
          <button type="button" onClick={onClose} className="size-8 rounded-full bg-line2 grid place-items-center text-ink2" aria-label="Tutup">
            <Icon name="x" className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto no-scrollbar px-5 pb-4">{children}</div>
        {footer && <div className="px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] border-t border-line">{footer}</div>}
      </div>
    </div>
  )
}

const TONE_TOAST = {
  ok: 'bg-night text-white',
  bad: 'bg-bad text-white',
  warn: 'bg-[#7A5308] text-white',
}

export function ToastHost() {
  const { toast, setToast } = useApp()
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(t)
  }, [toast, setToast])
  if (!toast) return null
  return (
    <div
      key={toast.id}
      className={`fixed left-1/2 bottom-24 md:bottom-10 z-[100] -translate-x-1/2 w-max max-w-[88vw] md:max-w-[360px] px-4 py-3 rounded-xl text-[13.5px] font-semibold shadow-lift animate-toast ${
        TONE_TOAST[toast.tone] || TONE_TOAST.ok
      }`}
      role="status"
    >
      {toast.msg}
    </div>
  )
}
