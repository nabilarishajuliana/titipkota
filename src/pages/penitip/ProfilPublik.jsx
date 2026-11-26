// Profil publik penjastip: titipkota.id/@username — link promosi untuk Status WA.
import { useApp } from '../../context/AppContext'
import { Screen, IconBtn } from '../../components/Screen'
import { Avatar, Button, Card, Empty, SecHead, Stat } from '../../components/ui'
import { TripCard } from '../../components/Bits'
import { infoTrip, isTerpercaya } from '../../lib/data'
import { salinTeks, useNow } from '../../lib/hooks'
import { angka, startOfDay } from '../../lib/format'
import { urlApp } from '../../lib/wa'

export default function ProfilPublik({ username }) {
  const { db, notify } = useApp()
  const now = useNow()
  const pj = db.penjastip.find((p) => p.username === username)

  if (!pj || pj.status !== 'aktif')
    return (
      <Screen title={`@${username}`} back="/cari">
        <Empty icon="🙈" title="Penjastip tidak ditemukan" action={<Button to="/cari" full={false} size="md">Cari penjastip lain</Button>}>
          Username ini belum terdaftar atau belum aktif.
        </Empty>
      </Screen>
    )

  const awal = startOfDay().getTime()
  const trips = db.trips
    .filter((t) => t.penjastipId === pj.id && t.status !== 'selesai' && new Date(t.berangkat).getTime() >= awal)
    .map((t) => ({ trip: t, info: infoTrip(db, t, now) }))
  const tripSelesai = pj.tripSelesai + db.trips.filter((t) => t.penjastipId === pj.id && t.status === 'selesai').length

  return (
    <Screen
      title={`@${pj.username}`}
      back="/cari"
      right={
        <IconBtn
          icon="link"
          label="Salin link"
          onClick={async () => notify((await salinTeks(urlApp(`/@${pj.username}`))) ? 'Link profil disalin' : 'Gagal menyalin', 'ok')}
        />
      }
    >
      <div className="bg-linear-to-br from-primary to-primary-dark text-white text-center px-5 pt-7 pb-6">
        <Avatar nama={pj.nama} warna={pj.warna} foto={pj.foto} size="lg" className="mx-auto ring-4 ring-white/25" />
        <div className="mt-3 text-[20px] font-extrabold tracking-tight">{pj.nama}</div>
        <div className="text-[13px] opacity-85">
          @{pj.username} · {pj.desa}, {pj.kabupaten}
        </div>
        <div className="mt-3 flex justify-center gap-2 flex-wrap text-[11.5px] font-bold">
          {pj.jumlahUlasan > 0 && <span className="bg-white/20 px-2.5 py-1 rounded-full">★ {pj.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 })}</span>}
          <span className="bg-white/20 px-2.5 py-1 rounded-full">✓ Terverifikasi</span>
          {isTerpercaya(pj) && <span className="bg-white/20 px-2.5 py-1 rounded-full">🛡 Terpercaya</span>}
          <span className="bg-white/20 px-2.5 py-1 rounded-full">Sejak {pj.sejak}</span>
        </div>
      </div>

      <div className="p-4">
        {pj.bio && (
          <Card flat>
            <p className="text-[14px] leading-relaxed">“{pj.bio}”</p>
          </Card>
        )}
        <div className="grid grid-cols-3 gap-2.5 mt-3">
          <Stat n={angka(tripSelesai)} l="Trip selesai" />
          <Stat n={angka(pj.totalOrderan)} l="Orderan" />
          <Stat n={pj.jumlahUlasan || '—'} l="Ulasan" />
        </div>

        <SecHead title={`Trip aktif (${trips.length})`} />
        {trips.length ? (
          <div className="space-y-3">
            {trips.map(({ trip, info }) => (
              <TripCard key={trip.id} trip={trip} pj={pj} info={info} to={`/t/${trip.kode}`} />
            ))}
          </div>
        ) : (
          <Card flat className="text-center text-[13px] text-ink3">Belum ada trip yang dibuka. Cek lagi nanti, ya.</Card>
        )}

        {pj.tokoLangganan && (
          <>
            <SecHead title="Biasa belanja di" />
            <Card className="py-1">
              {pj.tokoLangganan.split('\n').filter(Boolean).map((t) => (
                <div key={t} className="py-2.5 border-b border-line2 last:border-0 text-[14px] font-semibold">
                  🏪 {t}
                </div>
              ))}
            </Card>
          </>
        )}
        <div className="h-4" />
      </div>
    </Screen>
  )
}
