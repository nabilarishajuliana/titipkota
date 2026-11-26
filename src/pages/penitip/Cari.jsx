// Directory penjastip: search bar + panel filter (status, slot, terpercaya, kategori, ongkos).
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { NavPenitip } from '../../components/Nav'
import { Sheet } from '../../components/Overlay'
import { Icon } from '../../components/Icon'
import { TripCard } from '../../components/Bits'
import { Avatar, Button, Card, Chip, Empty, Input, Segmented, Switch } from '../../components/ui'
import { cariPesananNomor, infoTrip, isTerpercaya, penjastipOf } from '../../lib/data'
import { namaPendek, startOfDay } from '../../lib/format'
import { useNow } from '../../lib/hooks'

const FILTER_AWAL = { buka: true, slot: false, terpercaya: false, kategori: 'semua', ongkosMax: 25, urut: 'berangkat' }
const URUT = [
  { v: 'berangkat', l: 'Berangkat paling cepat' },
  { v: 'ongkos', l: 'Ongkos termurah' },
  { v: 'rating', l: 'Rating tertinggi' },
]

function saring(daftar, q, f) {
  const kata = q.trim().toLowerCase()
  const hasil = daftar.filter(({ trip, pj, info }) => {
    if (kata) {
      const teks = [pj.nama, pj.username, pj.desa, trip.tujuan, trip.judul, ...(trip.katalog || []).map((k) => k.nama)]
        .join(' ')
        .toLowerCase()
      if (!teks.includes(kata)) return false
    }
    if (f.buka && !info.buka) return false
    if (f.slot && info.sisa === 0) return false
    if (f.terpercaya && !isTerpercaya(pj)) return false
    if (f.kategori !== 'semua' && trip.kategori !== f.kategori) return false
    if (trip.ongkosPersen > f.ongkosMax) return false
    return true
  })
  const urut = {
    berangkat: (a, b) => new Date(a.trip.berangkat) - new Date(b.trip.berangkat),
    ongkos: (a, b) => a.trip.ongkosPersen - b.trip.ongkosPersen,
    rating: (a, b) => b.pj.rating - a.pj.rating,
  }[f.urut]
  return [...hasil].sort(urut)
}

const jumlahFilterAktif = (f) =>
  [f.buka, f.slot, f.terpercaya, f.kategori !== 'semua', f.ongkosMax < 25].filter(Boolean).length

export default function Cari() {
  const { db, session, notify } = useApp()
  const now = useNow()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [f, setF] = useState(FILTER_AWAL)
  const [draft, setDraft] = useState(FILTER_AWAL)
  const [sheet, setSheet] = useState(null) // 'filter' | 'cek'
  const [nomor, setNomor] = useState('')
  const me = db.penitip.find((p) => p.id === session.penitipId)

  const semua = useMemo(() => {
    const awal = startOfDay().getTime()
    return db.trips
      .filter((t) => t.status !== 'selesai' && new Date(t.berangkat).getTime() >= awal)
      .map((t) => ({ trip: t, pj: penjastipOf(db, t.penjastipId), info: infoTrip(db, t, now) }))
      .filter((x) => x.pj?.status === 'aktif')
  }, [db, now])

  const hasil = useMemo(() => saring(semua, q, f), [semua, q, f])
  const pratinjau = useMemo(() => saring(semua, q, draft).length, [semua, q, draft])
  const nFilter = jumlahFilterAktif(f)

  const header = (
    <div className="shrink-0 relative overflow-hidden bg-linear-to-br from-primary to-primary-dark text-white px-4 pt-4 pb-5">
      <div className="absolute -right-12 -top-16 size-48 rounded-full bg-white/[.07]" />
      <div className="absolute right-10 -bottom-20 size-32 rounded-full bg-white/[.05]" />
      <div className="relative flex items-center justify-between">
        <Link to="/" className="text-[19px] font-extrabold tracking-tight">
          🛵 TitipKota
        </Link>
        {me ? (
          <Link to="/penitip/profil">
            <Avatar nama={me.nama} size="xs" className="ring-2 ring-white/40" />
          </Link>
        ) : (
          <Link to="/penitip/masuk" className="text-[12.5px] font-bold bg-white/20 px-3 py-1.5 rounded-full">
            Masuk
          </Link>
        )}
      </div>
      <h1 className="relative mt-4 text-[23px] font-extrabold leading-tight tracking-tight">Siapa ke kota hari ini?</h1>
      <p className="relative text-[13px] opacity-90 mt-0.5">
        {me ? `Halo ${namaPendek(me.nama)}, mau titip apa?` : 'Pilih penjastip, titip belanja lewat satu link.'}
      </p>
      <div className="relative mt-4 flex gap-2">
        <div className="flex-1 relative">
          <Icon name="search" className="size-[18px] absolute left-3.5 top-1/2 -translate-y-1/2 text-ink3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari penjastip, tujuan, atau barang…"
            className="w-full rounded-xl bg-white pl-10 pr-9 py-3 text-ink text-[14.5px] placeholder:text-ink3 focus:outline-none focus:ring-3 focus:ring-white/40"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink3" aria-label="Hapus">
              <Icon name="x" className="size-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(f)
            setSheet('filter')
          }}
          className="relative size-[46px] shrink-0 rounded-xl bg-white/20 border border-white/25 grid place-items-center"
          aria-label="Filter"
        >
          <Icon name="filter" className="size-5" />
          {nFilter > 0 && (
            <span className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-accent text-[10.5px] font-bold grid place-items-center">
              {nFilter}
            </span>
          )}
        </button>
      </div>
    </div>
  )

  return (
    <Screen header={header} nav={<NavPenitip />}>
      <div className="p-4">
        {/* Ringkasan filter aktif */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 mb-3">
          {f.buka && <Chip active onClick={() => setF({ ...f, buka: false })}>Masih buka ✕</Chip>}
          {f.slot && <Chip active onClick={() => setF({ ...f, slot: false })}>Ada slot ✕</Chip>}
          {f.terpercaya && <Chip active onClick={() => setF({ ...f, terpercaya: false })}>Terpercaya ✕</Chip>}
          {f.kategori !== 'semua' && (
            <Chip active onClick={() => setF({ ...f, kategori: 'semua' })}>{f.kategori === 'bebas' ? 'Titip Bebas' : 'Katalog'} ✕</Chip>
          )}
          {f.ongkosMax < 25 && <Chip active onClick={() => setF({ ...f, ongkosMax: 25 })}>Ongkos ≤ {f.ongkosMax}% ✕</Chip>}
          <Chip onClick={() => { setDraft(f); setSheet('filter') }}>
            <span className="inline-flex items-center gap-1"><Icon name="filter" className="size-3.5" /> Filter</span>
          </Chip>
        </div>

        <div className="flex items-baseline justify-between mb-2.5">
          <h3 className="text-[14.5px] font-bold">{hasil.length} trip ditemukan</h3>
          <span className="text-[12px] text-ink3">{URUT.find((u) => u.v === f.urut).l}</span>
        </div>

        {hasil.length ? (
          <div className="space-y-3">
            {hasil.map(({ trip, pj, info }) => (
              <TripCard key={trip.id} trip={trip} pj={pj} info={info} to={`/t/${trip.kode}`} />
            ))}
          </div>
        ) : (
          <Empty
            icon="🔎"
            title="Belum ada trip yang cocok"
            action={
              <Button size="md" full={false} variant="soft" onClick={() => { setF({ ...FILTER_AWAL, buka: false }); setQ('') }}>
                Tampilkan semua trip
              </Button>
            }
          >
            Coba kata kunci lain atau longgarkan filter.
          </Empty>
        )}

        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <button type="button" onClick={() => setSheet('cek')} className="text-left bg-white rounded-2xl shadow-card p-3.5">
            <div className="text-xl">🔢</div>
            <div className="text-[13px] font-bold mt-1.5">Cek pesanan</div>
            <div className="text-[11.5px] text-ink3">Pakai nomor pesanan</div>
          </button>
          <Link to="/penjastip/daftar" className="bg-primary-soft border border-primary-mid rounded-2xl p-3.5">
            <div className="text-xl">🛵</div>
            <div className="text-[13px] font-bold mt-1.5 text-primary-dark">Sering ke kota?</div>
            <div className="text-[11.5px] text-primary-dark/80">Jadi penjastip</div>
          </Link>
        </div>
        <div className="h-4" />
      </div>

      {/* Panel filter */}
      <Sheet
        open={sheet === 'filter'}
        onClose={() => setSheet(null)}
        title="Filter & urutkan"
        footer={
          <div className="flex gap-2.5">
            <Button variant="ghost" className="flex-1" onClick={() => setDraft({ ...FILTER_AWAL, buka: false })}>
              Reset
            </Button>
            <Button
              className="flex-[1.6]"
              onClick={() => {
                setF(draft)
                setSheet(null)
              }}
            >
              Tampilkan {pratinjau} trip
            </Button>
          </div>
        }
      >
        <div className="divide-y divide-line2">
          <Switch checked={draft.buka} onChange={(v) => setDraft({ ...draft, buka: v })} label="Hanya yang masih buka" desc="Belum lewat batas pesan dan masih terima titipan" />
          <Switch checked={draft.slot} onChange={(v) => setDraft({ ...draft, slot: v })} label="Masih ada slot" desc="Sembunyikan trip yang penitipnya sudah penuh" />
          <Switch checked={draft.terpercaya} onChange={(v) => setDraft({ ...draft, terpercaya: v })} label="Hanya penjastip terpercaya" desc="Rating ≥ 4,7 dengan minimal 15 ulasan" />
        </div>

        <div className="mt-3">
          <div className="text-[12.5px] font-bold text-ink2 mb-2">Kategori trip</div>
          <Segmented
            value={draft.kategori}
            onChange={(v) => setDraft({ ...draft, kategori: v })}
            options={[
              { value: 'semua', label: 'Semua' },
              { value: 'bebas', label: '✍️ Bebas' },
              { value: 'katalog', label: '🧾 Katalog' },
            ]}
          />
          <p className="text-[11.5px] text-ink3 mt-1.5 leading-snug">
            <b>Bebas:</b> tulis sendiri titipanmu. <b>Katalog:</b> pilih barang dengan harga pasti.
          </p>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-[12.5px] font-bold text-ink2 mb-2">
            <span>Ongkos jasa maksimal</span>
            <span className="text-primary-dark">{draft.ongkosMax >= 25 ? 'Semua' : `≤ ${draft.ongkosMax}%`}</span>
          </div>
          <input
            type="range"
            min={0}
            max={25}
            value={draft.ongkosMax}
            onChange={(e) => setDraft({ ...draft, ongkosMax: Number(e.target.value) })}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-[11px] text-ink3">
            <span>0%</span>
            <span>25%+</span>
          </div>
        </div>

        <div className="mt-5">
          <div className="text-[12.5px] font-bold text-ink2 mb-2">Urutkan</div>
          <div className="flex flex-wrap gap-2">
            {URUT.map((u) => (
              <Chip key={u.v} active={draft.urut === u.v} onClick={() => setDraft({ ...draft, urut: u.v })}>
                {u.l}
              </Chip>
            ))}
          </div>
        </div>
      </Sheet>

      {/* Cek pesanan dengan nomor */}
      <Sheet open={sheet === 'cek'} onClose={() => setSheet(null)} title="Cek status pesanan">
        <p className="text-[13px] text-ink2 mb-3">Masukkan nomor pesanan yang kamu dapat setelah nitip (contoh: TK-A7B2).</p>
        <Input value={nomor} onChange={(e) => setNomor(e.target.value.toUpperCase())} placeholder="TK-XXXX" className="font-mono tracking-widest" />
        <Button
          className="mt-3"
          onClick={() => {
            const p = cariPesananNomor(db, nomor)
            if (!p) return notify('Nomor pesanan tidak ditemukan', 'bad')
            nav(`/pesanan/${p.nomor}`)
          }}
        >
          Cek Status
        </Button>
        <Card flat className="mt-3 text-[12px] text-ink3">Contoh untuk dicoba: <b className="text-ink">TK-RINI</b>, <b className="text-ink">TK-JOKO</b>, <b className="text-ink">TK-NRTI</b></Card>
      </Sheet>
    </Screen>
  )
}
