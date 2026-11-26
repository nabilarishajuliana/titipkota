// Data contoh awal TitipKota. Semua waktu dibuat relatif terhadap "sekarang",
// jadi demo selalu terlihat segar kapan pun dibuka.
import { langkahPesanan } from '../lib/status'
import { kunciPeriode } from '../lib/komisi'

export const VERSI_DATA = 4

let seq = 0
const sid = (p) => `${p}_seed${++seq}`

const MENIT = 60000

function bulat30(d) {
  const x = new Date(d)
  x.setSeconds(0, 0)
  const m = x.getMinutes()
  x.setMinutes(m <= 30 ? 30 : 60)
  return x
}

function hariLalu(n, jamKe = 9, menit = 0) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(jamKe, menit, 0, 0)
  return d
}

function besok(jamKe, menit = 0) {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(jamKe, menit, 0, 0)
  return d
}

const iso = (d) => new Date(d).toISOString()

const foto = (emoji, warna, caption = '') => ({ type: 'emoji', emoji, warna, caption })

function item(nama, qty = 1, o = {}) {
  return {
    id: sid('it'),
    nama,
    qty,
    catatan: o.catatan || '',
    hargaEstimasi: o.est ?? null,
    hargaSatuan: o.harga ?? null,
    katalogId: o.katalogId || null,
    status: o.status || 'menunggu',
  }
}

function riwayatSampai(trip, status, mulai) {
  if (status === 'ditolak') return [{ status: 'ditolak', at: iso(new Date(mulai).getTime() + 8 * MENIT) }]
  const keys = langkahPesanan(trip).map((s) => s.key).filter((k) => k !== 'dibuat')
  const idx = keys.indexOf(status)
  return keys.slice(0, idx + 1).map((k, i) => ({ status: k, at: iso(new Date(mulai).getTime() + (i + 1) * 9 * MENIT) }))
}

function pesanan(trip, o) {
  const createdAt = iso(o.dibuat)
  const lunas = o.status === 'lunas'
  return {
    id: sid('ps'),
    nomor: o.nomor,
    tripId: trip.id,
    penitipId: o.penitipId || null,
    penitipNama: o.nama,
    penitipHp: o.hp,
    penitipAlamat: o.alamat,
    catatan: o.catatan || '',
    items: o.items,
    status: o.status,
    depositNominal: o.dp || 0,
    depositDibayar: !!o.dpDibayar,
    alasanTolak: o.alasan || '',
    tagihanTerkirim: ['menunggu_pelunasan', 'lunas'].includes(o.status),
    riwayat: riwayatSampai(trip, o.status, createdAt),
    createdAt,
    lunasAt: lunas ? iso(o.lunasAt || new Date(o.dibuat).getTime() + 6 * 60 * MENIT) : null,
  }
}

export function buatSeed() {
  seq = 0
  const now = new Date()

  // ---------------- PENJASTIP ----------------
  const penjastip = [
    {
      id: 'pj1', nama: 'Bu Siti Aminah', username: 'busiti', hp: '081355667788', pin: '123456',
      desa: 'Desa Taal', kabupaten: 'Bondowoso', warna: 0,
      bio: 'Jastip sembako & kebutuhan harian dari Pasar Induk Bondowoso. Berangkat Senin, Rabu, Jumat pagi. Sudah jalan 4 tahun, insyaallah amanah 🙏',
      tokoLangganan: 'Pasar Induk Bondowoso\nApotek Sehat Bersama\nToko Bangunan Jaya',
      infoBayar: 'BCA 1234567890 a.n. Siti Aminah', foto: null, qris: null,
      rating: 4.9, jumlahUlasan: 32, tripSelesai: 218, totalOrderan: 1412, sejak: 2022,
      status: 'aktif', createdAt: iso(hariLalu(400)),
    },
    {
      id: 'pj2', nama: 'Mas Budi Santoso', username: 'masbudi', hp: '085711223344', pin: '123456',
      desa: 'Desa Taal', kabupaten: 'Bondowoso', warna: 1,
      bio: 'Tiap sore lewat Pasar Kue Bondowoso. Buka PO jajanan pasar & es dawet, harga pasti, tinggal pilih.',
      tokoLangganan: 'Pasar Kue Bondowoso\nMartabak Pak Kumis',
      infoBayar: 'DANA 085711223344 a.n. Budi Santoso', foto: null, qris: null,
      rating: 4.7, jumlahUlasan: 18, tripSelesai: 96, totalOrderan: 610, sejak: 2024,
      status: 'aktif', createdAt: iso(hariLalu(300)),
    },
    {
      id: 'pj3', nama: 'Mbak Ani Rahayu', username: 'mbakani', hp: '089544332211', pin: '123456',
      desa: 'Desa Wonosari', kabupaten: 'Bondowoso', warna: 3,
      bio: 'Mahasiswi, ke Jember 4× seminggu. Bisa titip barang Roxy Square & Pasar Tanjung.',
      tokoLangganan: 'Roxy Square Jember\nPasar Tanjung Jember',
      infoBayar: 'BRI 0987654321 a.n. Ani Rahayu', foto: null, qris: null,
      rating: 5.0, jumlahUlasan: 6, tripSelesai: 14, totalOrderan: 41, sejak: 2026,
      status: 'aktif', createdAt: iso(hariLalu(80)),
    },
    {
      id: 'pj4', nama: 'Pak Hendra Wijaya', username: 'hendrajastip', hp: '082233445566', pin: '123456',
      desa: 'Desa Sumber Kalong', kabupaten: 'Bondowoso', warna: 2,
      bio: 'Belanja grosir tiap minggu. Paket sembako hemat dengan harga grosir, cocok buat stok dapur.',
      tokoLangganan: 'Toko Grosir Sumber Rejeki',
      infoBayar: 'Mandiri 1400012345678 a.n. Hendra Wijaya', foto: null, qris: null,
      rating: 4.8, jumlahUlasan: 41, tripSelesai: 260, totalOrderan: 1980, sejak: 2021,
      status: 'aktif', createdAt: iso(hariLalu(500)),
    },
    {
      id: 'pj5', nama: 'Bu Wati Lestari', username: 'buwati', hp: '081277889900', pin: '123456',
      desa: 'Desa Taal', kabupaten: 'Bondowoso', warna: 4,
      bio: 'Ke pasar tiap pagi buat jualan sayur. Sekalian bisa dititipi bumbu & sayuran segar.',
      tokoLangganan: 'Pasar Induk Bondowoso (los sayur)',
      infoBayar: 'Tunai saat ambil barang', foto: null, qris: null,
      rating: 4.6, jumlahUlasan: 12, tripSelesai: 58, totalOrderan: 300, sejak: 2025,
      status: 'aktif', createdAt: iso(hariLalu(200)),
    },
    {
      id: 'pj6', nama: 'Nur Fadilah', username: 'nurfadilah', hp: '082211334455', pin: '123456',
      desa: 'Desa Taal', kabupaten: 'Bondowoso', warna: 1,
      bio: 'Mahasiswa, ke Bondowoso 4× seminggu buat kuliah. Mau coba buka jastip buat tambahan uang jajan.',
      tokoLangganan: '', infoBayar: 'DANA 082211334455', foto: null, qris: null,
      rating: 0, jumlahUlasan: 0, tripSelesai: 0, totalOrderan: 0, sejak: 2026,
      status: 'pending_verif', createdAt: iso(new Date(now.getTime() - 2 * 60 * MENIT)),
    },
    {
      id: 'pj7', nama: 'Agus Priyanto', username: 'aguspri', hp: '085677889900', pin: '123456',
      desa: 'Desa Wonosari', kabupaten: 'Bondowoso', warna: 2,
      bio: 'Kerja di Bondowoso, pulang pergi tiap hari. Sudah sering dititipi tetangga, mau dirapikan lewat aplikasi.',
      tokoLangganan: '', infoBayar: 'BRI 1122334455', foto: null, qris: null,
      rating: 0, jumlahUlasan: 0, tripSelesai: 0, totalOrderan: 0, sejak: 2026,
      status: 'pending_verif', createdAt: iso(new Date(now.getTime() - 5 * 60 * MENIT)),
    },
  ]

  // ---------------- PENITIP ----------------
  const penitip = [
    { id: 'pn1', nama: 'Bu Rini Astuti', hp: '081234567890', pin: '123456', alamat: 'Dusun Krajan RT 02/RW 01, Desa Taal (rumah cat hijau dekat musala)', createdAt: iso(hariLalu(60)) },
    { id: 'pn2', nama: 'Bu Marni', hp: '087899001122', pin: '123456', alamat: 'Dusun Sumber RT 03/RW 02, Desa Taal', createdAt: iso(hariLalu(40)) },
  ]

  const trips = []
  const semuaPesanan = []

  // ---------------- TRIP 1 · Bu Siti · BEBAS · hari ini ----------------
  const b1 = bulat30(new Date(now.getTime() + 150 * MENIT))
  const t1 = {
    id: 'trip1', kode: 'TR-SITI', penjastipId: 'pj1', kategori: 'bebas',
    tujuan: 'Pasar Induk Bondowoso', judul: 'Sembako, sayur & obat bebas',
    berangkat: iso(b1), deadline: iso(b1.getTime() - 30 * MENIT), batasSlot: 10,
    catatan: 'Saya ke Pasar Induk Bondowoso lalu mampir Apotek Sehat Bersama. Titip sembako, sayur, bumbu, atau obat bebas boleh. Barang berat maksimal 10 kg per orang. Harga ikut harga pasar hari itu.',
    fotoPendukung: [
      foto('📋', 0, 'Kisaran harga sembako minggu ini'),
      foto('💊', 3, 'Apotek Sehat Bersama ikut mampir'),
    ],
    katalog: [], ongkosPersen: 10, deposit: { pakai: true, tipe: 'flat', nilai: 20000 },
    status: 'open', ungrouped: [], createdAt: iso(new Date(now.getTime() - 3 * 60 * MENIT)),
  }
  trips.push(t1)
  semuaPesanan.push(
    pesanan(t1, {
      nomor: 'TK-RINI', penitipId: 'pn1', nama: 'Bu Rini Astuti', hp: '081234567890', alamat: penitip[0].alamat,
      status: 'review', dp: 20000, dibuat: now.getTime() - 12 * MENIT,
      items: [
        item('Beras 5kg', 1, { catatan: 'merek Rojolele', est: 68000 }),
        item('Minyak Goreng 1L', 2, { est: 18000 }),
        item('Telur Ayam 1kg', 1),
      ],
    }),
    pesanan(t1, {
      nomor: 'TK-JOKO', nama: 'Pak Joko', hp: '085711223399', alamat: 'Dusun Krajan RT 01, Desa Taal',
      status: 'menunggu_dp', dp: 20000, dibuat: now.getTime() - 35 * MENIT,
      items: [item('Beras 5kg', 1), item('Gula Pasir 1kg', 1), item('Minyak Goreng 1L', 2)],
    }),
    pesanan(t1, {
      nomor: 'TK-MRNI', penitipId: 'pn2', nama: 'Bu Marni', hp: '087899001122', alamat: penitip[1].alamat,
      status: 'dikonfirmasi', dp: 20000, dpDibayar: true, dibuat: now.getTime() - 70 * MENIT,
      items: [item('Beras 5kg', 1), item('Telur Ayam 1kg', 1), item('Sabun Lifebuoy', 5, { catatan: 'yang merah' })],
    }),
    pesanan(t1, {
      nomor: 'TK-DEWI', nama: 'Mbak Dewi', hp: '089544332200', alamat: 'Dusun Tengah RT 04, Desa Taal',
      status: 'dikonfirmasi', dp: 20000, dpDibayar: true, dibuat: now.getTime() - 95 * MENIT,
      items: [
        item('Telur Ayam 1kg', 1, { catatan: 'telur ayam kampung' }),
        item('Gula Pasir 1kg', 1),
        item('Bawang Merah 1/2kg', 1, { est: 22000 }),
        item('Paracetamol 1 strip', 1),
      ],
    }),
  )

  // ---------------- TRIP 2 · Mas Budi · KATALOG · hari ini ----------------
  const b2 = bulat30(new Date(now.getTime() + 240 * MENIT))
  const kt2 = [
    { id: 'k21', nama: 'Risol Mayo', harga: 3000, desk: 'Isi smoked beef & telur, mayo melimpah', foto: foto('🥟', 4) },
    { id: 'k22', nama: 'Pastel Sayur', harga: 3000, desk: 'Isi wortel, kentang & bihun', foto: foto('🥠', 1) },
    { id: 'k23', nama: 'Lemper Ayam', harga: 2500, desk: 'Ketan gurih isi ayam suwir', foto: foto('🍙', 0) },
    { id: 'k24', nama: 'Kue Lumpur', harga: 2500, desk: 'Lembut, aroma pandan', foto: foto('🧁', 3) },
    { id: 'k25', nama: 'Es Dawet Ayu', harga: 5000, desk: 'Gula aren asli, dibungkus plastik', foto: foto('🥤', 2) },
    { id: 'k26', nama: 'Martabak Manis ½ loyang', harga: 15000, desk: 'Coklat keju, dipotong 6', foto: foto('🥞', 4) },
  ]
  const t2 = {
    id: 'trip2', kode: 'TR-BUDI', penjastipId: 'pj2', kategori: 'katalog',
    tujuan: 'Pasar Kue Bondowoso', judul: 'PO jajanan pasar & es dawet',
    berangkat: iso(b2), deadline: iso(b2.getTime() - 45 * MENIT), batasSlot: 15,
    catatan: 'Jajanan diambil sore, sampai desa sekitar jam 5. Bisa diambil di rumah saya atau saya antar untuk sekitar Dusun Krajan.',
    fotoPendukung: [], katalog: kt2, ongkosPersen: 10, deposit: { pakai: true, tipe: 'persen', nilai: 50 },
    status: 'open', ungrouped: [], createdAt: iso(new Date(now.getTime() - 5 * 60 * MENIT)),
  }
  trips.push(t2)
  const kItem = (k, qty) => item(k.nama, qty, { harga: k.harga, katalogId: k.id })
  semuaPesanan.push(
    pesanan(t2, {
      nomor: 'TK-RIN2', penitipId: 'pn1', nama: 'Bu Rini Astuti', hp: '081234567890', alamat: penitip[0].alamat,
      status: 'menunggu_dp', dp: 13750, dibuat: now.getTime() - 25 * MENIT,
      items: [kItem(kt2[0], 5), kItem(kt2[4], 2)],
    }),
    pesanan(t2, {
      nomor: 'TK-LILS', nama: 'Bu Lilis', hp: '081299887766', alamat: 'Dusun Krajan RT 03, Desa Taal',
      status: 'dikonfirmasi', dp: 19250, dpDibayar: true, dibuat: now.getTime() - 50 * MENIT,
      items: [kItem(kt2[2], 4), kItem(kt2[3], 4), kItem(kt2[5], 1)],
    }),
  )

  // ---------------- TRIP 3 · Mbak Ani · BEBAS · penuh ----------------
  const b3 = bulat30(new Date(now.getTime() + 100 * MENIT))
  const t3 = {
    id: 'trip3', kode: 'TR-ANI', penjastipId: 'pj3', kategori: 'bebas',
    tujuan: 'Roxy Square & Pasar Tanjung Jember', judul: 'Aksesoris HP, fashion, kebutuhan kos',
    berangkat: iso(b3), deadline: iso(b3.getTime() - 30 * MENIT), batasSlot: 3,
    catatan: 'Berangkat kuliah ke Jember. Titip barang Roxy (aksesoris HP, fashion) atau Pasar Tanjung. Tulis merek/warna sejelas mungkin ya. Maksimal 3 penitip.',
    fotoPendukung: [foto('📱', 3, 'Aksesoris HP Roxy'), foto('🧕', 4, 'Jilbab & fashion')],
    katalog: [], ongkosPersen: 12, deposit: { pakai: false, tipe: 'flat', nilai: 0 },
    status: 'open', ungrouped: [], createdAt: iso(new Date(now.getTime() - 20 * 60 * MENIT)),
  }
  trips.push(t3)
  semuaPesanan.push(
    pesanan(t3, {
      nomor: 'TK-RARA', nama: 'Kak Rara', hp: '081311112222', alamat: 'Desa Wonosari RT 01',
      status: 'dikonfirmasi', dibuat: now.getTime() - 4 * 60 * MENIT,
      items: [item('Casing HP Redmi Note 13', 1, { catatan: 'bening, anti-crack', est: 35000 }), item('Kabel data Type-C 1m', 1, { est: 25000 })],
    }),
    pesanan(t3, {
      nomor: 'TK-SLSA', nama: 'Dik Salsa', hp: '081322223333', alamat: 'Desa Wonosari RT 02',
      status: 'dikonfirmasi', dibuat: now.getTime() - 3 * 60 * MENIT,
      items: [item('Jilbab segi empat voal', 2, { catatan: 'warna mocca & hitam', est: 30000 })],
    }),
    pesanan(t3, {
      nomor: 'TK-YOGA', nama: 'Mas Yoga', hp: '081333334444', alamat: 'Desa Taal RT 05',
      status: 'dikonfirmasi', dibuat: now.getTime() - 2 * 60 * MENIT,
      items: [item('Kaos kaki hitam', 3), item('Tempered glass Samsung A15', 1)],
    }),
  )

  // ---------------- TRIP 4 · Pak Hendra · KATALOG · besok ----------------
  const b4 = besok(8, 0)
  const kt4 = [
    { id: 'k41', nama: 'Paket A Sembako', harga: 128000, desk: 'Beras 5kg + Minyak 2L + Gula 1kg', foto: foto('🧺', 0) },
    { id: 'k42', nama: 'Paket B Sarapan', harga: 96000, desk: 'Beras 5kg + Telur 1kg', foto: foto('📦', 2) },
    { id: 'k43', nama: 'Minyak Goreng 2L', harga: 36000, desk: 'Merek Sania / Bimoli', foto: foto('🫙', 4) },
    { id: 'k44', nama: 'Telur Ayam 1kg', harga: 29000, desk: 'Isi ±16 butir', foto: foto('🥚', 1) },
    { id: 'k45', nama: 'Gula Pasir 1kg', harga: 17500, desk: 'Gulaku', foto: foto('🍬', 3) },
    { id: 'k46', nama: 'Mi Instan 1 dus', harga: 112000, desk: 'Isi 40 bungkus, rasa campur', foto: foto('🍜', 4) },
  ]
  const t4 = {
    id: 'trip4', kode: 'TR-HNDR', penjastipId: 'pj4', kategori: 'katalog',
    tujuan: 'Toko Grosir Sumber Rejeki', judul: 'Paket sembako hemat harga grosir',
    berangkat: iso(b4), deadline: iso(besok(6, 0)), batasSlot: 20,
    catatan: 'Belanja grosir besok pagi. Barang diantar ke rumah sore harinya untuk Desa Taal & Sumber Kalong.',
    fotoPendukung: [], katalog: kt4, ongkosPersen: 5, deposit: { pakai: true, tipe: 'persen', nilai: 30 },
    status: 'open', ungrouped: [], createdAt: iso(new Date(now.getTime() - 8 * 60 * MENIT)),
  }
  trips.push(t4)
  semuaPesanan.push(
    pesanan(t4, {
      nomor: 'TK-MRN2', penitipId: 'pn2', nama: 'Bu Marni', hp: '087899001122', alamat: penitip[1].alamat,
      status: 'menunggu_dp', dp: 40320, dibuat: now.getTime() - 60 * MENIT,
      items: [kItem(kt4[0], 1)],
    }),
  )

  // ---------------- TRIP 5 · Bu Wati · BEBAS · besok ----------------
  const b5 = besok(6, 30)
  trips.push({
    id: 'trip5', kode: 'TR-WATI', penjastipId: 'pj5', kategori: 'bebas',
    tujuan: 'Pasar Induk Bondowoso (los sayur)', judul: 'Sayur, bumbu dapur & ikan segar',
    berangkat: iso(b5), deadline: iso(besok(5, 30)), batasSlot: null,
    catatan: 'Saya jualan sayur, jadi berangkat subuh. Titip sayur, bumbu, tahu tempe, ikan segar. Barang diantar sekalian keliling jam 9.',
    fotoPendukung: [foto('🥬', 0, 'Sayur segar tiap pagi')],
    katalog: [], ongkosPersen: 8, deposit: { pakai: true, tipe: 'flat', nilai: 15000 },
    status: 'open', ungrouped: [], createdAt: iso(new Date(now.getTime() - 60 * MENIT)),
  })

  // ---------------- RIWAYAT · Bu Siti (2 hari lalu, selesai) ----------------
  const t6 = {
    id: 'trip6', kode: 'TR-S2HR', penjastipId: 'pj1', kategori: 'bebas',
    tujuan: 'Pasar Induk Bondowoso', judul: 'Sembako & bumbu dapur',
    berangkat: iso(hariLalu(2, 9)), deadline: iso(hariLalu(2, 8, 30)), batasSlot: 10,
    catatan: 'Titip sembako & bumbu dapur.', fotoPendukung: [], katalog: [],
    ongkosPersen: 10, deposit: { pakai: true, tipe: 'flat', nilai: 20000 },
    status: 'selesai', ungrouped: [], createdAt: iso(hariLalu(2, 6)),
  }
  trips.push(t6)
  const beli = (nama, qty, harga, o = {}) => item(nama, qty, { ...o, harga, status: 'dibeli' })
  semuaPesanan.push(
    pesanan(t6, {
      nomor: 'TK-R2HL', penitipId: 'pn1', nama: 'Bu Rini Astuti', hp: '081234567890', alamat: penitip[0].alamat,
      status: 'lunas', dp: 20000, dpDibayar: true, dibuat: hariLalu(2, 7), lunasAt: hariLalu(2, 15),
      items: [beli('Beras 5kg', 1, 68000, { catatan: 'Rojolele' }), beli('Minyak Goreng 1L', 2, 18000)],
    }),
    pesanan(t6, {
      nomor: 'TK-J2HL', nama: 'Pak Joko', hp: '085711223399', alamat: 'Dusun Krajan RT 01, Desa Taal',
      status: 'lunas', dp: 20000, dpDibayar: true, dibuat: hariLalu(2, 7, 20), lunasAt: hariLalu(2, 16),
      items: [beli('Gula Pasir 1kg', 2, 17500), beli('Kopi Bubuk', 1, 14000), item('Teh Celup', 1, { status: 'tidak_ada' })],
    }),
    pesanan(t6, {
      nomor: 'TK-S2HL', nama: 'Bu Sri', hp: '081366778899', alamat: 'Dusun Sumber RT 01, Desa Taal',
      status: 'lunas', dp: 20000, dpDibayar: true, dibuat: hariLalu(2, 7, 40), lunasAt: hariLalu(2, 17),
      items: [beli('Telur Ayam 1kg', 2, 29000), beli('Tepung Terigu 1kg', 1, 13000)],
    }),
  )

  // ---------------- Bu Siti (5 hari lalu, masih ada yang belum lunas) ----------------
  const t7 = {
    id: 'trip7', kode: 'TR-S5HR', penjastipId: 'pj1', kategori: 'bebas',
    tujuan: 'Pasar Induk Bondowoso', judul: 'Belanja mingguan',
    berangkat: iso(hariLalu(5, 9)), deadline: iso(hariLalu(5, 8, 30)), batasSlot: 10,
    catatan: 'Belanja mingguan.', fotoPendukung: [], katalog: [],
    ongkosPersen: 10, deposit: { pakai: true, tipe: 'flat', nilai: 20000 },
    status: 'tutup', ungrouped: [], createdAt: iso(hariLalu(5, 6)),
  }
  trips.push(t7)
  semuaPesanan.push(
    pesanan(t7, {
      nomor: 'TK-NRTI', nama: 'Bu Narti', hp: '081388990011', alamat: 'Dusun Tengah RT 02, Desa Taal',
      status: 'menunggu_pelunasan', dp: 20000, dpDibayar: true, dibuat: hariLalu(5, 7),
      items: [beli('Beras 5kg', 2, 68000), beli('Minyak Goreng 2L', 1, 36000)],
    }),
    pesanan(t7, {
      nomor: 'TK-YUNI', nama: 'Mbak Yuni', hp: '081399001122', alamat: 'Dusun Krajan RT 04, Desa Taal',
      status: 'selesai_belanja', dp: 20000, dpDibayar: true, dibuat: hariLalu(5, 7, 30),
      items: [beli('Deterjen 800g', 2, 21000), beli('Susu Kental Manis', 3, 12500), item('Kecap Manis', 1, { status: 'tidak_ada' })],
    }),
    pesanan(t7, {
      nomor: 'TK-D5HL', nama: 'Mbak Dewi', hp: '089544332200', alamat: 'Dusun Tengah RT 04, Desa Taal',
      status: 'lunas', dp: 20000, dpDibayar: true, dibuat: hariLalu(5, 7, 45), lunasAt: hariLalu(5, 18),
      items: [beli('Bawang Putih 1/4kg', 1, 11000), beli('Cabai Rawit 1/4kg', 1, 15000)],
    }),
  )

  // ---------------- Mas Budi (minggu lalu, selesai) ----------------
  const t8 = {
    id: 'trip8', kode: 'TR-B7HR', penjastipId: 'pj2', kategori: 'katalog',
    tujuan: 'Pasar Kue Bondowoso', judul: 'PO jajanan pasar',
    berangkat: iso(hariLalu(7, 15)), deadline: iso(hariLalu(7, 14)), batasSlot: 15,
    catatan: 'PO jajanan pasar.', fotoPendukung: [], katalog: kt2,
    ongkosPersen: 10, deposit: { pakai: true, tipe: 'persen', nilai: 50 },
    status: 'selesai', ungrouped: [], createdAt: iso(hariLalu(7, 9)),
  }
  trips.push(t8)
  semuaPesanan.push(
    pesanan(t8, {
      nomor: 'TK-RIN7', penitipId: 'pn1', nama: 'Bu Rini Astuti', hp: '081234567890', alamat: penitip[0].alamat,
      status: 'lunas', dp: 13750, dpDibayar: true, dibuat: hariLalu(7, 10), lunasAt: hariLalu(7, 18),
      items: [{ ...kItem(kt2[0], 5), status: 'dibeli' }, { ...kItem(kt2[4], 2), status: 'dibeli' }],
    }),
  )

  // ---------------- Statistik dasar & komisi (agar dashboard tidak kosong) ----------------
  const minggu = (n) => {
    const d = new Date()
    d.setDate(d.getDate() - n * 7)
    return kunciPeriode(d)
  }
  const [w0, w1, w2] = [minggu(0), minggu(1), minggu(2)]
  const sb = (orderan, omzet, ongkos) => ({ orderan, omzet, ongkos })
  const statBase = {
    [`pj1|${w0}`]: sb(14, 980000, 89000), [`pj1|${w1}`]: sb(31, 2140000, 194500), [`pj1|${w2}`]: sb(27, 1890000, 171800),
    [`pj2|${w0}`]: sb(9, 310000, 28000), [`pj2|${w1}`]: sb(24, 790000, 71800), [`pj2|${w2}`]: sb(20, 650000, 59000),
    [`pj3|${w0}`]: sb(4, 260000, 27800), [`pj3|${w1}`]: sb(11, 720000, 77100), [`pj3|${w2}`]: sb(8, 510000, 54600),
    [`pj4|${w0}`]: sb(12, 1380000, 65700), [`pj4|${w1}`]: sb(41, 4870000, 231900), [`pj4|${w2}`]: sb(36, 4210000, 200400),
    [`pj5|${w0}`]: sb(6, 240000, 17700), [`pj5|${w1}`]: sb(29, 1120000, 82900), [`pj5|${w2}`]: sb(25, 980000, 72500),
  }
  const komisiStatus = {
    [`pj1|${w1}`]: 'pending', [`pj2|${w1}`]: 'lunas', [`pj3|${w1}`]: 'pending', [`pj4|${w1}`]: 'lunas', [`pj5|${w1}`]: 'lunas',
    [`pj1|${w2}`]: 'lunas', [`pj2|${w2}`]: 'lunas', [`pj3|${w2}`]: 'lunas', [`pj4|${w2}`]: 'lunas', [`pj5|${w2}`]: 'lunas',
  }

  return {
    version: VERSI_DATA,
    dibuat: iso(now),
    admin: { username: 'admin', password: 'admin123', nama: 'Admin TitipKota' },
    penjastip,
    penitip,
    trips,
    pesanan: semuaPesanan,
    statBase,
    komisiStatus,
  }
}
