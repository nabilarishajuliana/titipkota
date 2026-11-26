// Bingkai HP untuk halaman penitip & penjastip. Di layar lebar tampil sebagai mockup HP
// dengan panel simulasi di samping; di HP asli tampil penuh layar.
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Icon } from './Icon'

const AKUN_DEMO = [
  { peran: 'Penitip', id: '0812-3456-7890', pin: '123456' },
  { peran: 'Penjastip', id: '0813-5566-7788', pin: '123456' },
  { peran: 'Admin', id: 'admin', pin: 'admin123' },
]

function PanelSimulasi() {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const { resetDemo, notify } = useApp()
  const peran = pathname.startsWith('/penjastip') ? 'Penjastip' : 'Penitip'
  const tautan = [
    { to: '/', label: 'Halaman awal', icon: 'home' },
    { to: '/cari', label: 'Sebagai Penitip', icon: 'bag', aktif: peran === 'Penitip' },
    { to: '/penjastip', label: 'Sebagai Penjastip', icon: 'truck', aktif: peran === 'Penjastip' },
    { to: '/admin', label: 'Sebagai Admin', icon: 'shield' },
  ]
  return (
    <aside className="hidden lg:flex flex-col w-[290px] shrink-0 self-center">
      <Link to="/" className="text-[22px] font-extrabold tracking-tight text-ink">
        🛵 TitipKota
      </Link>
      <div className="text-[12.5px] text-ink2 mt-1 leading-relaxed">
        Mode simulasi. Kamu sedang melihat aplikasi sebagai <b className="text-primary-dark">{peran}</b>.
      </div>

      <div className="mt-5 bg-white/80 backdrop-blur rounded-2xl p-2 shadow-card">
        {tautan.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-semibold ${
              t.aktif ? 'bg-primary text-white' : 'text-ink2 hover:bg-line2'
            }`}
          >
            <Icon name={t.icon} className="size-[18px]" /> {t.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 bg-white/80 backdrop-blur rounded-2xl p-4 shadow-card">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink3 mb-2">Akun demo</div>
        {AKUN_DEMO.map((a) => (
          <div key={a.peran} className="flex justify-between text-[12.5px] py-1">
            <span className="font-semibold text-ink2">{a.peran}</span>
            <span className="font-mono text-ink">
              {a.id} · {a.pin}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 text-[12px] text-ink2 leading-relaxed bg-primary-soft rounded-2xl p-4">
        💡 Buka dua tab — satu sebagai penitip, satu sebagai penjastip. Perubahan (pesanan baru, ACC, centang belanja) langsung
        tersinkron.
      </div>

      <button
        type="button"
        onClick={() => {
          if (window.confirm('Kembalikan semua data demo ke kondisi awal?')) {
            resetDemo()
            notify('Data demo sudah di-reset')
            nav('/')
          }
        }}
        className="mt-4 flex items-center justify-center gap-2 text-[12.5px] font-semibold text-ink2 hover:text-bad"
      >
        <Icon name="refresh" className="size-4" /> Reset data demo
      </button>
    </aside>
  )
}

export default function PhoneShell() {
  return (
    <div className="min-h-dvh md:sim-bg md:flex md:items-center md:justify-center md:gap-12 md:p-6">
      <PanelSimulasi />
      <div className="relative w-full h-dvh md:w-[400px] md:h-[min(860px,calc(100dvh-48px))] md:rounded-[40px] md:ring-[10px] md:ring-night md:shadow-lift overflow-hidden bg-bg isolate">
        <Outlet />
      </div>
    </div>
  )
}
