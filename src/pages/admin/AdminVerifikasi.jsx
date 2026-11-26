// Verifikasi pendaftar penjastip + daftar semua penjastip (aktifkan / nonaktifkan).
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, Button } from '../../components/ui'
import { Panel } from './AdminDashboard'
import { formatHP, waktuRelatif } from '../../lib/format'
import { isTerpercaya } from '../../lib/data'

const LABEL = {
  aktif: ['Aktif', 'ok'],
  pending_verif: ['Menunggu', 'warn'],
  nonaktif: ['Nonaktif', 'gray'],
  ditolak: ['Ditolak', 'bad'],
}

export default function AdminVerifikasi() {
  const { db, verifikasiPenjastip, setStatusPenjastip, notify } = useApp()
  const [tolakId, setTolakId] = useState(null)
  const [alasan, setAlasan] = useState('')
  const pending = db.penjastip.filter((p) => p.status === 'pending_verif')
  const lain = db.penjastip.filter((p) => p.status !== 'pending_verif')
  const jumlahTrip = (id) => db.trips.filter((t) => t.penjastipId === id).length

  return (
    <div>
      <h1 className="text-[24px] font-extrabold tracking-tight">Penjastip</h1>
      <p className="text-[13px] text-ink3 mb-5">Verifikasi pendaftar baru supaya penitip yakin penjastip di TitipKota aman.</p>

      <Panel title={`Menunggu verifikasi (${pending.length})`}>
        {pending.length ? (
          <div className="grid md:grid-cols-2 gap-3">
            {pending.map((p) => (
              <div key={p.id} className="rounded-2xl border border-line p-4">
                <div className="flex gap-3 items-start">
                  <Avatar nama={p.nama} warna={p.warna} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-bold">{p.nama}</div>
                    <div className="text-[12px] text-ink3">
                      @{p.username} · {p.desa}
                    </div>
                    <div className="text-[12px] text-ink3">
                      {formatHP(p.hp)} · daftar {waktuRelatif(p.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 rounded-xl bg-line2 px-3 py-2.5 text-[13px] leading-relaxed">“{p.bio || '-'}”</div>
                {tolakId === p.id ? (
                  <div className="mt-3 space-y-2">
                    <input
                      value={alasan}
                      onChange={(e) => setAlasan(e.target.value)}
                      placeholder="Alasan penolakan (misal: data tidak lengkap)"
                      className="w-full px-3 py-2.5 rounded-xl border-[1.5px] border-line text-[13.5px] focus:outline-none focus:border-primary"
                    />
                    <div className="flex gap-2">
                      <Button size="md" variant="ghost" className="flex-1" onClick={() => setTolakId(null)}>
                        Batal
                      </Button>
                      <Button
                        size="md"
                        variant="danger"
                        className="flex-1"
                        onClick={() => {
                          verifikasiPenjastip(p.id, false, alasan)
                          setTolakId(null)
                          setAlasan('')
                          notify(`${p.nama} ditolak`)
                        }}
                      >
                        Konfirmasi tolak
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 mt-3">
                    <Button size="md" variant="ghost" className="flex-1 text-bad" onClick={() => setTolakId(p.id)}>
                      Tolak
                    </Button>
                    <Button
                      size="md"
                      className="flex-[1.6]"
                      icon="check"
                      onClick={() => {
                        verifikasiPenjastip(p.id, true)
                        notify(`${p.nama} disetujui & bisa mulai buka trip`)
                      }}
                    >
                      Setujui
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] text-ink3">Tidak ada pendaftar yang menunggu. Coba daftar akun penjastip baru untuk menguji alur ini.</p>
        )}
      </Panel>

      <Panel title={`Semua penjastip (${lain.length})`} className="mt-4">
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-[13px] min-w-[680px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink3">
                <th className="pb-2 font-bold">Penjastip</th>
                <th className="pb-2 font-bold">Desa</th>
                <th className="pb-2 font-bold">Rating</th>
                <th className="pb-2 font-bold text-right">Trip</th>
                <th className="pb-2 font-bold">Status</th>
                <th className="pb-2 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {lain.map((p) => {
                const [l, tone] = LABEL[p.status] || [p.status, 'gray']
                return (
                  <tr key={p.id} className="border-t border-line2">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar nama={p.nama} warna={p.warna} foto={p.foto} size="xs" />
                        <div>
                          <div className="font-semibold">{p.nama}</div>
                          <div className="text-[11.5px] text-ink3">@{p.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-ink2">{p.desa}</td>
                    <td className="py-2.5">
                      {p.jumlahUlasan ? `★ ${p.rating} (${p.jumlahUlasan})` : '—'} {isTerpercaya(p) && <Badge tone="ok">Terpercaya</Badge>}
                    </td>
                    <td className="py-2.5 text-right font-bold">{jumlahTrip(p.id)}</td>
                    <td className="py-2.5">
                      <Badge tone={tone}>{l}</Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      {p.status === 'aktif' && (
                        <button type="button" className="text-[12.5px] font-bold text-bad" onClick={() => { setStatusPenjastip(p.id, 'nonaktif'); notify(`${p.nama} dinonaktifkan`) }}>
                          Nonaktifkan
                        </button>
                      )}
                      {(p.status === 'nonaktif' || p.status === 'ditolak') && (
                        <button type="button" className="text-[12.5px] font-bold text-primary" onClick={() => { setStatusPenjastip(p.id, 'aktif'); notify(`${p.nama} diaktifkan`) }}>
                          Aktifkan
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
