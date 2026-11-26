// Kerangka panel admin: sidebar di desktop, menu atas di HP.
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Icon } from '../../components/Icon'

const MENU = [
  { to: '/admin', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/admin/verifikasi', label: 'Penjastip', icon: 'shield', badge: 'pending' },
  { to: '/admin/trip', label: 'Monitoring Trip', icon: 'truck' },
  { to: '/admin/komisi', label: 'Rekap Komisi', icon: 'cash' },
]

export default function AdminLayout() {
  const { db, logoutAdmin, resetDemo, notify } = useApp()
  const nav = useNavigate()
  const [buka, setBuka] = useState(false)
  const pending = db.penjastip.filter((p) => p.status === 'pending_verif').length

  const menu = (
    <nav className="space-y-1">
      {MENU.map((m) => (
        <NavLink
          key={m.to}
          to={m.to}
          end={m.end}
          onClick={() => setBuka(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-semibold transition ${
              isActive ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/8 hover:text-white'
            }`
          }
        >
          <Icon name={m.icon} className="size-[18px]" />
          <span className="flex-1">{m.label}</span>
          {m.badge && pending > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-accent text-white text-[11px] font-bold grid place-items-center">{pending}</span>}
        </NavLink>
      ))}
    </nav>
  )

  const bawah = (
    <div className="space-y-1 text-[13px]">
      <Link to="/" className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-white/60 hover:text-white">
        <Icon name="home" className="size-4" /> Halaman awal
      </Link>
      <button
        type="button"
        onClick={() => {
          if (window.confirm('Kembalikan semua data demo ke kondisi awal?')) {
            resetDemo()
            notify('Data demo di-reset')
            nav('/')
          }
        }}
        className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-white/60 hover:text-white"
      >
        <Icon name="refresh" className="size-4" /> Reset data demo
      </button>
      <button
        type="button"
        onClick={() => {
          logoutAdmin()
          nav('/admin/masuk')
        }}
        className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-white/60 hover:text-white"
      >
        <Icon name="logout" className="size-4" /> Keluar
      </button>
    </div>
  )

  return (
    <div className="min-h-dvh bg-bg lg:flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col w-[250px] shrink-0 bg-night p-4 sticky top-0 h-dvh">
        <div className="px-2 pb-5 pt-1">
          <div className="text-white font-extrabold text-[18px] tracking-tight">🛵 TitipKota</div>
          <div className="text-white/50 text-[12px]">Panel Admin</div>
        </div>
        {menu}
        <div className="mt-auto pt-4 border-t border-white/10">{bawah}</div>
      </aside>

      {/* Topbar HP */}
      <div className="lg:hidden sticky top-0 z-30 bg-night text-white">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <div className="font-extrabold tracking-tight">🛵 TitipKota</div>
            <div className="text-[11px] text-white/50">Panel Admin</div>
          </div>
          <button type="button" onClick={() => setBuka(!buka)} className="size-9 rounded-xl bg-white/10 grid place-items-center relative" aria-label="Menu">
            <Icon name={buka ? 'x' : 'menu'} />
            {pending > 0 && !buka && <span className="absolute -top-1 -right-1 size-4 rounded-full bg-accent text-[10px] font-bold grid place-items-center">{pending}</span>}
          </button>
        </div>
        {buka && (
          <div className="px-3 pb-4 space-y-3">
            {menu}
            <div className="pt-3 border-t border-white/10">{bawah}</div>
          </div>
        )}
      </div>

      <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
