// Mode Belanja: dua tampilan untuk data yang sama.
// - Grouping: barang sama dari banyak penitip digabung (hemat bolak-balik toko), bisa dipisah (ungroup).
// - Per Penitip: centang per barang / centang semua, lalu "Selesai belanja" per penitip.
// Trip bebas: isi harga asli saat belanja. Trip katalog: harga sudah ada, cukup centang.
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen, TopBar } from '../../components/Screen'
import { Avatar, Button, Card, Check, Empty, HargaInput, InfoBox, Progress, Segmented, StatusBadge } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { kunciGrup, tripById } from '../../lib/data'
import { cekSiapSelesai, hitungPesanan } from '../../lib/calc'
import { angka, namaPendek, rupiah } from '../../lib/format'

function statusGabungan(entries) {
  const s = new Set(entries.map((e) => e.i.status))
  if (s.size === 1) return [...s][0]
  return 'campur'
}

function GrupCard({ g, trip, katalog }) {
  const { ubahItem, toggleUngroup, notify } = useApp()
  const st = statusGabungan(g.entries)
  const qty = g.entries.reduce((s, e) => s + e.i.qty, 0)
  const hargaUnik = [...new Set(g.entries.map((e) => e.i.hargaSatuan || null))]
  const harga = hargaUnik.length === 1 ? hargaUnik[0] : null
  const est = g.entries.find((e) => e.i.hargaEstimasi)?.i.hargaEstimasi
  const adaCatatan = g.entries.some((e) => e.i.catatan)
  const patch = (p) => ubahItem(g.entries.map((e) => ({ pesananId: e.p.id, itemId: e.i.id, patch: p })))

  const beli = () => {
    if (!katalog && !(harga > 0)) return notify('Isi harga satuan dulu', 'bad')
    patch({ status: 'dibeli' })
  }
  const toggle = () => (st === 'dibeli' ? patch({ status: 'menunggu' }) : beli())
  const done = st === 'dibeli'
  const tidak = st === 'tidak_ada'

  return (
    <div
      className={`rounded-2xl p-3.5 shadow-card border-l-4 transition ${
        done ? 'border-ok bg-[#FAFDFB]' : tidak ? 'border-bad bg-white opacity-75' : adaCatatan ? 'border-warn bg-white' : 'border-line bg-white'
      }`}
    >
      <div className="flex items-start gap-3">
        <Check checked={done} onClick={toggle} disabled={tidak} />
        <div className="flex-1 min-w-0">
          <div className={`text-[15.5px] font-bold tracking-tight leading-snug ${tidak ? 'line-through text-ink3' : ''}`}>{g.nama}</div>
          <div className="text-[12px] text-ink3 font-semibold mt-0.5">
            Ambil <b className="text-ink">{qty}</b> · {g.entries.length} penitip {g.pisah && <span className="text-accent">· dipisah</span>}
          </div>
        </div>
        {katalog && <div className="text-[13.5px] font-bold text-primary-dark">{rupiah(harga)}</div>}
      </div>

      <div className="mt-2.5 pt-2.5 border-t border-dashed border-line space-y-1.5">
        {g.entries.map(({ p, i }) => (
          <div key={i.id} className="flex items-center gap-2 text-[12.5px] text-ink2 flex-wrap">
            <span className="size-1.5 rounded-full bg-ink3 shrink-0" />
            <b className="text-ink font-semibold">{namaPendek(p.penitipNama)}</b> ×{i.qty}
            {i.catatan && <span className="text-[10.5px] font-bold bg-warn-soft text-warn px-1.5 py-0.5 rounded-md">📝 {i.catatan}</span>}
          </div>
        ))}
      </div>

      {!tidak && (
        <div className="flex gap-2 mt-3 items-center">
          {!katalog && (
            <HargaInput
              value={harga}
              onChange={(v) => patch({ hargaSatuan: v })}
              placeholder={est ? `± ${angka(est)} (perkiraan)` : 'Harga satuan'}
              className="flex-1"
              inputClassName={done ? 'bg-ok-soft border-ok text-ok' : ''}
            />
          )}
          <Button size="md" full={katalog} variant={done ? 'soft' : 'primary'} onClick={done ? () => patch({ status: 'menunggu' }) : beli} className={katalog ? 'flex-1' : ''}>
            {done ? '✓ Dibeli' : g.entries.length > 1 ? 'Beli semua' : 'Beli'}
          </Button>
        </div>
      )}

      <div className="flex gap-4 mt-2.5 text-[12px] font-semibold">
        <button type="button" onClick={() => patch({ status: tidak ? 'menunggu' : 'tidak_ada' })} className={tidak ? 'text-primary' : 'text-bad'}>
          {tidak ? '↺ Ternyata ada' : '✕ Tidak ada di toko'}
        </button>
        {g.entries.length > 1 && !g.pisah && (
          <button type="button" onClick={() => toggleUngroup(trip.id, g.base)} className="text-ink2 inline-flex items-center gap-1">
            <Icon name="split" className="size-3.5" /> Pisahkan
          </button>
        )}
        {g.pisah && (
          <button type="button" onClick={() => toggleUngroup(trip.id, g.base)} className="text-ink2 inline-flex items-center gap-1">
            <Icon name="merge" className="size-3.5" /> Gabungkan lagi
          </button>
        )}
        {!katalog && done && harga > 0 && <span className="ml-auto text-ink2">= {rupiah(harga * qty)}</span>}
      </div>
    </div>
  )
}

function PenitipCard({ p, trip, katalog }) {
  const { ubahItem, tambahItem, selesaiBelanja, notify } = useApp()
  const nav = useNavigate()
  const [tambah, setTambah] = useState(null)
  const c = hitungPesanan(p, trip)
  const siap = cekSiapSelesai(p, trip)
  const ubah = (i, patch) => ubahItem([{ pesananId: p.id, itemId: i.id, patch }])
  const centangSemua = () => {
    ubahItem(p.items.filter((i) => i.status === 'menunggu').map((i) => ({ pesananId: p.id, itemId: i.id, patch: { status: 'dibeli' } })))
    const tanpa = !katalog && p.items.some((i) => i.status !== 'tidak_ada' && !(i.hargaSatuan > 0))
    notify(tanpa ? 'Semua dicentang. Jangan lupa isi harga yang masih kosong.' : 'Semua barang dicentang', tanpa ? 'warn' : 'ok')
  }
  const selesai = () => {
    if (!siap.ok) {
      const bagian = []
      if (siap.belum) bagian.push(`${siap.belum} barang belum dicentang`)
      if (siap.tanpaHarga) bagian.push(`${siap.tanpaHarga} barang belum ada harga`)
      return notify(`Belum bisa: ${bagian.join(' & ')}`, 'bad')
    }
    selesaiBelanja([p.id])
    notify(`Belanja ${namaPendek(p.penitipNama)} selesai. Kirim tagihan akhirnya.`)
    nav(`/penjastip/trip/${trip.id}/pesanan/${p.id}`)
  }

  return (
    <Card className="p-3.5">
      <div className="flex items-center gap-2.5 mb-2">
        <Avatar nama={p.penitipNama} size="xs" />
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-bold truncate">{p.penitipNama}</div>
          <div className="text-[11.5px] text-ink3">
            {p.items.filter((i) => i.status !== 'menunggu').length}/{p.items.length} barang · {p.nomor}
          </div>
        </div>
        {siap.ok && <span className="text-[10.5px] font-bold bg-ok-soft text-ok px-2 py-1 rounded-full">Siap</span>}
      </div>

      <div>
        {p.items.map((i) => {
          const tidak = i.status === 'tidak_ada'
          const dibeli = i.status === 'dibeli'
          return (
            <div key={i.id} className="py-2.5 border-t border-line2">
              <div className="flex items-start gap-2.5">
                <Check size="sm" checked={dibeli} disabled={tidak} onClick={() => ubah(i, { status: dibeli ? 'menunggu' : 'dibeli' })} />
                <div className="flex-1 min-w-0">
                  <div className={`text-[14px] font-semibold leading-snug ${tidak ? 'line-through text-ink3' : ''}`}>
                    {i.nama} <span className="text-ink3 font-medium">×{i.qty}</span>
                  </div>
                  {i.catatan && <div className="text-[11px] font-bold text-warn mt-0.5">📝 {i.catatan}</div>}
                </div>
                {katalog && !tidak && <div className="text-[13px] font-bold">{rupiah(i.hargaSatuan * i.qty)}</div>}
                <button
                  type="button"
                  onClick={() => ubah(i, { status: tidak ? 'menunggu' : 'tidak_ada' })}
                  className={`text-[11px] font-bold px-2 py-1 rounded-lg shrink-0 ${tidak ? 'bg-primary-soft text-primary-dark' : 'bg-bad-soft text-bad'}`}
                >
                  {tidak ? 'Ada' : 'Tidak ada'}
                </button>
              </div>
              {!katalog && !tidak && (
                <div className="flex items-center gap-2 mt-2 pl-[32px]">
                  <HargaInput
                    value={i.hargaSatuan}
                    onChange={(v) => ubah(i, { hargaSatuan: v })}
                    placeholder={i.hargaEstimasi ? `± ${angka(i.hargaEstimasi)}` : 'Harga satuan'}
                    className="flex-1"
                    inputClassName={`py-2! text-[13px]! ${dibeli && i.hargaSatuan ? 'bg-ok-soft border-ok text-ok' : dibeli ? 'border-warn' : ''}`}
                  />
                  {i.hargaSatuan > 0 && i.qty > 1 && <span className="text-[11.5px] text-ink3 shrink-0">= {rupiah(i.hargaSatuan * i.qty)}</span>}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {!katalog &&
        (tambah ? (
          <div className="mt-2 rounded-xl bg-line2 p-2.5 space-y-2">
            <div className="text-[11.5px] font-bold text-ink2">Barang tambahan (penitip minta lewat telepon/WA)</div>
            <input
              value={tambah.nama}
              onChange={(e) => setTambah({ ...tambah, nama: e.target.value })}
              placeholder="Nama barang"
              className="w-full px-3 py-2 rounded-[10px] border-[1.5px] border-line text-[13.5px] focus:outline-none focus:border-primary"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={tambah.qty}
                onChange={(e) => setTambah({ ...tambah, qty: Number(e.target.value) || 1 })}
                className="w-16 px-2 py-2 rounded-[10px] border-[1.5px] border-line text-[13.5px] text-center"
              />
              <HargaInput value={tambah.harga} onChange={(v) => setTambah({ ...tambah, harga: v })} placeholder="Harga satuan" className="flex-1" />
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="flex-1" onClick={() => setTambah(null)}>
                Batal
              </Button>
              <Button
                size="sm"
                className="flex-1"
                disabled={!tambah.nama.trim()}
                onClick={() => {
                  tambahItem(p.id, tambah)
                  setTambah(null)
                  notify('Barang tambahan dicatat')
                }}
              >
                Simpan
              </Button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setTambah({ nama: '', qty: 1, harga: null })} className="mt-1 text-[12.5px] font-bold text-primary inline-flex items-center gap-1">
            <Icon name="plus" className="size-3.5" /> Barang dadakan
          </button>
        ))}

      <div className="mt-3 rounded-xl bg-line2 px-3 py-2 text-[12.5px]">
        {c.totalBarang > 0 ? (
          <>
            <div className="flex justify-between">
              <span className="text-ink2">Barang + ongkos {trip.ongkosPersen}%</span>
              <b>{rupiah(c.totalBayar)}</b>
            </div>
            {c.depositTerbayar > 0 && (
              <div className="flex justify-between text-ok">
                <span>Sudah dibayar ({katalog ? 'DP' : 'tanda jadi'})</span>
                <b>−{rupiah(c.depositTerbayar)}</b>
              </div>
            )}
            <div className="flex justify-between text-[13.5px] mt-0.5">
              <span className="font-bold">{c.tagihanAkhir >= 0 ? 'Sisa tagihan' : 'Kelebihan bayar'}</span>
              <b className="text-accent-dark">{rupiah(Math.abs(c.tagihanAkhir))}</b>
            </div>
          </>
        ) : (
          <div className="text-ink2">
            Isi harga barang untuk menghitung tagihan.{c.depositTerbayar > 0 && ` Tanda jadi ${rupiah(c.depositTerbayar)} sudah dibayar.`}
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-3">
        <Button variant="ghost" size="md" className="flex-1 whitespace-nowrap" onClick={centangSemua} disabled={!p.items.some((i) => i.status === 'menunggu')}>
          ✓ Centang semua
        </Button>
        <Button variant={siap.ok ? 'accent' : 'soft'} size="md" className="flex-1 whitespace-nowrap" onClick={selesai}>
          Selesai belanja →
        </Button>
      </div>
    </Card>
  )
}

export default function ModeBelanja() {
  const { id } = useParams()
  const [sp, setSp] = useSearchParams()
  const me = useMePenjastip()
  const { db, mulaiBelanja, selesaiBelanja, notify } = useApp()
  const nav = useNavigate()
  const trip = tripById(db, id)
  const mode = sp.get('mode') === 'penitip' ? 'penitip' : 'grup'
  const adaBaru = !!trip && db.pesanan.some((p) => p.tripId === trip.id && p.status === 'dikonfirmasi')

  // Masuk Mode Belanja = pesanan yang sudah dikonfirmasi mulai "dibelanjakan".
  useEffect(() => {
    if (adaBaru) mulaiBelanja(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adaBaru, id])

  if (!trip || trip.penjastipId !== me.id)
    return (
      <Screen title="Mode Belanja" back="/penjastip/trip">
        <Empty icon="🧭" title="Trip tidak ditemukan" />
      </Screen>
    )

  const katalog = trip.kategori === 'katalog'
  const pesananTrip = db.pesanan.filter((p) => p.tripId === trip.id)
  const aktif = pesananTrip.filter((p) => p.status === 'dibelanjakan' || p.status === 'dikonfirmasi')
  const sudah = pesananTrip.filter((p) => ['selesai_belanja', 'menunggu_pelunasan', 'lunas'].includes(p.status))
  const tertahan = pesananTrip.filter((p) => ['review', 'menunggu_dp'].includes(p.status)).length
  const semuaItem = aktif.flatMap((p) => p.items.map((i) => ({ p, i })))
  const beres = semuaItem.filter((x) => x.i.status !== 'menunggu').length

  // Bangun grup barang
  const pisah = new Set(trip.ungrouped || [])
  const peta = new Map()
  for (const e of semuaItem) {
    const base = kunciGrup(e.i)
    const key = pisah.has(base) ? `i:${e.i.id}` : base
    if (!peta.has(key)) peta.set(key, { key, base, nama: e.i.nama, entries: [], pisah: pisah.has(base) })
    peta.get(key).entries.push(e)
  }
  const grup = [...peta.values()].sort((a, b) => {
    const ra = a.entries.every((e) => e.i.status !== 'menunggu') ? 1 : 0
    const rb = b.entries.every((e) => e.i.status !== 'menunggu') ? 1 : 0
    return ra - rb || b.entries.length - a.entries.length || a.nama.localeCompare(b.nama)
  })

  const selesaiSemua = () => {
    const siap = aktif.filter((p) => cekSiapSelesai(p, trip).ok)
    const belum = aktif.length - siap.length
    if (!siap.length) return notify('Belum ada penitip yang semua barangnya beres (dicentang & ada harga).', 'bad')
    selesaiBelanja(siap.map((p) => p.id))
    notify(belum ? `${siap.length} penitip selesai. ${belum} lagi masih ada barang yang belum beres.` : 'Belanja selesai! Sekarang kirim tagihan akhir.')
    if (!belum) nav(`/penjastip/trip/${trip.id}`)
  }

  return (
    <Screen
      header={
        <>
          <TopBar title="Mode Belanja" subtitle={`${trip.tujuan} · ${katalog ? 'Katalog' : 'Titip bebas'}`} back={`/penjastip/trip/${trip.id}`} />
          <div className="shrink-0 bg-white border-b border-line px-4 pt-3 pb-3">
            <Segmented
              value={mode}
              onChange={(m) => setSp(m === 'penitip' ? { mode: 'penitip' } : {}, { replace: true })}
              options={[
                { value: 'grup', label: '🧺 Per Barang' },
                { value: 'penitip', label: '👥 Per Penitip' },
              ]}
            />
            {semuaItem.length > 0 && (
              <div className="flex items-center gap-3 mt-3">
                <Progress value={(beres / semuaItem.length) * 100} className="flex-1" />
                <span className="text-[12px] font-bold text-primary-dark whitespace-nowrap">
                  {beres}/{semuaItem.length} beres
                </span>
              </div>
            )}
          </div>
        </>
      }
      footer={
        aktif.length > 0 && (
          <Button variant="accent" icon="check" onClick={selesaiSemua}>
            Selesai Belanja ({aktif.filter((p) => cekSiapSelesai(p, trip).ok).length}/{aktif.length} penitip siap)
          </Button>
        )
      }
    >
      <div className="p-4">
        {tertahan > 0 && (
          <InfoBox className="mb-3" tone="warn" icon="⏳">
            {tertahan} pesanan belum muncul di sini karena masih menunggu review atau DP.{' '}
            <Link to={`/penjastip/trip/${trip.id}`} className="font-bold underline">Lihat</Link>
          </InfoBox>
        )}

        {aktif.length === 0 ? (
          <Empty
            icon={sudah.length ? '✅' : '🧺'}
            title={sudah.length ? 'Semua belanja sudah selesai' : 'Belum ada pesanan siap belanja'}
            action={<Button to={`/penjastip/trip/${trip.id}`} full={false} size="md">Ke detail trip</Button>}
          >
            {sudah.length ? 'Lanjut kirim tagihan akhir ke masing-masing penitip.' : 'Pesanan muncul di sini setelah di-ACC dan DP-nya diterima.'}
          </Empty>
        ) : mode === 'grup' ? (
          <>
            <InfoBox className="mb-3" icon="🧺">
              Barang yang sama dari beberapa penitip sudah digabung, jadi tidak perlu bolak-balik ke toko yang sama.
              {katalog ? ' Harga sudah dari katalog, cukup centang.' : ' Isi harga satuan sekali, berlaku untuk semua penitip di grup itu.'}
            </InfoBox>
            <div className="space-y-2.5">
              {grup.map((g) => (
                <GrupCard key={g.key} g={g} trip={trip} katalog={katalog} />
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {aktif.map((p) => (
              <PenitipCard key={p.id} p={p} trip={trip} katalog={katalog} />
            ))}
          </div>
        )}

        {sudah.length > 0 && (
          <>
            <div className="text-[13px] font-bold mt-5 mb-2">Sudah selesai belanja ({sudah.length})</div>
            <Card className="py-1">
              {sudah.map((p) => (
                <Link key={p.id} to={`/penjastip/trip/${trip.id}/pesanan/${p.id}`} className="flex items-center gap-3 py-2.5 border-b border-line2 last:border-0">
                  <span className="size-6 rounded-lg bg-ok-soft text-ok grid place-items-center text-[12px] font-bold">✓</span>
                  <div className="flex-1 min-w-0 text-[13.5px] font-semibold truncate">{p.penitipNama}</div>
                  <StatusBadge status={p.status} />
                  <Icon name="chevron" className="size-4 text-ink3" />
                </Link>
              ))}
            </Card>
          </>
        )}
        <div className="h-3" />
      </div>
    </Screen>
  )
}
