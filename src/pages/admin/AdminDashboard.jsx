// Dashboard admin: metrik utama, antrean verifikasi, trip berjalan, komisi, status BEP.
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, KategoriBadge } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { infoTrip, penjastipOf } from '../../lib/data'
import { BIAYA_TETAP_BULANAN } from '../../lib/calc'
import { daftarPeriode, rekapKomisi } from '../../lib/komisi'
import { hariLabel, jam, rupiah, startOfDay, tanggalPanjang, waktuRelatif } from '../../lib/format'
import { useNow } from '../../lib/hooks'

export function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`bg-white rounded-2xl shadow-card p-5 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Metrik({ label, nilai, sub, icon, tone = 'text-ink' }) {
  return (
    <div className="bg-white rounded-2xl shadow-card p-4">
      <div className="flex items-center justify-between text-ink3">
        <span className="text-[12px] font-semibold">{label}</span>
        <Icon name={icon} className="size-4" />
      </div>
      <div className={`text-[24px] font-extrabold tracking-tight mt-1.5 ${tone}`}>{nilai}</div>
      {sub && <div className="text-[11.5px] text-ink3 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function AdminDashboard() {
  const { db } = useApp()
  const now = useNow()
  const [ini, lalu, dua] = daftarPeriode(3)
  const rekapIni = rekapKomisi(db, ini.key)
  const rekapLalu = rekapKomisi(db, lalu.key)
  const rekapDua = rekapKomisi(db, dua.key)
  const sum = (r, k) => r.reduce((s, x) => s + x[k], 0)

  const aktif = db.penjastip.filter((p) => p.status === 'aktif')
  const pending = db.penjastip.filter((p) => p.status === 'pending_verif')
  const awal = startOfDay().getTime()
  const tripJalan = db.trips
    .filter((t) => t.status !== 'selesai' && new Date(t.berangkat).getTime() >= awal)
    .map((t) => ({ t, pj: penjastipOf(db, t.penjastipId), info: infoTrip(db, t, now) }))
    .sort((a, b) => new Date(a.t.berangkat) - new Date(b.t.berangkat))

  const komisiIni = sum(rekapIni, 'komisi')
  const rataMinggu = (sum(rekapLalu, 'komisi') + sum(rekapDua, 'komisi')) / 2
  const proyeksiBulan = Math.round(rataMinggu * 4.33)
  const persenBEP = Math.min(100, Math.round((proyeksiBulan / BIAYA_TETAP_BULANAN) * 100))
  const bepTercapai = proyeksiBulan >= BIAYA_TETAP_BULANAN
  const belumBayar = rekapLalu.filter((r) => r.status !== 'lunas')

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-[13px] text-ink3">{tanggalPanjang(new Date().toISOString())}</p>
        </div>
        {pending.length > 0 && (
          <Link to="/admin/verifikasi" className="inline-flex items-center gap-2 bg-accent text-white text-[13px] font-bold px-4 py-2.5 rounded-xl">
            <Icon name="shield" className="size-4" /> {pending.length} penjastip menunggu verifikasi
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Metrik label="Penjastip aktif" nilai={aktif.length} sub={`BEP butuh 3–6 penjastip`} icon="users" tone="text-primary-dark" />
        <Metrik label="Trip berjalan" nilai={tripJalan.length} sub={`${tripJalan.filter((x) => x.info.buka).length} masih buka`} icon="truck" />
        <Metrik label="Orderan minggu ini" nilai={sum(rekapIni, 'orderan')} sub={`Omzet ${rupiah(sum(rekapIni, 'omzet'))}`} icon="bag" />
        <Metrik label="Komisi minggu ini" nilai={rupiah(komisiIni)} sub="Rp500 × orderan lunas" icon="cash" tone="text-accent" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-4">
        {/* BEP */}
        <Panel title="Kesehatan bisnis">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] text-ink2">Proyeksi komisi / bulan</span>
            <Badge tone={bepTercapai ? 'ok' : 'warn'}>{bepTercapai ? 'BEP tercapai' : 'Belum BEP'}</Badge>
          </div>
          <div className="text-[26px] font-extrabold tracking-tight mt-1">{rupiah(proyeksiBulan)}</div>
          <div className="h-2.5 rounded-full bg-line2 overflow-hidden mt-3">
            <div className={`h-full rounded-full ${bepTercapai ? 'bg-ok' : 'bg-warn'}`} style={{ width: `${persenBEP}%` }} />
          </div>
          <div className="flex justify-between text-[11.5px] text-ink3 mt-1.5">
            <span>Biaya tetap {rupiah(BIAYA_TETAP_BULANAN)}/bulan</span>
            <span>{persenBEP}%</span>
          </div>
          <p className="text-[12px] text-ink2 mt-3 leading-relaxed">
            Dihitung dari rata-rata komisi 2 minggu terakhir × 4,33. Biaya tetap: hosting, domain & perawatan.
          </p>
        </Panel>

        {/* Verifikasi */}
        <Panel title="Antrean verifikasi" action={<Link to="/admin/verifikasi" className="text-[12.5px] font-semibold text-primary">Kelola</Link>}>
          {pending.length ? (
            pending.slice(0, 4).map((p) => (
              <Link key={p.id} to="/admin/verifikasi" className="flex items-center gap-3 py-2.5 border-b border-line2 last:border-0">
                <Avatar nama={p.nama} warna={p.warna} size="xs" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-semibold truncate">{p.nama}</div>
                  <div className="text-[11.5px] text-ink3">
                    {p.desa} · {waktuRelatif(p.createdAt)}
                  </div>
                </div>
                <Badge tone="warn">Menunggu</Badge>
              </Link>
            ))
          ) : (
            <p className="text-[13px] text-ink3">Tidak ada pendaftar baru. 👍</p>
          )}
        </Panel>

        {/* Komisi minggu lalu */}
        <Panel title={`Komisi ${lalu.nama.toLowerCase()}`} action={<Link to="/admin/komisi" className="text-[12.5px] font-semibold text-primary">Rekap</Link>}>
          <div className="text-[26px] font-extrabold tracking-tight">{rupiah(sum(rekapLalu, 'komisi'))}</div>
          <div className="text-[12px] text-ink3">{lalu.label} · {sum(rekapLalu, 'orderan')} orderan</div>
          <div className="mt-3 text-[12.5px]">
            {belumBayar.length ? (
              <span className="text-bad font-semibold">
                {belumBayar.length} penjastip belum bayar ({rupiah(sum(belumBayar, 'komisi'))})
              </span>
            ) : (
              <span className="text-ok font-semibold">Semua sudah lunas ✓</span>
            )}
          </div>
        </Panel>
      </div>

      {/* Trip berjalan */}
      <Panel title="Trip hari ini & mendatang" className="mt-4" action={<Link to="/admin/trip" className="text-[12.5px] font-semibold text-primary">Semua trip</Link>}>
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-[13px] min-w-[640px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink3">
                <th className="pb-2 font-bold">Penjastip</th>
                <th className="pb-2 font-bold">Tujuan</th>
                <th className="pb-2 font-bold">Kategori</th>
                <th className="pb-2 font-bold">Berangkat</th>
                <th className="pb-2 font-bold text-right">Penitip</th>
                <th className="pb-2 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {tripJalan.map(({ t, pj, info }) => (
                <tr key={t.id} className="border-t border-line2">
                  <td className="py-2.5 font-semibold">{pj?.nama}</td>
                  <td className="py-2.5 text-ink2 max-w-[220px] truncate">{t.tujuan}</td>
                  <td className="py-2.5">
                    <KategoriBadge kategori={t.kategori} />
                  </td>
                  <td className="py-2.5 text-ink2">
                    {hariLabel(t.berangkat)} {jam(t.berangkat)}
                  </td>
                  <td className="py-2.5 text-right font-bold">{info.terisi}</td>
                  <td className="py-2.5 text-right">
                    <Badge tone={info.tone}>{info.label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!tripJalan.length && <p className="text-[13px] text-ink3 py-3">Belum ada trip berjalan.</p>}
        </div>
      </Panel>
    </div>
  )
}
