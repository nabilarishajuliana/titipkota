// Beranda penjastip: trip aktif, daftar yang perlu ditindak, statistik minggu ini.
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen } from '../../components/Screen'
import { NavPenjastip } from '../../components/Nav'
import { Avatar, Badge, Button, Card, InfoBox, KategoriBadge, SecHead, Stat, StatusBadge } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { infoTrip } from '../../lib/data'
import { hitungPesanan } from '../../lib/calc'
import { hariLabel, jam, namaPendek, rupiah, rupiahPendek, sisaWaktu, tanggalPanjang } from '../../lib/format'
import { kunciPeriode, statPenjastip } from '../../lib/komisi'
import { useNow } from '../../lib/hooks'
import { bukaWA, pesanBagikanTrip } from '../../lib/wa'

const PRIORITAS = { review: 0, menunggu_dp: 1, selesai_belanja: 2, menunggu_pelunasan: 3 }
const AKSI = {
  review: 'Review titipan',
  menunggu_dp: 'Tunggu DP, tandai kalau sudah masuk',
  selesai_belanja: 'Kirim tagihan akhir',
  menunggu_pelunasan: 'Belum dilunasi',
}

function MenungguVerifikasi({ me }) {
  const { logoutPenjastip } = useApp()
  return (
    <Screen nav={<NavPenjastip />}>
      <div className="p-5 pt-12 text-center">
        <div className="text-[56px]">⏳</div>
        <h1 className="text-[21px] font-extrabold tracking-tight mt-2">Akun sedang diverifikasi</h1>
        <p className="text-[13.5px] text-ink2 mt-2 leading-relaxed">
          Halo {namaPendek(me.nama)}! Pendaftaranmu sudah kami terima. Tim TitipKota akan memeriksa data kamu maksimal 1×24 jam. Setelah disetujui, kamu bisa
          langsung buka trip.
        </p>
        <Card flat className="mt-5 text-left">
          <div className="text-[12.5px] text-ink2 space-y-1">
            <div><b>Nama:</b> {me.nama}</div>
            <div><b>Link promosi:</b> titipkota.id/@{me.username}</div>
            <div><b>Desa:</b> {me.desa}</div>
          </div>
        </Card>
        <InfoBox className="mt-4 text-left" icon="🧪">
          <b>Untuk simulasi:</b> buka halaman <Link to="/admin/verifikasi" className="underline font-bold">Admin → Verifikasi</Link> (admin / admin123), lalu setujui
          akun ini.
        </InfoBox>
        <Button variant="ghost" className="mt-4" icon="logout" onClick={logoutPenjastip}>
          Keluar
        </Button>
      </div>
    </Screen>
  )
}

export default function Dashboard() {
  const me = useMePenjastip()
  const { db } = useApp()
  const now = useNow()

  if (me.status === 'pending_verif' || me.status === 'nonaktif') return <MenungguVerifikasi me={me} />

  const trips = db.trips.filter((t) => t.penjastipId === me.id)
  const tripMap = new Map(trips.map((t) => [t.id, t]))
  const aktif = trips
    .filter((t) => t.status !== 'selesai')
    .map((t) => ({ t, info: infoTrip(db, t, now) }))
    .sort((a, b) => Number(b.info.buka) - Number(a.info.buka) || new Date(a.t.berangkat) - new Date(b.t.berangkat))
  const utama = aktif[0]

  const tindakan = db.pesanan
    .filter((p) => tripMap.has(p.tripId) && p.status in PRIORITAS)
    .sort((a, b) => PRIORITAS[a.status] - PRIORITAS[b.status])

  const stat = statPenjastip(db, me.id, kunciPeriode())

  return (
    <Screen
      nav={<NavPenjastip />}
      header={
        <div className="shrink-0 flex items-center gap-3 px-4 pt-4 pb-3 bg-bg">
          <Link to="/penjastip/profil">
            <Avatar nama={me.nama} warna={me.warna} foto={me.foto} size="sm" />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="text-[16px] font-bold tracking-tight truncate">Halo, {namaPendek(me.nama)} 👋</div>
            <div className="text-[11.5px] text-ink3">{tanggalPanjang(new Date().toISOString())}</div>
          </div>
          <Link to="/" aria-label="Halaman awal" className="size-9 rounded-[10px] grid place-items-center bg-white shadow-card text-ink2">
            <Icon name="home" className="size-[18px]" />
          </Link>
        </div>
      }
    >
      <div className="px-4 pb-4">
        {/* Trip utama */}
        {utama ? (
          <div className="rounded-2xl p-4 text-white bg-linear-to-br from-primary to-primary-dark shadow-[0_8px_24px_rgba(42,157,143,.3)] relative overflow-hidden">
            <div className="absolute -right-10 -top-12 size-40 rounded-full bg-white/[.08]" />
            <div className="relative flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold bg-white/20 px-2.5 py-1 rounded-full">
                {utama.info.buka ? '● TRIP BUKA' : `● ${utama.info.label.toUpperCase()}`}
              </span>
              <span className="text-[12px] font-semibold opacity-90">
                {hariLabel(utama.t.berangkat)} · {jam(utama.t.berangkat)}
              </span>
            </div>
            <div className="relative mt-3 text-[19px] font-extrabold tracking-tight leading-snug">{utama.t.tujuan}</div>
            <div className="relative text-[12.5px] opacity-90 mt-0.5">
              {utama.t.kategori === 'katalog' ? '🧾 Katalog' : '✍️ Titip bebas'} · ongkos {utama.t.ongkosPersen}%
              {utama.info.buka && sisaWaktu(utama.t.deadline, now) ? ` · tutup ${sisaWaktu(utama.t.deadline, now)}` : ''}
            </div>
            <div className="relative grid grid-cols-4 gap-1 mt-4 pt-3.5 border-t border-white/20">
              {[
                [utama.info.terisi, 'penitip'],
                [utama.info.review, 'review'],
                [utama.info.menungguDP, 'tunggu DP'],
                [utama.info.dikonfirmasi + utama.info.dibelanjakan, 'siap belanja'],
              ].map(([n, l]) => (
                <div key={l}>
                  <div className="text-[21px] font-extrabold leading-none">{n}</div>
                  <div className="text-[10.5px] opacity-85 mt-1">{l}</div>
                </div>
              ))}
            </div>
            <div className="relative flex gap-2 mt-4">
              <Button variant="glass" size="md" icon="share" className="flex-1" onClick={() => bukaWA(null, pesanBagikanTrip(utama.t, me))}>
                Bagikan
              </Button>
              <Button variant="white" size="md" className="flex-[1.4]" to={`/penjastip/trip/${utama.t.id}`}>
                Kelola Trip
              </Button>
            </div>
          </div>
        ) : (
          <Card tint className="text-center py-6">
            <div className="text-4xl">🛵</div>
            <div className="text-[15px] font-bold text-primary-dark mt-2">Belum ada trip aktif</div>
            <p className="text-[12.5px] text-primary-dark/80 mt-1">Mau ke kota? Buka trip supaya tetangga bisa nitip.</p>
          </Card>
        )}

        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <Button to="/penjastip/trip/baru" icon="plus" size="md">
            Buka Trip Baru
          </Button>
          <Button to="/penjastip/trip" variant="ghost" icon="list" size="md">
            Semua Trip
          </Button>
        </div>

        {/* Perlu ditindak */}
        <SecHead
          title={`Perlu ditindak (${tindakan.length})`}
          action={tindakan.length > 5 && <Link to="/penjastip/trip" className="text-[12.5px] font-semibold text-primary">Lihat semua</Link>}
        />
        {tindakan.length ? (
          <Card className="py-1">
            {tindakan.slice(0, 5).map((p) => {
              const t = tripMap.get(p.tripId)
              const c = hitungPesanan(p, t)
              return (
                <Link key={p.id} to={`/penjastip/trip/${t.id}/pesanan/${p.id}`} className="flex items-center gap-3 py-3 border-b border-line2 last:border-0">
                  <Avatar nama={p.penitipNama} size="xs" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold truncate">{p.penitipNama}</div>
                    <div className="text-[11.5px] text-ink3 truncate">
                      {AKSI[p.status]} · {t.tujuan}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={p.status} />
                    <div className="text-[11.5px] font-bold mt-1">
                      {p.status === 'menunggu_dp' ? rupiah(p.depositNominal) : p.status === 'review' ? `${p.items.length} barang` : rupiah(c.tagihanAkhir)}
                    </div>
                  </div>
                </Link>
              )
            })}
          </Card>
        ) : (
          <Card flat className="text-center text-[13px] text-ink3">Semua beres 🎉 Tidak ada yang perlu ditindak.</Card>
        )}

        {/* Statistik */}
        <SecHead title="Minggu ini" action={<Link to="/penjastip/profil" className="text-[12.5px] font-semibold text-primary">Komisi</Link>} />
        <div className="grid grid-cols-3 gap-2.5">
          <Stat n={stat.orderan} l="Orderan lunas" />
          <Stat n={rupiahPendek(stat.ongkos)} l="Untung ongkos" tone="text-primary-dark" />
          <Stat n={rupiahPendek(stat.komisi)} l="Komisi app" tone="text-accent" />
        </div>
        <p className="text-[11.5px] text-ink3 mt-2">
          Omzet belanja minggu ini {rupiah(stat.omzet)}. Komisi Rp500/orderan ditagih tiap Senin.
        </p>

        {/* Trip lain */}
        {aktif.length > 1 && (
          <>
            <SecHead title="Trip aktif lainnya" />
            <Card className="py-1">
              {aktif.slice(1).map(({ t, info }) => (
                <Link key={t.id} to={`/penjastip/trip/${t.id}`} className="flex items-center gap-3 py-3 border-b border-line2 last:border-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <KategoriBadge kategori={t.kategori} />
                    </div>
                    <div className="text-[14px] font-semibold truncate mt-1">{t.tujuan}</div>
                    <div className="text-[11.5px] text-ink3">
                      {hariLabel(t.berangkat)} · {info.terisi} penitip
                    </div>
                  </div>
                  <Badge tone={info.tone}>{info.label}</Badge>
                  <Icon name="chevron" className="size-4 text-ink3" />
                </Link>
              ))}
            </Card>
          </>
        )}
      </div>
    </Screen>
  )
}
