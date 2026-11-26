// Integrasi WhatsApp (disimulasikan lewat link wa.me) + template pesan.
import { hitungPesanan } from './calc'
import { hariLabel, jam, namaPendek, rupiah } from './format'

/** 0812-3456-7890 -> 6281234567890 */
export const normHP = (hp) => {
  let d = String(hp || '').replace(/\D/g, '')
  if (d.startsWith('0')) d = '62' + d.slice(1)
  else if (d.startsWith('8')) d = '62' + d
  return d
}

export const waLink = (hp, text) => `https://wa.me/${normHP(hp)}?text=${encodeURIComponent(text)}`
export const waShareLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`

export const bukaWA = (hp, text) => window.open(hp ? waLink(hp, text) : waShareLink(text), '_blank', 'noopener')

export const urlApp = (path) => `${window.location.origin}${path}`
export const urlTrip = (trip) => urlApp(`/t/${trip.kode}`)
export const urlPesanan = (p) => urlApp(`/pesanan/${p.nomor}`)

const teksDeposit = (trip) => {
  if (!trip.deposit?.pakai) return ''
  return trip.kategori === 'katalog'
    ? `\nDP ${trip.deposit.nilai}% di awal, sisanya setelah belanja.`
    : `\nTanda jadi ${rupiah(trip.deposit.nilai)} setelah titipan di-ACC.`
}

export function pesanBagikanTrip(trip, pj) {
  const isi =
    trip.kategori === 'katalog'
      ? `Ada ${trip.katalog.length} pilihan barang, harga sudah pasti — tinggal pilih.`
      : 'Titip apa saja sesuai keterangan, tulis sendiri daftarnya.'
  return (
    `🛵 *${hariLabel(trip.berangkat)} saya ke ${trip.tujuan}!*\n` +
    (trip.judul ? `${trip.judul}\n` : '') +
    `\nBerangkat jam ${jam(trip.berangkat)}, pesan sebelum ${jam(trip.deadline)} ya.\n` +
    `${isi}\nOngkos jasa ${trip.ongkosPersen}%.` +
    teksDeposit(trip) +
    `\n\nTitip lewat link ini 👇\n${urlTrip(trip)}\n\n— ${namaPendek(pj.nama)}`
  )
}

export function pesanTagihanDP(p, trip, pj) {
  const c = hitungPesanan(p, trip)
  const label = trip.kategori === 'katalog' ? `DP ${trip.deposit.nilai}%` : 'tanda jadi'
  const rincian =
    trip.kategori === 'katalog'
      ? `\nTotal pesanan: ${rupiah(c.totalBayar)} (termasuk ongkos ${trip.ongkosPersen}%)\n`
      : '\nTotal akhir menyusul setelah saya belanja.\n'
  return (
    `Halo ${namaPendek(p.penitipNama)} 🙏\n` +
    `Titipan *${p.nomor}* untuk trip ${trip.tujuan} sudah saya terima.\n` +
    rincian +
    `\nMohon bayar ${label}: *${rupiah(p.depositNominal)}*\n` +
    `Ke: ${pj.infoBayar || '(tanyakan rekening)'}\n\n` +
    `Setelah transfer, kabari di sini ya. Cek status: ${urlPesanan(p)}\n— ${namaPendek(pj.nama)}`
  )
}

export function pesanTagihanAkhir(p, trip, pj) {
  const c = hitungPesanan(p, trip)
  const baris = p.items
    .map((i) =>
      i.status === 'tidak_ada'
        ? `✗ ${i.nama} (tidak ada)`
        : `✓ ${i.nama} ×${i.qty} — ${rupiah((Number(i.hargaSatuan) || 0) * i.qty)}`,
    )
    .join('\n')
  const dp = c.depositTerbayar
    ? `Sudah dibayar (${trip.kategori === 'katalog' ? 'DP' : 'tanda jadi'}): −${rupiah(c.depositTerbayar)}\n`
    : ''
  const akhir =
    c.tagihanAkhir >= 0
      ? `*Sisa tagihan: ${rupiah(c.tagihanAkhir)}*`
      : `*Kelebihan bayar ${rupiah(-c.tagihanAkhir)} akan saya kembalikan.*`
  return (
    `Halo ${namaPendek(p.penitipNama)} 🙏\nTitipan *${p.nomor}* sudah saya belanjakan:\n\n${baris}\n\n` +
    `Subtotal barang: ${rupiah(c.totalBarang)}\nOngkos jasa (${trip.ongkosPersen}%): ${rupiah(c.ongkos)}\n` +
    `*Total: ${rupiah(c.totalBayar)}*\n${dp}${akhir}\n\n` +
    `Bayar ke: ${pj.infoBayar || '(tanyakan rekening)'} atau tunai saat ambil barang.\n` +
    `Rincian: ${urlPesanan(p)}\n\nMatur nuwun 🙏\n— ${namaPendek(pj.nama)}`
  )
}

export function pesanDitolak(p, trip, pj) {
  return (
    `Halo ${namaPendek(p.penitipNama)}, mohon maaf titipan *${p.nomor}* untuk trip ${trip.tujuan} belum bisa saya ambil.\n` +
    `Alasan: ${p.alasanTolak || '-'}\n\nSilakan cari penjastip lain di TitipKota ya 🙏\n— ${namaPendek(pj.nama)}`
  )
}

export function pesanBuktiBayar(p, trip, jenis, nominal) {
  return (
    `Halo, saya ${p.penitipNama}. Saya sudah transfer ${jenis} *${rupiah(nominal)}* ` +
    `untuk titipan *${p.nomor}* (trip ${trip.tujuan}). Mohon dicek ya 🙏`
  )
}

export function pesanTagihKomisi(pj, periodeLabel, jumlah, komisi) {
  return (
    `Halo ${namaPendek(pj.nama)} 👋\nRekap komisi TitipKota periode ${periodeLabel}:\n` +
    `${jumlah} orderan × Rp 500 = *${rupiah(komisi)}*\n\nPembayaran ke QRIS/rekening TitipKota. Terima kasih! 🙏`
  )
}
