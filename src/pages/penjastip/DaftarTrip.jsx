// Daftar semua trip milik penjastip: aktif & riwayat.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen } from '../../components/Screen'
import { NavPenjastip } from '../../components/Nav'
import { Badge, Button, Empty, KategoriBadge, Segmented } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { infoTrip } from '../../lib/data'
import { hariLabel, jam, rupiah } from '../../lib/format'
import { useNow } from '../../lib/hooks'

export default function DaftarTrip() {
  const me = useMePenjastip()
  const { db } = useApp()
  const now = useNow()
  const [tab, setTab] = useState('aktif')

  const semua = db.trips
    .filter((t) => t.penjastipId === me.id)
    .map((t) => ({ t, info: infoTrip(db, t, now) }))
    .sort((a, b) => new Date(b.t.berangkat) - new Date(a.t.berangkat))
  const aktif = semua.filter((x) => x.t.status !== 'selesai')
  const riwayat = semua.filter((x) => x.t.status === 'selesai')
  const daftar = tab === 'aktif' ? aktif : riwayat

  return (
    <Screen
      title="Trip Saya"
      subtitle={`${semua.length} trip · ${aktif.length} aktif`}
      nav={<NavPenjastip />}
      right={
        me.status === 'aktif' && (
          <Button to="/penjastip/trip/baru" size="sm" full={false} icon="plus">
            Buat
          </Button>
        )
      }
    >
      <div className="p-4">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'aktif', label: `Aktif (${aktif.length})` },
            { value: 'riwayat', label: `Riwayat (${riwayat.length})` },
          ]}
        />
        {daftar.length ? (
          <div className="space-y-2.5 mt-3">
            {daftar.map(({ t, info }) => (
              <Link key={t.id} to={`/penjastip/trip/${t.id}`} className="block bg-white rounded-2xl shadow-card p-3.5">
                <div className="flex items-center gap-2 justify-between">
                  <KategoriBadge kategori={t.kategori} />
                  <Badge tone={info.tone}>{info.label}</Badge>
                </div>
                <div className="text-[15.5px] font-bold tracking-tight mt-2 leading-snug">{t.tujuan}</div>
                <div className="text-[12px] text-ink3 mt-0.5">
                  {hariLabel(t.berangkat)} · {jam(t.berangkat)} · {t.kode}
                </div>
                <div className="grid grid-cols-4 gap-1 mt-3 pt-3 border-t border-line2 text-center">
                  {[
                    [info.terisi, 'penitip'],
                    [info.review, 'review', info.review ? 'text-warn' : ''],
                    [info.lunas, 'lunas', 'text-ok'],
                    [info.omzet ? rupiah(info.omzet).replace('Rp ', '') : '0', 'omzet (Rp)'],
                  ].map(([n, l, c]) => (
                    <div key={l}>
                      <div className={`text-[15px] font-extrabold ${c || ''}`}>{n}</div>
                      <div className="text-[10.5px] text-ink3">{l}</div>
                    </div>
                  ))}
                </div>
                {info.review > 0 && (
                  <div className="mt-2.5 text-[12px] font-bold text-warn inline-flex items-center gap-1">
                    <Icon name="bell" className="size-3.5" /> {info.review} titipan menunggu review
                  </div>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <Empty
            icon={tab === 'aktif' ? '🛵' : '📦'}
            title={tab === 'aktif' ? 'Belum ada trip aktif' : 'Belum ada riwayat trip'}
            action={tab === 'aktif' && me.status === 'aktif' && <Button to="/penjastip/trip/baru" full={false} size="md" icon="plus">Buka trip baru</Button>}
          >
            {tab === 'aktif' ? 'Buka trip setiap kali kamu mau ke kota.' : 'Trip yang sudah kamu selesaikan muncul di sini.'}
          </Empty>
        )}
      </div>
    </Screen>
  )
}
