// Rekap komisi platform per minggu (Senin–Minggu).
import { hitungPesanan, KOMISI_PER_ORDER } from './calc'
import { toDateInput } from './format'

export function awalMinggu(d = new Date()) {
  const x = new Date(d)
  const hari = (x.getDay() + 6) % 7 // Senin = 0
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - hari)
  return x
}

export const kunciPeriode = (d = new Date()) => toDateInput(awalMinggu(d))

/** Daftar periode: minggu ini, minggu lalu, dst. */
export function daftarPeriode(n = 3) {
  const now = awalMinggu()
  return Array.from({ length: n }, (_, i) => {
    const mulai = new Date(now)
    mulai.setDate(mulai.getDate() - i * 7)
    const akhir = new Date(mulai)
    akhir.setDate(akhir.getDate() + 6)
    const f = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
    return {
      key: toDateInput(mulai),
      mulai,
      akhir,
      label: `${f(mulai)} – ${f(akhir)}`,
      nama: i === 0 ? 'Minggu ini' : i === 1 ? 'Minggu lalu' : `${i} minggu lalu`,
      berjalan: i === 0,
    }
  })
}

/** Statistik satu penjastip pada satu periode: data dasar (seed) + transaksi lunas nyata di app. */
export function statPenjastip(db, pjId, periodeKey) {
  const base = db.statBase?.[`${pjId}|${periodeKey}`] || { orderan: 0, omzet: 0, ongkos: 0 }
  const tripMap = new Map(db.trips.filter((t) => t.penjastipId === pjId).map((t) => [t.id, t]))
  let orderan = 0
  let omzet = 0
  let ongkos = 0
  for (const p of db.pesanan) {
    const trip = tripMap.get(p.tripId)
    if (!trip || p.status !== 'lunas' || !p.lunasAt) continue
    if (kunciPeriode(new Date(p.lunasAt)) !== periodeKey) continue
    const c = hitungPesanan(p, trip)
    orderan += 1
    omzet += c.totalBayar
    ongkos += c.ongkos
  }
  const total = {
    orderan: base.orderan + orderan,
    omzet: base.omzet + omzet,
    ongkos: base.ongkos + ongkos,
  }
  return { ...total, komisi: total.orderan * KOMISI_PER_ORDER }
}

export function rekapKomisi(db, periodeKey) {
  return db.penjastip
    .filter((pj) => pj.status === 'aktif' || pj.status === 'nonaktif')
    .map((pj) => {
      const s = statPenjastip(db, pj.id, periodeKey)
      const key = `${pj.id}|${periodeKey}`
      return { pj, key, ...s, status: db.komisiStatus?.[key] || 'pending' }
    })
    .filter((r) => r.orderan > 0)
    .sort((a, b) => b.komisi - a.komisi)
}
