// Bottom navigation untuk penitip & penjastip.
import { NavLink } from 'react-router-dom'
import { Icon } from './Icon'
import { useApp } from '../context/AppContext'

function BottomNav({ items }) {
  return (
    <nav className="shrink-0 grid bg-white border-t border-line pt-1.5 pb-[calc(8px+env(safe-area-inset-bottom))]" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-0.5 py-1 text-[10.5px] font-semibold ${isActive ? 'text-primary' : 'text-ink3'}`
          }
        >
          <span className="relative">
            <Icon name={it.icon} className="size-[22px]" />
            {it.badge ? (
              <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-accent text-white text-[9.5px] font-bold grid place-items-center">
                {it.badge}
              </span>
            ) : null}
          </span>
          {it.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function NavPenitip() {
  const { db, session } = useApp()
  const mine = db.pesanan.filter(
    (p) => (session.penitipId && p.penitipId === session.penitipId) || (session.guestOrders || []).includes(p.nomor),
  )
  const perlu = mine.filter((p) => p.status === 'menunggu_dp' || p.status === 'menunggu_pelunasan').length
  return (
    <BottomNav
      items={[
        { to: '/cari', icon: 'search', label: 'Cari' },
        { to: '/penitip/riwayat', icon: 'list', label: 'Pesananku', badge: perlu },
        { to: session.penitipId ? '/penitip/profil' : '/penitip/masuk', icon: 'user', label: 'Akun' },
      ]}
    />
  )
}

export function NavPenjastip() {
  const { db, session } = useApp()
  const tripIds = new Set(db.trips.filter((t) => t.penjastipId === session.penjastipId).map((t) => t.id))
  const review = db.pesanan.filter((p) => tripIds.has(p.tripId) && p.status === 'review').length
  return (
    <BottomNav
      items={[
        { to: '/penjastip', icon: 'home', label: 'Beranda', end: true },
        { to: '/penjastip/trip', icon: 'list', label: 'Trip', badge: review },
        { to: '/penjastip/profil', icon: 'user', label: 'Profil' },
      ]}
    />
  )
}
