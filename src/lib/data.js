// Fungsi bantu untuk membaca data (selector) dari database lokal.
import { normNama, rupiah } from './format'
import { hitungPesanan } from './calc'

export const cariTripKode = (db, kode) =>
  db.trips.find((t) => t.kode.toLowerCase() === String(kode || '').toLowerCase())

export const cariPesananNomor = (db, nomor) =>
  db.pesanan.find((p) => p.nomor.toLowerCase() === String(nomor || '').trim().toLowerCase())

export const tripById = (db, id) => db.trips.find((t) => t.id === id)
export const penjastipOf = (db, id) => db.penjastip.find((p) => p.id === id)
export const pesananOfTrip = (db, tripId) => db.pesanan.filter((p) => p.tripId === tripId)

export const isTerpercaya = (pj) => (pj?.jumlahUlasan || 0) >= 15 && (pj?.rating || 0) >= 4.7

/** Info turunan sebuah trip: buka/tutup, slot, hitungan status pesanan, omzet. */
export function infoTrip(db, trip, now = Date.now()) {
  const semua = pesananOfTrip(db, trip.id)
  const aktif = semua.filter((p) => p.status !== 'ditolak')
  const terisi = aktif.length
  const sisa = trip.batasSlot ? Math.max(0, trip.batasSlot - terisi) : null
  const lewat = now > new Date(trip.deadline).getTime()
  const penuh = sisa === 0
  const buka = trip.status === 'open' && !lewat && !penuh

  let label = 'Tutup'
  let tone = 'gray'
  if (trip.status === 'selesai') label = 'Selesai'
  else if (buka) [label, tone] = ['Buka', 'ok']
  else if (penuh && trip.status === 'open') [label, tone] = ['Penuh', 'bad']
  else if (lewat && trip.status === 'open') label = 'Lewat batas'

  const hitung = (s) => semua.filter((p) => p.status === s).length
  const omzet = semua.filter((p) => p.status === 'lunas').reduce((s, p) => s + hitungPesanan(p, trip).totalBayar, 0)

  return {
    semua,
    aktif,
    terisi,
    sisa,
    lewat,
    penuh,
    buka,
    label,
    tone,
    review: hitung('review'),
    menungguDP: hitung('menunggu_dp'),
    dikonfirmasi: hitung('dikonfirmasi'),
    dibelanjakan: hitung('dibelanjakan'),
    selesaiBelanja: hitung('selesai_belanja'),
    menungguLunas: hitung('menunggu_pelunasan'),
    lunas: hitung('lunas'),
    ditolak: hitung('ditolak'),
    omzet,
  }
}

export const deskripsiDeposit = (trip) => {
  if (!trip.deposit?.pakai) return 'Tanpa deposit'
  return trip.kategori === 'katalog' ? `DP ${trip.deposit.nilai}% dari total` : `Tanda jadi ${rupiah(trip.deposit.nilai)}`
}

const BARANG_UMUM = [
  'Beras 5kg', 'Minyak Goreng 1L', 'Minyak Goreng 2L', 'Gula Pasir 1kg', 'Telur Ayam 1kg', 'Tepung Terigu 1kg',
  'Bawang Merah 1/4kg', 'Bawang Putih 1/4kg', 'Cabai Rawit 1/4kg', 'Kecap Manis', 'Mi Instan', 'Sabun Mandi',
  'Deterjen 800g', 'Kopi Bubuk', 'Teh Celup', 'Susu Kental Manis', 'Garam', 'Paracetamol 1 strip', 'Minyak Kayu Putih',
]

/** Kamus barang untuk autocomplete: dari riwayat titipan ke penjastip ini + barang umum. */
export function kamusBarang(db, pjId) {
  const tripIds = new Set(db.trips.filter((t) => t.penjastipId === pjId).map((t) => t.id))
  const peta = new Map()
  for (const p of db.pesanan) {
    if (!tripIds.has(p.tripId)) continue
    for (const i of p.items) {
      const k = normNama(i.nama)
      if (!k) continue
      const ada = peta.get(k)
      if (ada) ada.frek += 1
      else peta.set(k, { nama: i.nama, frek: 1 })
    }
  }
  for (const n of BARANG_UMUM) {
    const k = normNama(n)
    if (!peta.has(k)) peta.set(k, { nama: n, frek: 0 })
  }
  return [...peta.values()].sort((a, b) => b.frek - a.frek || a.nama.localeCompare(b.nama))
}

/** Kunci grup belanja: katalog per id barang, bebas per nama yang dinormalisasi. */
export const kunciGrup = (item) => (item.katalogId ? `k:${item.katalogId}` : `n:${normNama(item.nama)}`)
