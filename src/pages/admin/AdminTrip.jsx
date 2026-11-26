// Monitoring semua trip di platform.
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Badge, Chip, KategoriBadge } from '../../components/ui'
import { Panel } from './AdminDashboard'
import { infoTrip, penjastipOf } from '../../lib/data'
import { hariLabel, jam, rupiah } from '../../lib/format'
import { useNow } from '../../lib/hooks'

const FILTER = [
  { v: 'semua', l: 'Semua' },
  { v: 'buka', l: 'Buka' },
  { v: 'jalan', l: 'Berjalan' },
  { v: 'selesai', l: 'Selesai' },
]

export default function AdminTrip() {
  const { db } = useApp()
  const now = useNow()
  const [f, setF] = useState('semua')
  const [q, setQ] = useState('')

  const semua = db.trips
    .map((t) => ({ t, pj: penjastipOf(db, t.penjastipId), info: infoTrip(db, t, now) }))
    .sort((a, b) => new Date(b.t.berangkat) - new Date(a.t.berangkat))
  const daftar = semua.filter(({ t, pj, info }) => {
    if (f === 'buka' && !info.buka) return false
    if (f === 'jalan' && (t.status === 'selesai' || info.buka)) return false
    if (f === 'selesai' && t.status !== 'selesai') return false
    const kata = q.trim().toLowerCase()
    if (kata && !`${pj?.nama} ${t.tujuan} ${t.kode}`.toLowerCase().includes(kata)) return false
    return true
  })

  return (
    <div>
      <h1 className="text-[24px] font-extrabold tracking-tight">Monitoring Trip</h1>
      <p className="text-[13px] text-ink3 mb-5">Pantau semua trip untuk menjaga kualitas layanan.</p>
      <Panel
        title={`${daftar.length} trip`}
        action={
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari penjastip / tujuan / kode…"
            className="w-56 max-w-[50vw] px-3 py-2 rounded-xl border-[1.5px] border-line text-[13px] focus:outline-none focus:border-primary"
          />
        }
      >
        <div className="flex gap-2 mb-3 flex-wrap">
          {FILTER.map((x) => (
            <Chip key={x.v} active={f === x.v} onClick={() => setF(x.v)}>
              {x.l}
            </Chip>
          ))}
        </div>
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-[13px] min-w-[820px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink3">
                <th className="pb-2 font-bold">Kode</th>
                <th className="pb-2 font-bold">Penjastip</th>
                <th className="pb-2 font-bold">Tujuan</th>
                <th className="pb-2 font-bold">Kategori</th>
                <th className="pb-2 font-bold">Berangkat</th>
                <th className="pb-2 font-bold text-right">Penitip</th>
                <th className="pb-2 font-bold text-right">Review</th>
                <th className="pb-2 font-bold text-right">Lunas</th>
                <th className="pb-2 font-bold text-right">Omzet</th>
                <th className="pb-2 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map(({ t, pj, info }) => (
                <tr key={t.id} className="border-t border-line2">
                  <td className="py-2.5 font-mono text-[12px] text-ink2">{t.kode}</td>
                  <td className="py-2.5 font-semibold">{pj?.nama}</td>
                  <td className="py-2.5 text-ink2 max-w-[200px] truncate">{t.tujuan}</td>
                  <td className="py-2.5">
                    <KategoriBadge kategori={t.kategori} />
                  </td>
                  <td className="py-2.5 text-ink2 whitespace-nowrap">
                    {hariLabel(t.berangkat)} {jam(t.berangkat)}
                  </td>
                  <td className="py-2.5 text-right font-bold">{info.terisi}</td>
                  <td className={`py-2.5 text-right font-bold ${info.review ? 'text-warn' : 'text-ink3'}`}>{info.review}</td>
                  <td className="py-2.5 text-right font-bold text-ok">{info.lunas}</td>
                  <td className="py-2.5 text-right">{rupiah(info.omzet)}</td>
                  <td className="py-2.5 text-right">
                    <Badge tone={info.tone}>{info.label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!daftar.length && <p className="text-[13px] text-ink3 py-4">Tidak ada trip yang cocok.</p>}
        </div>
      </Panel>
    </div>
  )
}
