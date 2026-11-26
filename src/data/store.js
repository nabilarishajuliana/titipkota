// Lapisan penyimpanan. Satu-satunya tempat yang menyentuh localStorage.
// Kalau nanti pakai backend/API, cukup ganti isi file ini.
import { buatSeed, VERSI_DATA } from './seed'

export const DB_KEY = 'titipkota_db'
export const SESSION_KEY = 'titipkota_session'

export const SESSION_KOSONG = { penitipId: null, penjastipId: null, admin: false, guestOrders: [] }

export function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const db = JSON.parse(raw)
      if (db && db.version === VERSI_DATA && Array.isArray(db.trips)) return db
    }
  } catch {
    /* data rusak -> pakai seed */
  }
  const db = buatSeed()
  simpanString(DB_KEY, JSON.stringify(db))
  return db
}

export function simpanString(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (s && typeof s === 'object') return { ...SESSION_KOSONG, ...s }
  } catch {
    /* abaikan */
  }
  return { ...SESSION_KOSONG }
}

export function resetDB() {
  const db = buatSeed()
  simpanString(DB_KEY, JSON.stringify(db))
  simpanString(SESSION_KEY, JSON.stringify(SESSION_KOSONG))
  return db
}
