// Rekap komisi mingguan per penjastip (Rp500 × orderan lunas) + tandai lunas / tagih via WA.
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, Chip } from '../../components/ui'
import { Panel, Metrik } from './AdminDashboard'
import { daftarPeriode, rekapKomisi } from '../../lib/komisi'
import { rupiah } from '../../lib/format'
import { bukaWA, pesanTagihKomisi } from '../../lib/wa'

export default function AdminKomisi() {
  const { db, setStatusKomisi, notify } = useApp()
  const periode = daftarPeriode(3)
  const [pk, setPk] = useState(periode[1].key)
  const pr = periode.find((p) => p.key === pk)
  const rekap = rekapKomisi(db, pk)
  const total = rekap.reduce((s, r) => s + r.komisi, 0)
  const lunas = rekap.filter((r) => r.status === 'lunas').reduce((s, r) => s + r.komisi, 0)

  return (
    <div>
      <h1 className="text-[24px] font-extrabold tracking-tight">Rekap Komisi</h1>
      <p className="text-[13px] text-ink3 mb-4">Komisi Rp500 per orderan lunas, ditagih ke penjastip setiap Senin.</p>

      <div className="flex gap-2 flex-wrap mb-4">
        {periode.map((p) => (
          <Chip key={p.key} active={pk === p.key} onClick={() => setPk(p.key)}>
            {p.nama} · {p.label}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Metrik label="Total komisi" nilai={rupiah(total)} sub={`${rekap.reduce((s, r) => s + r.orderan, 0)} orderan`} icon="cash" tone="text-primary-dark" />
        <Metrik label="Sudah dibayar" nilai={rupiah(lunas)} icon="check" tone="text-ok" />
        <Metrik label="Belum dibayar" nilai={rupiah(total - lunas)} icon="clock" tone={total - lunas ? 'text-bad' : 'text-ink3'} />
        <Metrik label="Penjastip ditagih" nilai={rekap.length} icon="users" />
      </div>

      <Panel title={`Per penjastip · ${pr.label}`} className="mt-4">
        {pr.berjalan && (
          <div className="mb-3 rounded-xl bg-warn-soft text-[#7A5308] text-[12.5px] px-3 py-2.5">
            Periode ini masih berjalan. Angka akan bertambah setiap ada pesanan yang ditandai lunas.
          </div>
        )}
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-[13px] min-w-[640px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink3">
                <th className="pb-2 font-bold">Penjastip</th>
                <th className="pb-2 font-bold text-right">Orderan</th>
                <th className="pb-2 font-bold text-right">Omzet</th>
                <th className="pb-2 font-bold text-right">Komisi</th>
                <th className="pb-2 font-bold">Status</th>
                <th className="pb-2 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rekap.map((r) => (
                <tr key={r.key} className="border-t border-line2">
                  <td className="py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar nama={r.pj.nama} warna={r.pj.warna} foto={r.pj.foto} size="xs" />
                      <div>
                        <div className="font-semibold">{r.pj.nama}</div>
                        <div className="text-[11.5px] text-ink3">@{r.pj.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 text-right font-bold">{r.orderan}</td>
                  <td className="py-2.5 text-right text-ink2">{rupiah(r.omzet)}</td>
                  <td className="py-2.5 text-right font-bold">{rupiah(r.komisi)}</td>
                  <td className="py-2.5">
                    {pr.berjalan ? <Badge tone="gray">Berjalan</Badge> : r.status === 'lunas' ? <Badge tone="ok">Lunas</Badge> : <Badge tone="bad">Belum bayar</Badge>}
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    {!pr.berjalan && r.status !== 'lunas' && (
                      <>
                        <button type="button" className="text-[12.5px] font-bold text-ink2 mr-3" onClick={() => bukaWA(r.pj.hp, pesanTagihKomisi(r.pj, pr.label, r.orderan, r.komisi))}>
                          Tagih WA
                        </button>
                        <button
                          type="button"
                          className="text-[12.5px] font-bold text-primary"
                          onClick={() => {
                            setStatusKomisi(r.key, 'lunas')
                            notify(`Komisi ${r.pj.nama} ditandai lunas`)
                          }}
                        >
                          Tandai lunas
                        </button>
                      </>
                    )}
                    {!pr.berjalan && r.status === 'lunas' && (
                      <button type="button" className="text-[12.5px] font-semibold text-ink3" onClick={() => setStatusKomisi(r.key, 'pending')}>
                        Batalkan
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rekap.length && <p className="text-[13px] text-ink3 py-4">Belum ada orderan di periode ini.</p>}
        </div>
      </Panel>
    </div>
  )
}
