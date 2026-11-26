// Detail listing trip yang dilihat penitip (link yang dibagikan penjastip: /t/KODE).
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen, IconBtn } from '../../components/Screen'
import { Sheet } from '../../components/Overlay'
import { Avatar, Badge, Button, Card, Empty, InfoBox, KategoriBadge, KV, Rating, SecHead } from '../../components/ui'
import { TerpercayaBadge } from '../../components/Bits'
import { PhotoTile } from '../../components/Photo'
import { Icon } from '../../components/Icon'
import { cariTripKode, deskripsiDeposit, infoTrip, penjastipOf } from '../../lib/data'
import { hariLabel, jam, namaPendek, rupiah, sisaWaktu, waktuRelatif } from '../../lib/format'
import { salinTeks, useNow } from '../../lib/hooks'
import { bukaWA, pesanBagikanTrip, urlTrip } from '../../lib/wa'

export default function DetailListing() {
  const { kode } = useParams()
  const { db, notify } = useApp()
  const now = useNow()
  const [share, setShare] = useState(false)
  const [zoom, setZoom] = useState(null)
  const trip = cariTripKode(db, kode)

  if (!trip)
    return (
      <Screen title="Trip tidak ditemukan" back="/cari">
        <Empty icon="🧭" title="Link trip tidak valid" action={<Button to="/cari" full={false} size="md">Cari trip lain</Button>}>
          Kode {kode} tidak ada. Mungkin trip sudah dihapus atau link salah ketik.
        </Empty>
      </Screen>
    )

  const pj = penjastipOf(db, trip.penjastipId)
  const info = infoTrip(db, trip, now)
  const sisa = sisaWaktu(trip.deadline, now)
  const katalog = trip.kategori === 'katalog'

  return (
    <Screen
      title="Detail Trip"
      subtitle={trip.kode}
      back="/cari"
      right={<IconBtn icon="share" label="Bagikan" onClick={() => setShare(true)} />}
      footer={
        info.buka ? (
          <Button to={`/t/${trip.kode}/pesan`} icon={katalog ? 'cart' : 'edit'}>
            {katalog ? 'Pilih Barang' : 'Nitip Sekarang'}
          </Button>
        ) : (
          <Button disabled variant="ghost">
            {trip.status === 'selesai' ? 'Trip sudah selesai' : info.penuh ? 'Slot penitip sudah penuh' : 'Sudah tidak menerima pesanan'}
          </Button>
        )
      }
    >
      <div className="p-4">
        {/* Penjastip */}
        <Link to={`/@${pj.username}`} className="block">
          <Card className="flex gap-3.5 items-center">
            <Avatar nama={pj.nama} warna={pj.warna} foto={pj.foto} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <b className="text-[17px] tracking-tight">{pj.nama}</b>
              </div>
              <div className="text-[12px] text-ink3 mt-0.5">@{pj.username} · {pj.desa}</div>
              <div className="mt-2 flex gap-1.5 flex-wrap items-center text-[12px] font-semibold text-ink2">
                <Rating pj={pj} />
                <TerpercayaBadge pj={pj} />
                <Badge tone="gray">Sejak {pj.sejak}</Badge>
              </div>
            </div>
            <Icon name="chevron" className="size-4 text-ink3" />
          </Card>
        </Link>

        {/* Info trip */}
        <Card className="mt-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <KategoriBadge kategori={trip.kategori} />
            <Badge tone={info.tone}>{info.label}</Badge>
          </div>
          <div className="text-[18px] font-extrabold tracking-tight leading-snug">{trip.tujuan}</div>
          {trip.judul && <div className="text-[13px] text-ink2 mt-0.5">{trip.judul}</div>}
          <div className="mt-3 divide-y divide-line2">
            <KV k="🕘 Berangkat" v={`${hariLabel(trip.berangkat)} · ${jam(trip.berangkat)}`} />
            <KV
              k="⏰ Batas pesan"
              v={
                <span className={info.buka ? 'text-accent' : ''}>
                  {jam(trip.deadline)} {info.buka && sisa ? <span className="text-[11.5px] font-medium">({sisa})</span> : null}
                </span>
              }
            />
            <KV k="👥 Slot penitip" v={info.sisa == null ? `${info.terisi} penitip · tanpa batas` : `${info.terisi}/${trip.batasSlot} terisi`} />
            <KV k="💸 Ongkos jasa" v={`${trip.ongkosPersen}% dari total barang`} />
            <KV k="🔒 Deposit" v={deskripsiDeposit(trip)} />
          </div>
        </Card>

        {/* Catatan */}
        {trip.catatan && (
          <Card flat className="mt-3">
            <div className="text-[12px] font-bold text-ink2 mb-1.5">Keterangan dari {namaPendek(pj.nama)}</div>
            <p className="text-[14px] leading-relaxed">“{trip.catatan}”</p>
          </Card>
        )}

        {/* Foto pendukung (trip bebas) */}
        {!katalog && trip.fotoPendukung?.length > 0 && (
          <>
            <SecHead title="Foto pendukung" />
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4">
              {trip.fotoPendukung.map((f, i) => (
                <button key={i} type="button" onClick={() => setZoom(f)} className="shrink-0 w-[132px] text-left">
                  <PhotoTile foto={f} className="w-[132px] h-[100px] rounded-xl" />
                  {f.caption && <div className="text-[11.5px] text-ink2 mt-1 leading-snug line-clamp-2">{f.caption}</div>}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Katalog */}
        {katalog && (
          <>
            <SecHead title={`Katalog (${trip.katalog.length} barang)`} />
            <Card className="py-1">
              {trip.katalog.map((k) => (
                <div key={k.id} className="flex items-center gap-3 py-2.5 border-b border-line2 last:border-0">
                  <PhotoTile foto={k.foto} nama={k.nama} className="size-12 rounded-xl shrink-0" emojiSize="text-2xl" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold truncate">{k.nama}</div>
                    {k.desk && <div className="text-[11.5px] text-ink3 truncate">{k.desk}</div>}
                  </div>
                  <div className="text-[14px] font-bold text-primary-dark">{rupiah(k.harga)}</div>
                </div>
              ))}
            </Card>
          </>
        )}

        {/* Sudah nitip */}
        {info.aktif.length > 0 && (
          <>
            <SecHead title={`Sudah nitip (${info.aktif.length})`} />
            <Card className="py-1">
              {info.aktif.slice(0, 6).map((p) => (
                <div key={p.id} className="flex items-center gap-3 py-2.5 border-b border-line2 last:border-0">
                  <Avatar nama={p.penitipNama} size="xs" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-semibold">{namaPendek(p.penitipNama)}</div>
                    <div className="text-[11.5px] text-ink3">
                      {p.items.length} barang · {waktuRelatif(p.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </Card>
          </>
        )}

        <InfoBox className="mt-4" icon={katalog ? '🧾' : '💡'}>
          {katalog ? (
            <>Harga sudah pasti. Total = harga barang + ongkos {trip.ongkosPersen}%. {trip.deposit?.pakai && `Bayar DP ${trip.deposit.nilai}% di awal, sisanya setelah belanja.`}</>
          ) : (
            <>
              Kamu tulis sendiri titipannya. {namaPendek(pj.nama)} akan mengisi harga asli setelah belanja, lalu tagihan (+ ongkos {trip.ongkosPersen}%) dikirim
              lewat WhatsApp. {trip.deposit?.pakai && `Tanda jadi ${rupiah(trip.deposit.nilai)} dibayar setelah titipanmu di-ACC.`}
            </>
          )}
        </InfoBox>
        <div className="h-3" />
      </div>

      <Sheet open={share} onClose={() => setShare(false)} title="Bagikan trip ini">
        <p className="text-[13px] text-ink2 mb-3">Ajak tetangga atau keluarga yang mau nitip ke {namaPendek(pj.nama)}.</p>
        <div className="space-y-2.5">
          <Button variant="wa" icon="wa" onClick={() => bukaWA(null, pesanBagikanTrip(trip, pj))}>
            Bagikan ke WhatsApp
          </Button>
          <Button
            variant="ghost"
            icon="copy"
            onClick={async () => {
              notify((await salinTeks(urlTrip(trip))) ? 'Link trip disalin' : 'Gagal menyalin link', 'ok')
              setShare(false)
            }}
          >
            Salin link
          </Button>
        </div>
      </Sheet>

      <Sheet open={!!zoom} onClose={() => setZoom(null)} title={zoom?.caption || 'Foto'}>
        {zoom && <PhotoTile foto={zoom} className="w-full aspect-[4/3] rounded-2xl" emojiSize="text-7xl" />}
      </Sheet>
    </Screen>
  )
}
