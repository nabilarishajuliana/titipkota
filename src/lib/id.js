const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const acak = (n) =>
  Array.from({ length: n }, () => HURUF[Math.floor(Math.random() * HURUF.length)]).join('')

export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/** Kode trip untuk link share, contoh: TR-9F3K */
export const kodeTrip = (dipakai = []) => {
  let k
  do k = 'TR-' + acak(4)
  while (dipakai.includes(k))
  return k
}

/** Nomor pesanan untuk cek status, contoh: TK-A7B2 */
export const nomorPesanan = (dipakai = []) => {
  let k
  do k = 'TK-' + acak(4)
  while (dipakai.includes(k))
  return k
}
