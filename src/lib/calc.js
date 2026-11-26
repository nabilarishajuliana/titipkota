// Semua rumus uang TitipKota ada di sini (lihat SRS v2 bagian 4 & 15).

export const KOMISI_PER_ORDER = 500
export const BIAYA_TETAP_BULANAN = 250000

/**
 * Hitung rincian uang satu pesanan.
 * - Item berstatus "tidak_ada" tidak ikut dihitung.
 * - Ongkos = persen dari total harga barang.
 * - Tagihan akhir = total bayar − deposit yang sudah dibayar.
 */
export function hitungPesanan(pesanan, trip) {
  const items = pesanan.items || []
  const aktif = items.filter((i) => i.status !== 'tidak_ada')
  const totalBarang = aktif.reduce((s, i) => s + (Number(i.hargaSatuan) || 0) * (Number(i.qty) || 0), 0)
  const ongkos = Math.round((totalBarang * (Number(trip?.ongkosPersen) || 0)) / 100)
  const totalBayar = totalBarang + ongkos
  const deposit = Number(pesanan.depositNominal) || 0
  const depositTerbayar = pesanan.depositDibayar ? deposit : 0
  const tagihanAkhir = totalBayar - depositTerbayar
  const estimasiBarang = aktif.reduce(
    (s, i) => s + (Number(i.hargaSatuan) || Number(i.hargaEstimasi) || 0) * (Number(i.qty) || 0),
    0,
  )
  return {
    totalBarang,
    ongkos,
    totalBayar,
    deposit,
    depositTerbayar,
    tagihanAkhir,
    estimasiBarang,
    jumlahItem: aktif.reduce((s, i) => s + (Number(i.qty) || 0), 0),
    hargaLengkap: aktif.every((i) => Number(i.hargaSatuan) > 0),
  }
}

/** Nominal deposit yang diminta saat pesanan dibuat. Katalog = persen, Bebas = flat. */
export function hitungDepositAwal(trip, totalBayar) {
  if (!trip?.deposit?.pakai) return 0
  if (trip.kategori === 'katalog') return Math.round((totalBayar * (Number(trip.deposit.nilai) || 0)) / 100)
  return Number(trip.deposit.nilai) || 0
}

/** Cek apakah pesanan sudah bisa ditandai "selesai belanja". */
export function cekSiapSelesai(pesanan, trip) {
  const items = pesanan.items || []
  const belum = items.filter((i) => i.status === 'menunggu').length
  const tanpaHarga =
    trip.kategori === 'bebas' ? items.filter((i) => i.status === 'dibeli' && !(Number(i.hargaSatuan) > 0)).length : 0
  const semuaTidakAda = items.length > 0 && items.every((i) => i.status === 'tidak_ada')
  return { ok: belum === 0 && tanpaHarga === 0, belum, tanpaHarga, semuaTidakAda }
}

/** Contoh simulasi untuk layar buat trip. */
export function contohHitung({ kategori, ongkosPersen, deposit, barang = 100000 }) {
  const ongkos = Math.round((barang * (Number(ongkosPersen) || 0)) / 100)
  const total = barang + ongkos
  const dp = hitungDepositAwal({ kategori, deposit }, total)
  return { barang, ongkos, total, dp, sisa: total - dp }
}
