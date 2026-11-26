// Detail trip = pusat kendali penjastip: info trip, review/ACC, tandai DP, daftar penitip, Mode Belanja.
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen, IconBtn } from '../../components/Screen'
import { Sheet } from '../../components/Overlay'
import TolakSheet from '../../components/TolakSheet'
import { Avatar, Badge, Button, Card, Empty, InfoBox, KategoriBadge, KV, SecHead, StatusBadge } from '../../components/ui'
import { PhotoTile } from '../../components/Photo'
import { Icon } from '../../components/Icon'
import { deskripsiDeposit, infoTrip, tripById } from '../../lib/data'
import { hitungPesanan } from '../../lib/calc'
import { hariLabel, jam, namaPendek, rupiah, sisaWaktu, waktuRelatif } from '../../lib/format'
import { salinTeks, useNow } from '../../lib/hooks'
import { bukaWA, pesanBagikanTrip, pesanTagihanDP, urlTrip } from '../../lib/wa'

const URUT_STATUS = ['review', 'menunggu_dp', 'dikonfirmasi', 'dibelanjakan', 'selesai_belanja', 'menunggu_pelunasan', 'lunas', 'ditolak']

export default function DetailTrip() {
  const { id } = useParams()
  const [sp, setSp] = useSearchParams()
  const me = useMePenjastip()
  const { db, accPesanan, tandaiDP, updateTrip, notify } = useApp()
  const nav = useNavigate()
  const now = useNow()
  const [tolak, setTolak] = useState(null)
  const [share, setShare] = useState(false)
  const [lihatKatalog, setLihatKatalog] = useState(false)
  const trip = tripById(db, id)

  if (!trip || trip.penjastipId !== me.id)
    return (
      <Screen title="Trip" back="/penjastip/trip">
        <Empty icon="🧭" title="Trip tidak ditemukan" action={<Button to="/penjastip/trip" full={false} size="md">Ke daftar trip</Button>} />
      </Screen>
    )

  const info = infoTrip(db, trip, now)
  const baru = sp.get('baru') === '1'
  const review = info.semua.filter((p) => p.status === 'review')
  const tungguDP = info.semua.filter((p) => p.status === 'menunggu_dp')
  const siap = info.dikonfirmasi + info.dibelanjakan
  const belanjaAda = siap + info.selesaiBelanja > 0
  const lainnya = info.semua
    .filter((p) => !['review', 'menunggu_dp'].includes(p.status))
    .sort((a, b) => URUT_STATUS.indexOf(a.status) - URUT_STATUS.indexOf(b.status))
  const semuaBeres = info.semua.length > 0 && info.semua.every((p) => ['lunas', 'ditolak'].includes(p.status))
  const sisa = sisaWaktu(trip.deadline, now)
  const tutupShare = () => {
    setShare(false)
    if (baru) setSp({}, { replace: true })
  }

  return (
    <Screen
      title="Detail Trip"
      subtitle={trip.kode}
      back="/penjastip/trip"
      right={<IconBtn icon="share" label="Bagikan" onClick={() => setShare(true)} />}
      footer={
        <Button
          to={belanjaAda ? `/penjastip/trip/${trip.id}/belanja` : undefined}
          disabled={!belanjaAda}
          variant="accent"
          icon="cart"
        >
          {belanjaAda ? `Mode Belanja · ${siap} penitip siap` : 'Mode Belanja (belum ada pesanan siap)'}
        </Button>
      }
    >
      <div className="p-4">
        {/* Info trip */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <KategoriBadge kategori={trip.kategori} />
            <Badge tone={info.tone}>{info.label}</Badge>
          </div>
          <div className="text-[19px] font-extrabold tracking-tight mt-2 leading-snug">{trip.tujuan}</div>
          {trip.judul && <div className="text-[13px] text-ink2">{trip.judul}</div>}
          <div className="mt-2 divide-y divide-line2">
            <KV k="Berangkat" v={`${hariLabel(trip.berangkat)} · ${jam(trip.berangkat)}`} />
            <KV k="Batas pesan" v={`${jam(trip.deadline)}${info.buka && sisa ? ` (${sisa})` : ''}`} />
            <KV k="Slot" v={trip.batasSlot ? `${info.terisi}/${trip.batasSlot} penitip` : `${info.terisi} penitip · tanpa batas`} />
            <KV k="Ongkos jasa" v={`${trip.ongkosPersen}%`} />
            <KV k="Deposit" v={deskripsiDeposit(trip)} />
          </div>
          <button
            type="button"
            onClick={async () => notify((await salinTeks(urlTrip(trip))) ? 'Link trip disalin' : 'Gagal menyalin')}
            className="mt-3 w-full flex items-center gap-2 rounded-xl bg-line2 px-3 py-2.5 text-left"
          >
            <Icon name="link" className="size-4 text-ink3 shrink-0" />
            <span className="flex-1 min-w-0 truncate text-[12.5px] font-mono text-ink2">{urlTrip(trip)}</span>
            <span className="text-[12px] font-bold text-primary">Salin</span>
          </button>
        </Card>

        <div className="grid grid-cols-4 gap-2 mt-3">
          {[
            [info.review, 'Review', 'text-warn'],
            [info.menungguDP, 'Tunggu DP', 'text-warn'],
            [siap, 'Siap belanja', 'text-primary-dark'],
            [info.lunas, 'Lunas', 'text-ok'],
          ].map(([n, l, c]) => (
            <div key={l} className="bg-white rounded-xl shadow-card py-2.5 text-center">
              <div className={`text-[19px] font-extrabold ${n ? c : 'text-ink3'}`}>{n}</div>
              <div className="text-[10px] text-ink3 font-semibold">{l}</div>
            </div>
          ))}
        </div>

        {trip.kategori === 'katalog' && (
          <InfoBox className="mt-3" icon="⚡">
            Trip katalog: pesanan otomatis diterima (tanpa review) karena barang & harga sudah kamu tentukan.
          </InfoBox>
        )}

        {/* Review */}
        {review.length > 0 && (
          <>
            <SecHead title={`Perlu review (${review.length})`} />
            <div className="space-y-2.5">
              {review.map((p) => (
                <Card key={p.id} className="border-l-4 border-warn">
                  <Link to={`/penjastip/trip/${trip.id}/pesanan/${p.id}`} className="flex items-center gap-2.5">
                    <Avatar nama={p.penitipNama} size="xs" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold truncate">{p.penitipNama}</div>
                      <div className="text-[11.5px] text-ink3">
                        {p.nomor} · {waktuRelatif(p.createdAt)}
                      </div>
                    </div>
                    <Icon name="chevron" className="size-4 text-ink3" />
                  </Link>
                  <ul className="mt-2.5 space-y-1">
                    {p.items.map((i) => (
                      <li key={i.id} className="text-[13px] flex gap-2">
                        <span className="text-ink3">•</span>
                        <span className="flex-1">
                          <b className="font-semibold">{i.nama}</b> ×{i.qty}
                          {i.catatan && <span className="text-warn font-semibold"> · {i.catatan}</span>}
                          {i.hargaEstimasi && <span className="text-ink3"> · ±{rupiah(i.hargaEstimasi)}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {p.catatan && <div className="mt-2 text-[12px] text-ink2 bg-line2 rounded-lg px-2.5 py-1.5">💬 {p.catatan}</div>}
                  <div className="flex gap-2 mt-3">
                    <Button variant="danger" size="md" className="flex-1" icon="x" onClick={() => setTolak(p)}>
                      Tolak
                    </Button>
                    <Button
                      size="md"
                      className="flex-[1.5]"
                      icon="check"
                      onClick={() => {
                        accPesanan(p.id)
                        notify(trip.deposit?.pakai ? 'Titipan di-ACC. Sekarang tagih tanda jadinya.' : 'Titipan di-ACC & dikonfirmasi.')
                        if (trip.deposit?.pakai) nav(`/penjastip/trip/${trip.id}/pesanan/${p.id}`)
                      }}
                    >
                      ACC Titipan
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Menunggu DP */}
        {tungguDP.length > 0 && (
          <>
            <SecHead title={`Menunggu ${trip.kategori === 'katalog' ? 'DP' : 'tanda jadi'} (${tungguDP.length})`} />
            <Card className="py-1">
              {tungguDP.map((p) => (
                <div key={p.id} className="py-3 border-b border-line2 last:border-0">
                  <Link to={`/penjastip/trip/${trip.id}/pesanan/${p.id}`} className="flex items-center gap-2.5">
                    <Avatar nama={p.penitipNama} size="xs" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-semibold truncate">{p.penitipNama}</div>
                      <div className="text-[11.5px] text-ink3">{p.items.length} barang · {p.nomor}</div>
                    </div>
                    <div className="text-[14px] font-extrabold text-accent">{rupiah(p.depositNominal)}</div>
                  </Link>
                  <div className="flex gap-2 mt-2.5">
                    <Button variant="ghost" size="sm" icon="wa" className="flex-1" onClick={() => bukaWA(p.penitipHp, pesanTagihanDP(p, trip, me))}>
                      Tagih via WA
                    </Button>
                    <Button
                      size="sm"
                      icon="check"
                      className="flex-1"
                      onClick={() => {
                        tandaiDP(p.id)
                        notify(`DP ${namaPendek(p.penitipNama)} diterima. Pesanan dikonfirmasi.`)
                      }}
                    >
                      DP diterima
                    </Button>
                  </div>
                </div>
              ))}
            </Card>
          </>
        )}

        {/* Semua penitip */}
        <SecHead title={`Penitip (${lainnya.length})`} />
        {lainnya.length ? (
          <Card className="py-1">
            {lainnya.map((p) => {
              const c = hitungPesanan(p, trip)
              return (
                <Link key={p.id} to={`/penjastip/trip/${trip.id}/pesanan/${p.id}`} className="flex items-center gap-3 py-3 border-b border-line2 last:border-0">
                  <Avatar nama={p.penitipNama} size="xs" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold truncate">{p.penitipNama}</div>
                    <div className="text-[11.5px] text-ink3 truncate">{p.items.map((i) => i.nama).join(', ')}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={p.status} />
                    <div className="text-[12px] font-bold mt-1">{c.totalBarang ? rupiah(c.totalBayar) : `${p.items.length} barang`}</div>
                  </div>
                </Link>
              )
            })}
          </Card>
        ) : (
          <Card flat className="text-center text-[13px] text-ink3">
            {info.semua.length ? 'Semua penitip masih di tahap review/DP.' : 'Belum ada penitip. Bagikan link trip ke Status WA!'}
          </Card>
        )}

        {/* Katalog */}
        {trip.kategori === 'katalog' && (
          <>
            <SecHead
              title={`Katalog (${trip.katalog.length} barang)`}
              action={
                <button type="button" onClick={() => setLihatKatalog(!lihatKatalog)} className="text-[12.5px] font-semibold text-primary">
                  {lihatKatalog ? 'Sembunyikan' : 'Lihat'}
                </button>
              }
            />
            {lihatKatalog && (
              <Card className="py-1">
                {trip.katalog.map((k) => (
                  <div key={k.id} className="flex items-center gap-3 py-2.5 border-b border-line2 last:border-0">
                    <PhotoTile foto={k.foto} nama={k.nama} className="size-11 rounded-xl" emojiSize="text-xl" />
                    <div className="flex-1 min-w-0 text-[13.5px] font-semibold truncate">{k.nama}</div>
                    <div className="text-[13.5px] font-bold">{rupiah(k.harga)}</div>
                  </div>
                ))}
              </Card>
            )}
          </>
        )}

        {/* Aksi trip */}
        <SecHead title="Pengaturan trip" />
        <div className="space-y-2.5">
          {trip.status === 'open' && (
            <Button
              variant="ghost"
              icon="x"
              onClick={() => {
                updateTrip(trip.id, { status: 'tutup' })
                notify('Trip ditutup. Tidak menerima pesanan baru.')
              }}
            >
              Tutup pesanan (stop terima titipan)
            </Button>
          )}
          {trip.status === 'tutup' && (
            <Button
              variant="ghost"
              icon="refresh"
              onClick={() => {
                updateTrip(trip.id, { status: 'open' })
                notify(info.lewat ? 'Trip dibuka lagi, tapi batas pesan sudah lewat.' : 'Trip dibuka lagi.')
              }}
            >
              Buka lagi pesanan
            </Button>
          )}
          {trip.status !== 'selesai' && (
            <Button
              variant={semuaBeres ? 'primary' : 'ghost'}
              icon="check"
              disabled={!semuaBeres}
              onClick={() => {
                updateTrip(trip.id, { status: 'selesai' })
                notify('Trip selesai & masuk riwayat 🎉')
                nav('/penjastip/trip')
              }}
            >
              Selesaikan trip
            </Button>
          )}
          {!semuaBeres && trip.status !== 'selesai' && (
            <p className="text-[11.5px] text-ink3 text-center">Trip bisa diselesaikan setelah semua pesanan lunas atau ditolak.</p>
          )}
        </div>
        <div className="h-3" />
      </div>

      {tolak && <TolakSheet pesanan={tolak} trip={trip} pj={me} onClose={() => setTolak(null)} />}

      <Sheet open={share || baru} onClose={tutupShare} title={baru ? 'Trip berhasil dibuka 🎉' : 'Bagikan trip'}>
        {baru && <p className="text-[13px] text-ink2 mb-3">Sekarang bagikan ke Status WA atau grup supaya tetangga bisa langsung nitip.</p>}
        <div className="space-y-2.5">
          <Button
            variant="wa"
            icon="wa"
            onClick={() => {
              bukaWA(null, pesanBagikanTrip(trip, me))
              tutupShare()
            }}
          >
            Bagikan ke WhatsApp
          </Button>
          <Button
            variant="ghost"
            icon="copy"
            onClick={async () => {
              notify((await salinTeks(urlTrip(trip))) ? 'Link trip disalin' : 'Gagal menyalin')
              tutupShare()
            }}
          >
            Salin link
          </Button>
          <Button variant="ghost" icon="eye" to={`/t/${trip.kode}`}>
            Lihat sebagai penitip
          </Button>
        </div>
      </Sheet>
    </Screen>
  )
}
