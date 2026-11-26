// Form titipan penitip. Bentuknya menyesuaikan kategori trip:
// - Katalog: pilih barang & jumlah, total langsung terhitung (seperti checkout belanja online).
// - Bebas: ketik manual daftar barang (dengan autocomplete & chip "sering dititip").
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { Button, Card, Empty, Field, HargaInput, InfoBox, Input, KV, SecHead, Stepper, Textarea } from '../../components/ui'
import { PhotoTile } from '../../components/Photo'
import { Icon } from '../../components/Icon'
import { cariTripKode, infoTrip, kamusBarang, penjastipOf } from '../../lib/data'
import { hitungDepositAwal, hitungPesanan } from '../../lib/calc'
import { formatHP, namaPendek, normNama, rupiah } from '../../lib/format'

let nextKey = 1
const barisBaru = (nama = '') => ({ key: nextKey++, nama, qty: 1, catatan: '', est: null })

function InputBarang({ value, onChange, kamus }) {
  const [fokus, setFokus] = useState(false)
  const kata = normNama(value)
  const saran = kata ? kamus.filter((k) => normNama(k.nama).includes(kata) && normNama(k.nama) !== kata).slice(0, 4) : []
  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFokus(true)}
        onBlur={() => setTimeout(() => setFokus(false), 150)}
        placeholder="Nama barang, misal: Beras 5kg"
        className="w-full px-3 py-2.5 rounded-[10px] border-[1.5px] border-line text-[14.5px] font-semibold placeholder:font-normal placeholder:text-ink3 focus:outline-none focus:border-primary"
      />
      {fokus && saran.length > 0 && (
        <div className="absolute z-20 left-0 right-0 top-full mt-1 bg-white border-[1.5px] border-primary-mid rounded-xl shadow-lift overflow-hidden">
          {saran.map((s) => (
            <button
              type="button"
              key={s.nama}
              onMouseDown={(e) => {
                e.preventDefault()
                onChange(s.nama)
                setFokus(false)
              }}
              className="w-full flex justify-between items-center gap-2 px-3 py-2.5 text-left text-[13.5px] hover:bg-primary-soft border-b border-line2 last:border-0"
            >
              <span className="font-semibold">{s.nama}</span>
              <span className="text-[11px] text-ink3 shrink-0">{s.frek ? `${s.frek}× dititip` : 'umum'}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FormPesan() {
  const { kode } = useParams()
  const { db, session, buatPesanan, notify } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const trip = cariTripKode(db, kode)
  const me = db.penitip.find((p) => p.id === session.penitipId)

  const [ident, setIdent] = useState({ nama: me?.nama || '', hp: me?.hp || '', alamat: me?.alamat || '' })
  const [ubah, setUbah] = useState(!me)
  const [catatan, setCatatan] = useState('')
  const [qty, setQty] = useState({})
  const [rows, setRows] = useState(() => [barisBaru()])
  const [err, setErr] = useState({})

  const pj = trip && penjastipOf(db, trip.penjastipId)
  const kamus = useMemo(() => (pj ? kamusBarang(db, pj.id) : []), [db, pj])

  if (!trip)
    return (
      <Screen title="Trip tidak ditemukan" back="/cari">
        <Empty icon="🧭" title="Trip tidak ada" action={<Button to="/cari" full={false} size="md">Cari trip lain</Button>} />
      </Screen>
    )

  const info = infoTrip(db, trip)
  const katalog = trip.kategori === 'katalog'

  if (!info.buka)
    return (
      <Screen title="Form Titipan" back={`/t/${trip.kode}`}>
        <Empty icon="⏰" title="Trip ini sudah tidak menerima pesanan" action={<Button to="/cari" full={false} size="md">Cari penjastip lain</Button>}>
          Batas pesan sudah lewat atau slot penitip sudah penuh.
        </Empty>
      </Screen>
    )

  // ---- hitungan ----
  const dipilih = katalog ? trip.katalog.filter((k) => qty[k.id] > 0) : []
  const itemsKatalog = dipilih.map((k) => ({ nama: k.nama, qty: qty[k.id], harga: k.harga, katalogId: k.id, hargaSatuan: k.harga, status: 'menunggu' }))
  const c = hitungPesanan({ items: itemsKatalog }, trip)
  const dp = katalog ? hitungDepositAwal(trip, c.totalBayar) : trip.deposit?.pakai ? trip.deposit.nilai : 0
  const barisValid = rows.filter((r) => r.nama.trim())
  const estimasi = barisValid.reduce((s, r) => s + (r.est || 0) * r.qty, 0)
  const jumlahBarang = katalog ? dipilih.reduce((s, k) => s + qty[k.id], 0) : barisValid.length

  const setRow = (key, patch) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  const tambahChip = (nama) =>
    setRows((rs) => {
      const kosong = rs.find((r) => !r.nama.trim())
      if (kosong) return rs.map((r) => (r.key === kosong.key ? { ...r, nama } : r))
      return [...rs, barisBaru(nama)]
    })

  const kirim = () => {
    const e = {}
    if (ident.nama.trim().length < 2) e.nama = 'Isi nama kamu'
    if (ident.hp.replace(/\D/g, '').length < 9) e.hp = 'Nomor WhatsApp belum valid'
    if (ident.alamat.trim().length < 5) e.alamat = 'Isi alamat supaya barang bisa diantar'
    if (jumlahBarang === 0) e.items = katalog ? 'Pilih minimal 1 barang' : 'Tulis minimal 1 barang'
    setErr(e)
    if (Object.keys(e).length) {
      if (e.nama || e.hp || e.alamat) setUbah(true)
      notify(Object.values(e)[0], 'bad')
      return
    }
    const items = katalog
      ? itemsKatalog
      : barisValid.map((r) => ({ nama: r.nama, qty: r.qty, catatan: r.catatan, hargaEstimasi: r.est }))
    const p = buatPesanan({ trip, identitas: ident, items, catatan })
    nav(`/t/${trip.kode}/konfirmasi/${p.nomor}`, { replace: true })
  }

  return (
    <Screen
      title={katalog ? 'Pilih Barang' : 'Form Titipan'}
      subtitle={`${pj.nama} · ${trip.tujuan}`}
      back={`/t/${trip.kode}`}
      footer={
        <div className="flex items-center gap-3">
          {katalog && (
            <div className="min-w-0">
              <div className="text-[11px] text-ink3 font-semibold">{jumlahBarang} barang</div>
              <div className="text-[17px] font-extrabold tracking-tight">{rupiah(c.totalBayar)}</div>
            </div>
          )}
          <Button className="flex-1" onClick={kirim} icon="check">
            Kirim Pesanan{!katalog && jumlahBarang ? ` · ${jumlahBarang} barang` : ''}
          </Button>
        </div>
      }
    >
      <div className="p-4">
        {/* ---- Identitas ---- */}
        <SecHead title="1 · Data kamu" className="mt-0" />
        {!ubah ? (
          <Card className="flex gap-3 items-start">
            <div className="flex-1 min-w-0 text-[13.5px]">
              <div className="font-bold text-[14.5px]">{ident.nama}</div>
              <div className="text-ink2">{formatHP(ident.hp)}</div>
              <div className="text-ink3 text-[12.5px] mt-0.5 leading-snug">{ident.alamat}</div>
            </div>
            <Button size="sm" variant="soft" full={false} icon="edit" onClick={() => setUbah(true)}>
              Ubah
            </Button>
          </Card>
        ) : (
          <>
            {!me && (
              <InfoBox className="mb-3" icon="👤">
                Punya akun?{' '}
                <Link to={`/penitip/masuk?next=${encodeURIComponent(loc.pathname)}`} className="font-bold underline">
                  Masuk
                </Link>{' '}
                biar data ini terisi otomatis & pesanan tersimpan di riwayat.
              </InfoBox>
            )}
            <Field label="Nama" error={err.nama}>
              <Input value={ident.nama} onChange={(e) => setIdent({ ...ident, nama: e.target.value })} placeholder="Contoh: Bu Rini" />
            </Field>
            <Field label="Nomor WhatsApp" error={err.hp} hint="Dipakai penjastip untuk kirim tagihan. Tidak ditampilkan ke penitip lain.">
              <Input inputMode="tel" value={ident.hp} onChange={(e) => setIdent({ ...ident, hp: e.target.value })} placeholder="0812 3456 7890" />
            </Field>
            <Field label="Alamat antar / ambil" error={err.alamat}>
              <Textarea rows={2} value={ident.alamat} onChange={(e) => setIdent({ ...ident, alamat: e.target.value })} placeholder="Dusun, RT/RW, patokan rumah" />
            </Field>
          </>
        )}

        {/* ---- Barang ---- */}
        <SecHead title={katalog ? '2 · Pilih dari katalog' : '2 · Daftar titipan'} />
        {err.items && <div className="text-[12px] text-bad font-semibold -mt-1 mb-2">{err.items}</div>}

        {katalog ? (
          <div className="space-y-2.5">
            {trip.katalog.map((k) => {
              const n = qty[k.id] || 0
              return (
                <div key={k.id} className={`flex gap-3 items-center bg-white rounded-2xl p-3 border-[1.5px] transition ${n ? 'border-primary shadow-card' : 'border-transparent shadow-card'}`}>
                  <PhotoTile foto={k.foto} nama={k.nama} className="size-[68px] rounded-xl shrink-0" emojiSize="text-3xl" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14.5px] font-bold leading-tight">{k.nama}</div>
                    {k.desk && <div className="text-[11.5px] text-ink3 mt-0.5 leading-snug line-clamp-2">{k.desk}</div>}
                    <div className="flex items-center justify-between mt-2 gap-2">
                      <span className="text-[14px] font-extrabold text-primary-dark">{rupiah(k.harga)}</span>
                      {n === 0 ? (
                        <Button size="sm" full={false} icon="plus" onClick={() => setQty({ ...qty, [k.id]: 1 })}>
                          Tambah
                        </Button>
                      ) : (
                        <Stepper value={n} onChange={(v) => setQty({ ...qty, [k.id]: v })} />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <>
            {trip.catatan && (
              <Card flat className="mb-3">
                <div className="text-[11.5px] font-bold text-ink2 mb-1">Keterangan {namaPendek(pj.nama)}</div>
                <p className="text-[12.5px] leading-relaxed text-ink2">{trip.catatan}</p>
                {trip.fotoPendukung?.length > 0 && (
                  <div className="flex gap-2 mt-2.5">
                    {trip.fotoPendukung.map((f, i) => (
                      <PhotoTile key={i} foto={f} className="size-14 rounded-lg" emojiSize="text-2xl" />
                    ))}
                  </div>
                )}
              </Card>
            )}

            <div className="text-[12px] font-semibold text-ink2 mb-2">Sering dititip ke {namaPendek(pj.nama)}</div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 mb-3">
              {kamus.slice(0, 8).map((k) => (
                <button
                  key={k.nama}
                  type="button"
                  onClick={() => tambahChip(k.nama)}
                  className="shrink-0 px-3 py-1.5 rounded-full border-[1.5px] border-dashed border-primary-mid bg-primary-soft text-primary-dark text-[12.5px] font-semibold"
                >
                  + {k.nama}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {rows.map((r, idx) => (
                <div key={r.key} className="bg-white rounded-2xl border-[1.5px] border-line p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11.5px] font-bold text-ink3">BARANG {idx + 1}</span>
                    {rows.length > 1 && (
                      <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} className="text-[12px] font-semibold text-bad inline-flex items-center gap-1">
                        <Icon name="trash" className="size-3.5" /> Hapus
                      </button>
                    )}
                  </div>
                  <InputBarang value={r.nama} onChange={(v) => setRow(r.key, { nama: v })} kamus={kamus} />
                  <div className="flex gap-2 mt-2 items-center">
                    <Stepper value={r.qty} min={1} onChange={(v) => setRow(r.key, { qty: v })} />
                    <input
                      value={r.catatan}
                      onChange={(e) => setRow(r.key, { catatan: e.target.value })}
                      placeholder="Catatan (merek, warna…)"
                      className="flex-1 min-w-0 px-3 py-2 rounded-[10px] border-[1.5px] border-line text-[13px] focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11.5px] text-ink3 shrink-0">Perkiraan harga/pcs</span>
                    <HargaInput value={r.est} onChange={(v) => setRow(r.key, { est: v })} placeholder="opsional" className="flex-1" />
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" icon="plus" className="mt-2.5" onClick={() => setRows([...rows, barisBaru()])}>
              Tambah barang
            </Button>
          </>
        )}

        <Field label="Catatan untuk penjastip" optional className="mt-4">
          <Textarea rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Misal: kalau tidak ada merek itu, ganti yang mirip saja" />
        </Field>

        {/* ---- Ringkasan ---- */}
        <SecHead title="3 · Ringkasan" />
        <Card>
          {katalog ? (
            <>
              <KV k={`Subtotal (${jumlahBarang} barang)`} v={rupiah(c.totalBarang)} />
              <KV k={`Ongkos jasa (${trip.ongkosPersen}%)`} v={rupiah(c.ongkos)} />
              <div className="border-t-[1.5px] border-line mt-1 pt-1">
                <KV k="Total" v={rupiah(c.totalBayar)} strong />
              </div>
              {dp > 0 && (
                <div className="mt-2 rounded-xl bg-accent-soft px-3 py-2.5 text-[12.5px] text-accent-dark">
                  <div className="flex justify-between font-bold">
                    <span>Bayar di awal (DP {trip.deposit.nilai}%)</span>
                    <span>{rupiah(dp)}</span>
                  </div>
                  <div className="flex justify-between mt-0.5">
                    <span>Sisa setelah belanja</span>
                    <span>{rupiah(c.totalBayar - dp)}</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <KV k="Jumlah barang" v={`${jumlahBarang} barang`} />
              {estimasi > 0 && <KV k="Perkiraan harga barang" v={`± ${rupiah(estimasi)}`} />}
              <KV k="Ongkos jasa" v={`${trip.ongkosPersen}% dari total`} />
              <KV k="Tanda jadi" v={dp ? `${rupiah(dp)} (setelah di-ACC)` : 'Tidak ada'} />
              <InfoBox className="mt-2" icon="🧾">
                Harga asli diisi {namaPendek(pj.nama)} setelah belanja. Kamu akan dapat rincian tagihan lewat WhatsApp.
              </InfoBox>
            </>
          )}
        </Card>
        {!katalog && (
          <p className="text-[11.5px] text-ink3 mt-2.5 leading-snug">
            Titipan akan direview dulu oleh {namaPendek(pj.nama)}. Kalau ada barang yang tidak memungkinkan, titipan bisa ditolak & kamu diberi tahu.
          </p>
        )}
        <div className="h-3" />
      </div>
    </Screen>
  )
}
