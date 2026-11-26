// Label, warna, dan urutan status pesanan (state machine SRS v2 bagian 5).

export const TONE = {
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  bad: 'bg-bad-soft text-bad',
  pri: 'bg-primary-soft text-primary-dark',
  acc: 'bg-accent-soft text-accent-dark',
  gray: 'bg-line2 text-ink2',
  dark: 'bg-night text-white',
}

export const STATUS = {
  review: {
    label: 'Menunggu Review',
    tone: 'warn',
    penitip: 'Penjastip sedang memeriksa titipanmu. Kalau disetujui, kamu akan diminta lanjut.',
  },
  ditolak: { label: 'Ditolak', tone: 'bad', penitip: 'Maaf, titipan ini tidak bisa diambil penjastip.' },
  menunggu_dp: {
    label: 'Menunggu DP',
    tone: 'warn',
    penitip: 'Bayar DP dulu supaya pesananmu dikunci dan dibelanjakan.',
  },
  dikonfirmasi: {
    label: 'Dikonfirmasi',
    tone: 'pri',
    penitip: 'Pesanan terkunci. Tinggal tunggu penjastip berangkat belanja.',
  },
  dibelanjakan: { label: 'Sedang Dibelanjakan', tone: 'pri', penitip: 'Penjastip sedang belanja titipanmu sekarang.' },
  selesai_belanja: {
    label: 'Selesai Belanja',
    tone: 'acc',
    penitip: 'Semua titipan sudah dibelanjakan. Tagihan akhir segera dikirim lewat WhatsApp.',
  },
  menunggu_pelunasan: {
    label: 'Menunggu Pelunasan',
    tone: 'warn',
    penitip: 'Tagihan akhir sudah dikirim. Silakan lunasi sisanya ke penjastip.',
  },
  lunas: { label: 'Lunas', tone: 'ok', penitip: 'Transaksi selesai. Terima kasih sudah nitip!' },
}

export const STATUS_AKTIF = ['review', 'menunggu_dp', 'dikonfirmasi', 'dibelanjakan', 'selesai_belanja', 'menunggu_pelunasan']

/** Langkah-langkah yang dilalui pesanan, menyesuaikan kategori trip & aturan deposit. */
export function langkahPesanan(trip) {
  const l = [{ key: 'dibuat', label: 'Pesanan dibuat' }]
  if (trip.kategori === 'bebas') l.push({ key: 'review', label: 'Direview penjastip' })
  if (trip.deposit?.pakai) l.push({ key: 'menunggu_dp', label: trip.kategori === 'katalog' ? 'Bayar DP' : 'Bayar tanda jadi' })
  l.push(
    { key: 'dikonfirmasi', label: 'Dikonfirmasi' },
    { key: 'dibelanjakan', label: 'Dibelanjakan' },
    { key: 'selesai_belanja', label: 'Selesai belanja' },
    { key: 'menunggu_pelunasan', label: 'Tagihan akhir dikirim' },
    { key: 'lunas', label: 'Lunas' },
  )
  return l
}

export function posisiLangkah(langkah, status) {
  const i = langkah.findIndex((s) => s.key === status)
  return i < 0 ? 0 : i
}

export const ITEM_STATUS = {
  menunggu: { label: 'Belum dibeli', tone: 'gray' },
  dibeli: { label: 'Sudah dibeli', tone: 'ok' },
  tidak_ada: { label: 'Tidak ada', tone: 'bad' },
}
