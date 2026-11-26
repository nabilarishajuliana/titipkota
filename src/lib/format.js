// Format angka, uang, tanggal & teks — semua dalam gaya Indonesia.

const pad = (n) => String(n).padStart(2, '0')

export const angka = (n) => (Math.round(Number(n) || 0)).toLocaleString('id-ID')

export const rupiah = (n) => {
  const v = Math.round(Number(n) || 0)
  return (v < 0 ? '−Rp ' : 'Rp ') + Math.abs(v).toLocaleString('id-ID')
}

export const rupiahPendek = (n) => {
  const v = Number(n) || 0
  if (Math.abs(v) >= 1_000_000) return 'Rp ' + (v / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt'
  if (Math.abs(v) >= 1000) return 'Rp ' + (v / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'rb'
  return 'Rp ' + v
}

/** Ambil angka dari teks bebas: "Rp 68.000" -> 68000 */
export const parseAngka = (s) => {
  const d = String(s ?? '').replace(/\D/g, '')
  return d ? Number(d) : 0
}

export const startOfDay = (d = new Date()) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export const jam = (iso) => {
  const d = new Date(iso)
  return `${pad(d.getHours())}.${pad(d.getMinutes())}`
}

export const hariLabel = (iso) => {
  const diff = Math.round((startOfDay(new Date(iso)) - startOfDay()) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return 'Besok'
  if (diff === -1) return 'Kemarin'
  return new Date(iso).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
}

export const tanggal = (iso, opt) =>
  new Date(iso).toLocaleDateString('id-ID', opt || { day: 'numeric', month: 'short', year: 'numeric' })

export const tanggalPanjang = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export const waktuRelatif = (iso) => {
  if (!iso) return ''
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 45) return 'baru saja'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} menit lalu`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} jam lalu`
  const d = Math.round(h / 24)
  if (d < 7) return `${d} hari lalu`
  return tanggal(iso)
}

export const sisaWaktu = (iso, now = Date.now()) => {
  const ms = new Date(iso).getTime() - now
  if (ms <= 0) return null
  const m = Math.floor(ms / 60000)
  const h = Math.floor(m / 60)
  if (h >= 24) return `${Math.floor(h / 24)} hari lagi`
  if (h > 0) return `${h} jam ${m % 60} mnt lagi`
  return `${Math.max(1, m)} mnt lagi`
}

export const formatHP = (hp) => {
  let d = String(hp || '').replace(/\D/g, '')
  if (d.startsWith('62')) d = '0' + d.slice(2)
  return d.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3')
}

const SAPAAN = /^(bu|pak|mas|mbak|kak|dik|bang|mba)\s+/i

export const inisial = (nama = '') => {
  const p = nama.replace(SAPAAN, '').trim().split(/\s+/)
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase() || '?'
}

/** "Bu Siti Aminah" -> "Bu Siti" */
export const namaPendek = (nama = '') => {
  const p = nama.trim().split(/\s+/)
  return SAPAAN.test(nama) ? p.slice(0, 2).join(' ') : p[0] || ''
}

export const normNama = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()

export const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const toTimeInput = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

export const gabungTanggalJam = (date, time) => {
  const [y, mo, da] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  return new Date(y, mo - 1, da, h, mi).toISOString()
}
