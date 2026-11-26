// Buka trip baru dalam 4 langkah: kategori → detail → barang/foto → ongkos & deposit.
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen } from '../../components/Screen'
import { Button, Card, Chip, Field, HargaInput, InfoBox, Input, KV, SecHead, Switch, Textarea } from '../../components/ui'
import { TombolFoto, UploadFoto } from '../../components/Photo'
import { WaPreview } from '../../components/Bits'
import { Icon } from '../../components/Icon'
import { contohHitung } from '../../lib/calc'
import { gabungTanggalJam, rupiah, toDateInput, toTimeInput } from '../../lib/format'
import { uid } from '../../lib/id'
import { pesanBagikanTrip } from '../../lib/wa'

const LANGKAH = ['Kategori', 'Detail', 'Barang', 'Ongkos & DP']

function waktuAwal() {
  const d = new Date()
  d.setMinutes(Math.ceil((d.getMinutes() + 1) / 30) * 30, 0, 0)
  d.setHours(d.getHours() + 3)
  if (d.getHours() >= 21 || d.getHours() < 6) {
    if (d.getHours() >= 21) d.setDate(d.getDate() + 1)
    d.setHours(8, 0, 0, 0)
  }
  const batas = new Date(d.getTime() - 30 * 60000)
  return { tanggal: toDateInput(d), jam: toTimeInput(d), batasTanggal: toDateInput(batas), batas: toTimeInput(batas) }
}

const itemBaru = () => ({ id: uid('k'), nama: '', harga: null, desk: '', foto: null })

export default function BuatTrip() {
  const me = useMePenjastip()
  const { db, buatTrip, notify } = useApp()
  const nav = useNavigate()
  const awal = useMemo(waktuAwal, [])
  const [step, setStep] = useState(0)
  const [kategori, setKategori] = useState(null)
  const [f, setF] = useState({
    tujuan: '',
    judul: '',
    tanggal: awal.tanggal,
    jam: awal.jam,
    batasTanggal: awal.batasTanggal,
    batas: awal.batas,
    slot: '',
    catatan: '',
  })
  const [foto, setFoto] = useState([])
  const [katalog, setKatalog] = useState([itemBaru()])
  const [ongkos, setOngkos] = useState(10)
  const [dp, setDp] = useState({ pakai: true, persen: 50, nominal: 20000 })
  const [err, setErr] = useState({})

  if (me.status !== 'aktif')
    return (
      <Screen title="Buka Trip" back="/penjastip">
        <div className="p-5">
          <InfoBox tone="warn" icon="⏳">Akunmu belum terverifikasi, jadi belum bisa membuka trip.</InfoBox>
        </div>
      </Screen>
    )

  const riwayatTujuan = [...new Set(db.trips.filter((t) => t.penjastipId === me.id).map((t) => t.tujuan))].slice(0, 5)
  const katalogValid = katalog.filter((k) => k.nama.trim() && k.harga > 0)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const deposit =
    kategori === 'katalog'
      ? { pakai: dp.pakai, tipe: 'persen', nilai: Number(dp.persen) || 0 }
      : { pakai: dp.pakai, tipe: 'flat', nilai: Number(dp.nominal) || 0 }

  const draftTrip = {
    kategori: kategori || 'bebas',
    tujuan: f.tujuan || 'Tujuan',
    judul: f.judul,
    berangkat: gabungTanggalJam(f.tanggal, f.jam),
    deadline: gabungTanggalJam(f.batasTanggal, f.batas),
    katalog: katalogValid,
    ongkosPersen: Number(ongkos) || 0,
    deposit,
    kode: 'TR-XXXX',
  }

  const validasi = () => {
    const e = {}
    if (step === 0 && !kategori) e.kategori = 'Pilih salah satu kategori'
    if (step === 1) {
      if (f.tujuan.trim().length < 3) e.tujuan = 'Isi tujuan belanja'
      const b = new Date(draftTrip.berangkat).getTime()
      const d = new Date(draftTrip.deadline).getTime()
      if (b <= Date.now()) e.jam = 'Waktu berangkat harus di masa depan'
      if (d >= b) e.batas = 'Batas pesan harus sebelum waktu berangkat'
      else if (d <= Date.now()) e.batas = 'Batas pesan sudah lewat'
      if (f.slot && Number(f.slot) < 1) e.slot = 'Minimal 1 penitip'
      if (kategori === 'bebas' && f.catatan.trim().length < 10) e.catatan = 'Tulis keterangan untuk penitip (min. 10 karakter)'
    }
    if (step === 2 && kategori === 'katalog') {
      if (!katalogValid.length) e.katalog = 'Isi minimal 1 barang lengkap dengan harga'
      else if (katalog.some((k) => (k.nama.trim() && !(k.harga > 0)) || (!k.nama.trim() && k.harga > 0)))
        e.katalog = 'Ada barang yang belum lengkap (nama & harga)'
    }
    if (step === 3) {
      if (ongkos < 0 || ongkos > 100) e.ongkos = 'Ongkos 0–100%'
      if (dp.pakai && kategori === 'katalog' && !(dp.persen > 0 && dp.persen <= 100)) e.dp = 'Persen DP 1–100'
      if (dp.pakai && kategori === 'bebas' && !(dp.nominal > 0)) e.dp = 'Isi nominal tanda jadi'
    }
    setErr(e)
    if (Object.keys(e).length) notify(Object.values(e)[0], 'bad')
    return !Object.keys(e).length
  }

  const lanjut = () => {
    if (!validasi()) return
    if (step < 3) return setStep(step + 1)
    const trip = buatTrip({
      kategori,
      tujuan: f.tujuan.trim(),
      judul: f.judul.trim(),
      berangkat: draftTrip.berangkat,
      deadline: draftTrip.deadline,
      batasSlot: f.slot ? Number(f.slot) : null,
      catatan: f.catatan.trim(),
      fotoPendukung: kategori === 'bebas' ? foto : [],
      katalog: kategori === 'katalog' ? katalogValid.map((k) => ({ ...k, nama: k.nama.trim(), desk: k.desk.trim() })) : [],
      ongkosPersen: Number(ongkos) || 0,
      deposit,
    })
    nav(`/penjastip/trip/${trip.id}?baru=1`, { replace: true })
  }

  const contoh = contohHitung({ kategori, ongkosPersen: ongkos, deposit })

  return (
    <Screen
      title="Buka Trip Baru"
      subtitle={`Langkah ${step + 1} dari 4 · ${LANGKAH[step]}`}
      back={step === 0 ? '/penjastip' : undefined}
      right={
        step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="text-[13px] font-bold text-primary">
            ‹ Kembali
          </button>
        )
      }
      footer={
        <Button onClick={lanjut} variant={step === 3 ? 'wa' : 'primary'} icon={step === 3 ? 'share' : undefined}>
          {step === 3 ? 'Buka Trip & Bagikan' : 'Lanjut'}
        </Button>
      }
    >
      <div className="px-4 pt-3 flex gap-1.5">
        {LANGKAH.map((l, i) => (
          <div key={l} className={`flex-1 h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-line'}`} />
        ))}
      </div>

      <div className="p-4">
        {/* ========== 1. KATEGORI ========== */}
        {step === 0 && (
          <>
            <h2 className="text-[18px] font-extrabold tracking-tight">Trip ini mau dibuka seperti apa?</h2>
            <p className="text-[13px] text-ink2 mt-1 mb-4">Pilih cara penitip menitipkan barang. Bisa beda di setiap trip.</p>
            {[
              {
                v: 'bebas',
                e: '✍️',
                j: 'Titip Bebas',
                d: 'Penitip menulis sendiri apa yang mau dititip. Harga kamu isi setelah belanja.',
                c: 'Cocok untuk: sembako campur, obat, barang spesifik',
                x: 'Titipan perlu kamu review (ACC/tolak) · deposit berupa tanda jadi flat',
              },
              {
                v: 'katalog',
                e: '🧾',
                j: 'Katalog / PO',
                d: 'Kamu tentukan daftar barang & harganya. Penitip tinggal pilih dan checkout.',
                c: 'Cocok untuk: jajanan, paket sembako, barang rutin',
                x: 'Pesanan otomatis diterima · deposit berupa persen dari total',
              },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                onClick={() => setKategori(o.v)}
                className={`w-full text-left rounded-2xl p-4 mb-3 border-2 transition ${
                  kategori === o.v ? 'border-primary bg-primary-soft' : 'border-line bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-[30px]">{o.e}</div>
                  <div className="flex-1">
                    <div className="text-[16px] font-extrabold tracking-tight">{o.j}</div>
                    <div className="text-[12.5px] text-ink2 mt-0.5 leading-snug">{o.d}</div>
                  </div>
                  <span className={`size-6 rounded-full border-2 grid place-items-center shrink-0 ${kategori === o.v ? 'border-primary bg-primary text-white' : 'border-line'}`}>
                    {kategori === o.v && <Icon name="check" className="size-3.5" strokeWidth={3} />}
                  </span>
                </div>
                <div className="mt-3 text-[11.5px] text-ink2 bg-white/70 rounded-lg px-2.5 py-2 leading-relaxed">
                  {o.c}
                  <br />
                  <span className="text-ink3">{o.x}</span>
                </div>
              </button>
            ))}
          </>
        )}

        {/* ========== 2. DETAIL ========== */}
        {step === 1 && (
          <>
            <Field label="Mau ke mana?" error={err.tujuan}>
              <Input value={f.tujuan} onChange={set('tujuan')} placeholder="Contoh: Pasar Induk Bondowoso" />
              {riwayatTujuan.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mt-2">
                  <span className="text-[11px] text-ink3 font-semibold self-center">Pernah:</span>
                  {riwayatTujuan.map((t) => (
                    <Chip key={t} active={f.tujuan === t} onClick={() => setF({ ...f, tujuan: t })} className="py-1! px-2.5! text-[12px]!">
                      {t}
                    </Chip>
                  ))}
                </div>
              )}
            </Field>
            <Field label="Judul singkat" optional hint="Muncul di bawah tujuan, misal: Sembako & obat bebas.">
              <Input value={f.judul} onChange={set('judul')} placeholder="Apa saja yang bisa dititip?" />
            </Field>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Tanggal berangkat">
                <Input type="date" value={f.tanggal} onChange={set('tanggal')} />
              </Field>
              <Field label="Jam berangkat" error={err.jam}>
                <Input type="time" value={f.jam} onChange={set('jam')} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Batas pesan (tanggal)">
                <Input type="date" value={f.batasTanggal} onChange={set('batasTanggal')} />
              </Field>
              <Field label="Batas pesan (jam)" error={err.batas}>
                <Input type="time" value={f.batas} onChange={set('batas')} />
              </Field>
            </div>
            <Field label="Batas jumlah penitip" optional hint="Kosongkan kalau tidak dibatasi." error={err.slot}>
              <Input type="number" inputMode="numeric" min={1} value={f.slot} onChange={set('slot')} placeholder="Misal: 10" />
            </Field>
            <Field
              label={kategori === 'bebas' ? 'Keterangan untuk penitip' : 'Catatan'}
              optional={kategori === 'katalog'}
              hint={kategori === 'bebas' ? 'Jelaskan mau belanja di mana, barang apa yang bisa/tidak bisa dititip, batas berat, dll.' : 'Misal: cara ambil barang / antar.'}
              error={err.catatan}
            >
              <Textarea rows={4} value={f.catatan} onChange={set('catatan')} placeholder="Saya ke Pasar Induk lalu mampir apotek. Titip sembako, sayur, obat bebas boleh. Maks 10 kg per orang." />
            </Field>
          </>
        )}

        {/* ========== 3. BARANG / FOTO ========== */}
        {step === 2 && kategori === 'bebas' && (
          <>
            <h2 className="text-[17px] font-extrabold tracking-tight">Foto pendukung</h2>
            <p className="text-[13px] text-ink2 mt-1 mb-4">
              Opsional. Misal foto daftar harga pasar, contoh barang, atau toko yang akan didatangi — biar penitip lebih yakin.
            </p>
            <div className="space-y-2.5">
              {foto.map((ft, i) => (
                <div key={i} className="flex gap-3 bg-white rounded-2xl p-3 shadow-card">
                  <img src={ft.src} alt="" className="size-20 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <input
                      value={ft.caption}
                      onChange={(e) => setFoto(foto.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
                      placeholder="Keterangan foto"
                      className="w-full px-3 py-2 rounded-[10px] border-[1.5px] border-line text-[13.5px] focus:outline-none focus:border-primary"
                    />
                    <button type="button" onClick={() => setFoto(foto.filter((_, j) => j !== i))} className="mt-2 text-[12px] font-semibold text-bad inline-flex items-center gap-1">
                      <Icon name="trash" className="size-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {foto.length < 4 && (
              <UploadFoto
                onPick={(src) => setFoto([...foto, { type: 'img', src, caption: '' }])}
                className="mt-3 w-full rounded-2xl border-2 border-dashed border-primary-mid bg-primary-soft py-6 flex flex-col items-center gap-1.5 text-primary-dark"
              >
                <Icon name="camera" className="size-7" />
                <span className="text-[13.5px] font-bold">Tambah foto ({foto.length}/4)</span>
                <span className="text-[11.5px] opacity-80">Otomatis diperkecil supaya hemat kuota</span>
              </UploadFoto>
            )}
            <InfoBox className="mt-4" icon="✍️">
              Di trip bebas, penitip menulis sendiri daftar titipannya mengikuti keterangan kamu. Kamu isi harga asli saat belanja.
            </InfoBox>
          </>
        )}

        {step === 2 && kategori === 'katalog' && (
          <>
            <h2 className="text-[17px] font-extrabold tracking-tight">Daftar barang katalog</h2>
            <p className="text-[13px] text-ink2 mt-1 mb-3">Isi barang yang kamu buka untuk dititip beserta harganya. Foto & deskripsi opsional.</p>
            {err.katalog && <div className="text-[12px] text-bad font-semibold mb-2">{err.katalog}</div>}
            <div className="space-y-2.5">
              {katalog.map((k, i) => {
                const upd = (patch) => setKatalog(katalog.map((x) => (x.id === k.id ? { ...x, ...patch } : x)))
                return (
                  <div key={k.id} className="bg-white rounded-2xl p-3 shadow-card">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11.5px] font-bold text-ink3">BARANG {i + 1}</span>
                      {katalog.length > 1 && (
                        <button type="button" onClick={() => setKatalog(katalog.filter((x) => x.id !== k.id))} className="text-[12px] font-semibold text-bad inline-flex items-center gap-1">
                          <Icon name="trash" className="size-3.5" /> Hapus
                        </button>
                      )}
                    </div>
                    <div className="flex gap-3">
                      <TombolFoto
                        src={k.foto?.src}
                        onPick={(src) => upd({ foto: { type: 'img', src } })}
                        onHapus={() => upd({ foto: null })}
                        className="size-[72px]"
                      />
                      <div className="flex-1 min-w-0 space-y-2">
                        <input
                          value={k.nama}
                          onChange={(e) => upd({ nama: e.target.value })}
                          placeholder="Nama barang"
                          className="w-full px-3 py-2 rounded-[10px] border-[1.5px] border-line text-[14px] font-semibold placeholder:font-normal focus:outline-none focus:border-primary"
                        />
                        <HargaInput value={k.harga} onChange={(v) => upd({ harga: v })} placeholder="Harga" />
                      </div>
                    </div>
                    <input
                      value={k.desk}
                      onChange={(e) => upd({ desk: e.target.value })}
                      placeholder="Deskripsi singkat (opsional)"
                      className="mt-2 w-full px-3 py-2 rounded-[10px] border-[1.5px] border-line text-[13px] focus:outline-none focus:border-primary"
                    />
                  </div>
                )
              })}
            </div>
            <Button variant="ghost" icon="plus" className="mt-3" onClick={() => setKatalog([...katalog, itemBaru()])}>
              Tambah barang
            </Button>
            <p className="text-[11.5px] text-ink3 mt-2">{katalogValid.length} barang lengkap siap ditampilkan.</p>
          </>
        )}

        {/* ========== 4. ONGKOS & DEPOSIT ========== */}
        {step === 3 && (
          <>
            <Card>
              <div className="text-[15px] font-extrabold tracking-tight">💸 Ongkos jasa</div>
              <p className="text-[12.5px] text-ink2 mt-1 mb-3">Upah kamu, dihitung persen dari total harga barang. Ditambahkan otomatis ke tagihan penitip.</p>
              <div className="flex items-center gap-2.5">
                <div className="relative w-28">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    value={ongkos}
                    onChange={(e) => setOngkos(e.target.value === '' ? '' : Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full pl-3.5 pr-8 py-3 rounded-xl border-[1.5px] border-line text-[18px] font-extrabold focus:outline-none focus:border-primary"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[16px] font-bold text-ink3">%</span>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {[5, 8, 10, 15].map((n) => (
                    <Chip key={n} active={Number(ongkos) === n} onClick={() => setOngkos(n)} className="px-3!">
                      {n}%
                    </Chip>
                  ))}
                </div>
              </div>
              {err.ongkos && <div className="text-[12px] text-bad font-semibold mt-1">{err.ongkos}</div>}
              <p className="text-[11.5px] text-ink3 mt-2">Penitip bisa menyaring penjastip berdasarkan ongkos, jadi tentukan yang wajar.</p>
            </Card>

            <Card className="mt-3">
              <div className="text-[15px] font-extrabold tracking-tight">🔒 Deposit</div>
              <p className="text-[12.5px] text-ink2 mt-1">
                {kategori === 'katalog'
                  ? 'Penitip bayar sebagian di awal (persen dari total). Kamu tidak perlu menalangi semua modal.'
                  : 'Karena harga baru pasti setelah belanja, deposit berupa tanda jadi flat yang kamu tentukan sendiri.'}
              </p>
              <div className="border-y border-line2 my-2">
                <Switch checked={dp.pakai} onChange={(v) => setDp({ ...dp, pakai: v })} label="Minta deposit di awal" desc="Matikan kalau penitipnya pelanggan tetap yang sudah dipercaya" />
              </div>
              {dp.pakai && kategori === 'katalog' && (
                <div className="flex items-center gap-2.5 mt-3">
                  <div className="relative w-28">
                    <input
                      type="number"
                      inputMode="numeric"
                      value={dp.persen}
                      onChange={(e) => setDp({ ...dp, persen: e.target.value === '' ? '' : Math.max(0, Math.min(100, Number(e.target.value))) })}
                      className="w-full pl-3.5 pr-8 py-3 rounded-xl border-[1.5px] border-line text-[18px] font-extrabold focus:outline-none focus:border-primary"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[16px] font-bold text-ink3">%</span>
                  </div>
                  <div className="flex gap-1.5">
                    {[30, 50, 100].map((n) => (
                      <Chip key={n} active={Number(dp.persen) === n} onClick={() => setDp({ ...dp, persen: n })} className="px-3!">
                        {n}%
                      </Chip>
                    ))}
                  </div>
                </div>
              )}
              {dp.pakai && kategori === 'bebas' && (
                <div className="mt-3">
                  <HargaInput value={dp.nominal} onChange={(v) => setDp({ ...dp, nominal: v })} placeholder="Nominal tanda jadi" inputClassName="py-3! text-[17px]!" />
                  <div className="flex gap-1.5 mt-2">
                    {[10000, 15000, 20000, 25000].map((n) => (
                      <Chip key={n} active={dp.nominal === n} onClick={() => setDp({ ...dp, nominal: n })} className="px-3! text-[12px]!">
                        {n / 1000}rb
                      </Chip>
                    ))}
                  </div>
                </div>
              )}
              {err.dp && <div className="text-[12px] text-bad font-semibold mt-1">{err.dp}</div>}
            </Card>

            <SecHead title="Contoh hitungan" />
            <Card flat>
              <div className="text-[11.5px] text-ink3 mb-1">Kalau penitip belanja barang {rupiah(contoh.barang)}:</div>
              <KV k="Harga barang" v={rupiah(contoh.barang)} />
              <KV k={`Ongkos jasa (${ongkos || 0}%) → untuk kamu`} v={rupiah(contoh.ongkos)} />
              <KV k="Total dibayar penitip" v={rupiah(contoh.total)} strong />
              {dp.pakai && (
                <>
                  <KV k={kategori === 'katalog' ? `DP di awal (${dp.persen || 0}%)` : 'Tanda jadi di awal'} v={rupiah(contoh.dp)} />
                  <KV k="Sisa ditagih setelah belanja" v={rupiah(contoh.sisa)} />
                </>
              )}
            </Card>

            <SecHead title="Pesan yang akan dibagikan" />
            <WaPreview text={pesanBagikanTrip({ ...draftTrip, tujuan: f.tujuan, judul: f.judul }, me)} />
            <p className="text-[11.5px] text-ink3 mt-2 text-center">Link asli dibuat setelah trip dibuka.</p>
          </>
        )}
        <div className="h-3" />
      </div>
    </Screen>
  )
}
