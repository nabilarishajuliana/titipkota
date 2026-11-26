// Komponen domain TitipKota: kartu trip, kartu pesanan, timeline status, rincian uang, preview WA.
import { Link } from 'react-router-dom'
import { Avatar, Badge, KategoriBadge, KV, Rating, StatusBadge } from './ui'
import { Icon } from './Icon'
import { hariLabel, jam, rupiah, waktuRelatif, tanggal } from '../lib/format'
import { isTerpercaya } from '../lib/data'
import { hitungPesanan } from '../lib/calc'
import { langkahPesanan, posisiLangkah } from '../lib/status'

export function TerpercayaBadge({ pj }) {
  if (!isTerpercaya(pj)) return null
  return (
    <Badge tone="ok">
      <Icon name="shield" className="size-3" strokeWidth={2.5} /> Terpercaya
    </Badge>
  )
}

export function TripCard({ trip, pj, info, to }) {
  return (
    <Link to={to} className="block bg-white rounded-2xl shadow-card p-3.5 transition active:scale-[.99] hover:shadow-lift/40">
      <div className="flex gap-3 items-start">
        <Avatar nama={pj.nama} warna={pj.warna} foto={pj.foto} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <b className="text-[15px] tracking-tight">{pj.nama}</b>
            <TerpercayaBadge pj={pj} />
          </div>
          <div className="text-[12px] text-ink3 mt-0.5 flex items-center gap-1 flex-wrap">
            @{pj.username} · {pj.desa} · <Rating pj={pj} />
          </div>
        </div>
        <Badge tone={info.tone}>{info.label}</Badge>
      </div>
      <div className="mt-3 rounded-xl bg-line2/70 p-3">
        <div className="flex items-center gap-2 min-w-0">
          <KategoriBadge kategori={trip.kategori} />
          <span className="text-[14px] font-bold truncate">{trip.tujuan}</span>
        </div>
        {trip.judul && <div className="text-[12.5px] text-ink2 mt-1 truncate">{trip.judul}</div>}
        <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[12px] font-semibold text-ink2">
          <span className="inline-flex items-center gap-1">
            <Icon name="clock" className="size-3.5 text-ink3" /> {hariLabel(trip.berangkat)} · {jam(trip.berangkat)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="percent" className="size-3.5 text-ink3" /> Ongkos {trip.ongkosPersen}%
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="users" className="size-3.5 text-ink3" />
            {info.sisa == null ? 'Slot bebas' : info.sisa === 0 ? 'Slot penuh' : `${info.sisa} slot lagi`}
          </span>
        </div>
      </div>
    </Link>
  )
}

/** Kartu ringkas pesanan (untuk riwayat penitip & daftar penjastip). */
export function PesananRow({ p, trip, judul, sub, to, right }) {
  const c = hitungPesanan(p, trip)
  const nilai =
    p.status === 'menunggu_dp'
      ? `DP ${rupiah(p.depositNominal)}`
      : p.status === 'menunggu_pelunasan' || p.status === 'selesai_belanja'
        ? `Sisa ${rupiah(c.tagihanAkhir)}`
        : c.totalBarang > 0
          ? rupiah(c.totalBayar)
          : `${p.items.length} barang`
  return (
    <Link to={to} className="flex items-center gap-3 py-3 border-b border-line2 last:border-0">
      <div className="flex-1 min-w-0">
        <div className="text-[14.5px] font-semibold truncate">{judul}</div>
        <div className="text-[12px] text-ink3 truncate mt-0.5">{sub}</div>
      </div>
      <div className="text-right shrink-0">
        {right ?? (
          <>
            <StatusBadge status={p.status} />
            <div className="text-[12.5px] font-bold mt-1">{nilai}</div>
          </>
        )}
      </div>
      <Icon name="chevron" className="size-4 text-ink3 shrink-0" />
    </Link>
  )
}

export function Timeline({ trip, p }) {
  if (p.status === 'ditolak')
    return (
      <div className="flex gap-3 items-start">
        <div className="size-7 rounded-full bg-bad text-white grid place-items-center shrink-0">
          <Icon name="x" className="size-4" strokeWidth={3} />
        </div>
        <div>
          <div className="text-[14px] font-bold text-bad">Titipan ditolak</div>
          <div className="text-[12.5px] text-ink2 mt-0.5">Alasan: {p.alasanTolak || '-'}</div>
        </div>
      </div>
    )
  const langkah = langkahPesanan(trip)
  const pos = posisiLangkah(langkah, p.status)
  const waktu = (key) => (key === 'dibuat' ? p.createdAt : [...(p.riwayat || [])].reverse().find((r) => r.status === key)?.at)
  return (
    <ol className="relative">
      {langkah.map((s, i) => {
        const selesai = i < pos || p.status === 'lunas'
        const kini = i === pos && p.status !== 'lunas'
        const at = waktu(s.key)
        return (
          <li key={s.key} className="flex gap-3 pb-3.5 last:pb-0 relative">
            {i < langkah.length - 1 && (
              <span className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${selesai ? 'bg-ok' : 'bg-line'}`} />
            )}
            <span
              className={`relative z-10 size-7 rounded-full grid place-items-center shrink-0 text-[11px] font-bold ${
                selesai ? 'bg-ok text-white' : kini ? 'bg-primary text-white ring-4 ring-primary-soft' : 'bg-line2 text-ink3'
              }`}
            >
              {selesai ? <Icon name="check" className="size-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <div className="pt-1 min-w-0">
              <div className={`text-[13.5px] leading-tight ${kini ? 'font-bold text-ink' : selesai ? 'font-semibold' : 'text-ink3'}`}>
                {s.label}
              </div>
              {(selesai || kini) && at && <div className="text-[11px] text-ink3 mt-0.5">{waktuRelatif(at)}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Rincian uang satu pesanan. */
export function RincianUang({ p, trip, compact }) {
  const c = hitungPesanan(p, trip)
  const harga = trip.kategori === 'katalog' || c.totalBarang > 0
  const labelDP = trip.kategori === 'katalog' ? `DP ${trip.deposit?.nilai || 0}%` : 'Tanda jadi'
  return (
    <div>
      {harga ? (
        <>
          <KV k="Subtotal barang" v={rupiah(c.totalBarang)} />
          <KV k={`Ongkos jasa (${trip.ongkosPersen}%)`} v={rupiah(c.ongkos)} />
          <div className="border-t-[1.5px] border-line mt-1 pt-1">
            <KV k="Total" v={rupiah(c.totalBayar)} strong />
          </div>
        </>
      ) : (
        <KV k="Total barang" v="Diisi setelah belanja" muted />
      )}
      {p.depositNominal > 0 && (
        <KV
          k={`${labelDP} ${p.depositDibayar ? '(sudah dibayar)' : '(belum dibayar)'}`}
          v={p.depositDibayar ? `−${rupiah(p.depositNominal)}` : rupiah(p.depositNominal)}
          className={p.depositDibayar ? 'text-ok' : ''}
        />
      )}
      {!compact && harga && ['selesai_belanja', 'menunggu_pelunasan', 'lunas'].includes(p.status) && (
        <div className={`mt-2 rounded-xl px-3 py-2.5 flex justify-between items-center ${p.status === 'lunas' ? 'bg-ok-soft' : 'bg-accent-soft'}`}>
          <span className={`text-[13px] font-bold ${p.status === 'lunas' ? 'text-ok' : 'text-accent-dark'}`}>
            {p.status === 'lunas' ? 'Sudah lunas' : c.tagihanAkhir >= 0 ? 'Sisa tagihan' : 'Kelebihan bayar (dikembalikan)'}
          </span>
          <span className={`text-[18px] font-extrabold ${p.status === 'lunas' ? 'text-ok' : 'text-accent-dark'}`}>
            {rupiah(Math.abs(p.status === 'lunas' ? c.totalBayar : c.tagihanAkhir))}
          </span>
        </div>
      )}
    </div>
  )
}

export function DaftarItem({ p, trip, tampilHarga = true }) {
  return (
    <div>
      {p.items.map((i) => {
        const tidak = i.status === 'tidak_ada'
        return (
          <div key={i.id} className="flex items-start gap-2.5 py-2.5 border-b border-line2 last:border-0">
            <span
              className={`mt-0.5 size-6 rounded-lg grid place-items-center shrink-0 text-[12px] ${
                i.status === 'dibeli' ? 'bg-ok-soft text-ok' : tidak ? 'bg-bad-soft text-bad' : 'bg-warn-soft text-warn'
              }`}
            >
              {i.status === 'dibeli' ? '✓' : tidak ? '✕' : '⏳'}
            </span>
            <div className="flex-1 min-w-0">
              <div className={`text-[14px] font-semibold leading-snug ${tidak ? 'line-through text-ink3' : ''}`}>
                {i.nama} <span className="text-ink3 font-medium">×{i.qty}</span>
              </div>
              {i.catatan && <div className="text-[11.5px] text-warn font-semibold mt-0.5">📝 {i.catatan}</div>}
              {tidak && <div className="text-[11.5px] text-bad mt-0.5">Tidak tersedia, tidak ditagih</div>}
              {!tidak && !i.hargaSatuan && i.hargaEstimasi && (
                <div className="text-[11.5px] text-ink3 mt-0.5">Perkiraan penitip {rupiah(i.hargaEstimasi)}/pcs</div>
              )}
            </div>
            {tampilHarga && (
              <div className="text-right shrink-0">
                {i.hargaSatuan && !tidak ? (
                  <>
                    <div className="text-[13.5px] font-bold">{rupiah(i.hargaSatuan * i.qty)}</div>
                    {i.qty > 1 && <div className="text-[11px] text-ink3">@{rupiah(i.hargaSatuan)}</div>}
                  </>
                ) : (
                  <span className="text-[12px] text-ink3">{tidak ? '—' : trip.kategori === 'bebas' ? 'menunggu' : ''}</span>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function WaPreview({ text, jamKirim }) {
  return (
    <div className="rounded-xl p-3 bg-[#E5DDD5]">
      <div className="ml-auto max-w-[92%] bg-[#DCF8C6] rounded-[10px] rounded-tr-sm px-3 py-2.5 text-[12.5px] leading-relaxed text-[#111] whitespace-pre-line shadow-sm break-words">
        {text.replace(/\*/g, '')}
        <div className="text-[10px] text-[#667781] text-right mt-1">{jamKirim || jam(new Date().toISOString())} ✓✓</div>
      </div>
    </div>
  )
}

export function InfoPenjastipMini({ pj, trip }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar nama={pj.nama} warna={pj.warna} foto={pj.foto} size="sm" />
      <div className="min-w-0">
        <div className="text-[14px] font-bold truncate">{pj.nama}</div>
        <div className="text-[11.5px] text-ink3 truncate">
          {trip.tujuan} · {tanggal(trip.berangkat, { day: 'numeric', month: 'short' })} {jam(trip.berangkat)}
        </div>
      </div>
    </div>
  )
}
