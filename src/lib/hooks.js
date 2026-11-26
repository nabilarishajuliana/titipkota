import { useEffect, useState } from 'react'

/** Waktu sekarang yang ikut diperbarui berkala (untuk hitung mundur & status buka/tutup). */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

/** Perkecil gambar sebelum disimpan supaya localStorage tidak cepat penuh. */
export function kompresGambar(file, max = 640, kualitas = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const skala = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * skala)
        c.height = Math.round(img.height * skala)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', kualitas))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export async function salinTeks(teks) {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    return false
  }
}
