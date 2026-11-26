// State global aplikasi: database lokal, sesi login tiap peran, notifikasi toast,
// dan semua aksi (fungsi) yang mengubah data.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DB_KEY, SESSION_KEY, SESSION_KOSONG, loadDB, loadSession, resetDB, simpanString } from '../data/store'
import { kodeTrip, nomorPesanan, uid } from '../lib/id'
import { hitungDepositAwal, hitungPesanan } from '../lib/calc'
import { normHP } from '../lib/wa'

const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

const sekarang = () => new Date().toISOString()

function ubahStatus(p, status) {
  p.status = status
  p.riwayat = [...(p.riwayat || []), { status, at: sekarang() }]
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => loadDB())
  const [session, setSession] = useState(() => loadSession())
  const [toast, setToast] = useState(null)
  const lastDB = useRef(null)
  const lastSession = useRef(null)

  const notify = useCallback((msg, tone = 'ok') => setToast({ msg, tone, id: Date.now() + Math.random() }), [])

  // Simpan otomatis setiap ada perubahan
  useEffect(() => {
    const s = JSON.stringify(db)
    if (s === lastDB.current) return
    lastDB.current = s
    if (!simpanString(DB_KEY, s)) notify('Penyimpanan browser penuh. Hapus beberapa foto lalu coba lagi.', 'bad')
  }, [db, notify])

  useEffect(() => {
    const s = JSON.stringify(session)
    if (s === lastSession.current) return
    lastSession.current = s
    simpanString(SESSION_KEY, s)
  }, [session])

  // Sinkron antar tab: buka tab penitip & tab penjastip, perubahan langsung terlihat.
  useEffect(() => {
    const onStorage = (e) => {
      if (!e.newValue) return
      try {
        if (e.key === DB_KEY && e.newValue !== lastDB.current) {
          lastDB.current = e.newValue
          setDb(JSON.parse(e.newValue))
        }
        if (e.key === SESSION_KEY && e.newValue !== lastSession.current) {
          lastSession.current = e.newValue
          setSession({ ...SESSION_KOSONG, ...JSON.parse(e.newValue) })
        }
      } catch {
        /* abaikan */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const mutate = useCallback((fn) => {
    setDb((prev) => {
      const next = structuredClone(prev)
      fn(next)
      return next
    })
  }, [])

  const actions = useMemo(() => {
    const cariPesanan = (d, id) => d.pesanan.find((p) => p.id === id)
    const klaimPesananHP = (penitipId, hp) => {
      const key = normHP(hp)
      mutate((d) => {
        d.pesanan.forEach((p) => {
          if (!p.penitipId && normHP(p.penitipHp) === key) p.penitipId = penitipId
        })
      })
    }

    return {
      // ================= PENITIP =================
      loginPenitip(hp, pin) {
        const u = db.penitip.find((x) => normHP(x.hp) === normHP(hp))
        if (!u) return { ok: false, msg: 'Nomor ini belum terdaftar. Daftar dulu, ya.' }
        if (u.pin !== pin) return { ok: false, msg: 'PIN salah.' }
        setSession((s) => ({ ...s, penitipId: u.id }))
        klaimPesananHP(u.id, u.hp)
        return { ok: true, user: u }
      },
      daftarPenitip({ nama, hp, alamat, pin }) {
        if (db.penitip.some((x) => normHP(x.hp) === normHP(hp)))
          return { ok: false, msg: 'Nomor ini sudah punya akun. Silakan masuk.' }
        const u = { id: uid('pn'), nama: nama.trim(), hp: hp.trim(), alamat: alamat.trim(), pin, createdAt: sekarang() }
        mutate((d) => d.penitip.push(u))
        setSession((s) => ({ ...s, penitipId: u.id }))
        klaimPesananHP(u.id, u.hp)
        return { ok: true, user: u }
      },
      updatePenitip(id, patch) {
        mutate((d) => Object.assign(d.penitip.find((x) => x.id === id), patch))
      },
      logoutPenitip() {
        setSession((s) => ({ ...s, penitipId: null }))
      },

      // ================= PENJASTIP =================
      loginPenjastip(hp, pin) {
        const u = db.penjastip.find((x) => normHP(x.hp) === normHP(hp))
        if (!u) return { ok: false, msg: 'Nomor ini belum terdaftar sebagai penjastip.' }
        if (u.pin !== pin) return { ok: false, msg: 'PIN salah.' }
        if (u.status === 'ditolak') return { ok: false, msg: 'Pendaftaran akun ini ditolak admin.' }
        setSession((s) => ({ ...s, penjastipId: u.id }))
        return { ok: true, user: u }
      },
      daftarPenjastip(data) {
        const username = data.username.trim().toLowerCase()
        if (db.penjastip.some((x) => normHP(x.hp) === normHP(data.hp)))
          return { ok: false, msg: 'Nomor ini sudah terdaftar. Silakan masuk.' }
        if (db.penjastip.some((x) => x.username === username)) return { ok: false, msg: 'Username sudah dipakai.' }
        const u = {
          id: uid('pj'),
          nama: data.nama.trim(),
          username,
          hp: data.hp.trim(),
          pin: data.pin,
          desa: data.desa.trim(),
          kabupaten: 'Bondowoso',
          warna: Math.floor(Math.random() * 5),
          bio: data.bio.trim(),
          tokoLangganan: '',
          infoBayar: '',
          foto: null,
          qris: null,
          rating: 0,
          jumlahUlasan: 0,
          tripSelesai: 0,
          totalOrderan: 0,
          sejak: new Date().getFullYear(),
          status: 'pending_verif',
          createdAt: sekarang(),
        }
        mutate((d) => d.penjastip.push(u))
        setSession((s) => ({ ...s, penjastipId: u.id }))
        return { ok: true, user: u }
      },
      updatePenjastip(id, patch) {
        if (patch.username && db.penjastip.some((x) => x.id !== id && x.username === patch.username))
          return { ok: false, msg: 'Username sudah dipakai.' }
        mutate((d) => Object.assign(d.penjastip.find((x) => x.id === id), patch))
        return { ok: true }
      },
      logoutPenjastip() {
        setSession((s) => ({ ...s, penjastipId: null }))
      },

      // ================= ADMIN =================
      loginAdmin(username, password) {
        if (username.trim() !== db.admin.username || password !== db.admin.password)
          return { ok: false, msg: 'Username atau password salah.' }
        setSession((s) => ({ ...s, admin: true }))
        return { ok: true }
      },
      logoutAdmin() {
        setSession((s) => ({ ...s, admin: false }))
      },
      verifikasiPenjastip(id, setuju, alasan = '') {
        mutate((d) => {
          const pj = d.penjastip.find((x) => x.id === id)
          pj.status = setuju ? 'aktif' : 'ditolak'
          pj.alasanTolak = setuju ? '' : alasan
          pj.diverifikasiAt = sekarang()
        })
      },
      setStatusPenjastip(id, status) {
        mutate((d) => {
          d.penjastip.find((x) => x.id === id).status = status
        })
      },
      setStatusKomisi(key, status) {
        mutate((d) => {
          d.komisiStatus = { ...(d.komisiStatus || {}), [key]: status }
        })
      },

      // ================= TRIP =================
      buatTrip(data) {
        const trip = {
          id: uid('trip'),
          kode: kodeTrip(db.trips.map((t) => t.kode)),
          penjastipId: session.penjastipId,
          status: 'open',
          ungrouped: [],
          createdAt: sekarang(),
          ...data,
        }
        mutate((d) => d.trips.push(trip))
        return trip
      },
      updateTrip(id, patch) {
        mutate((d) => Object.assign(d.trips.find((t) => t.id === id), patch))
      },
      toggleUngroup(tripId, key) {
        mutate((d) => {
          const t = d.trips.find((x) => x.id === tripId)
          const set = new Set(t.ungrouped || [])
          if (set.has(key)) set.delete(key)
          else set.add(key)
          t.ungrouped = [...set]
        })
      },

      // ================= PESANAN =================
      buatPesanan({ trip, identitas, items, catatan }) {
        const daftar = items.map((i) => ({
          id: uid('it'),
          nama: i.nama.trim(),
          qty: Number(i.qty) || 1,
          catatan: (i.catatan || '').trim(),
          hargaEstimasi: i.hargaEstimasi || null,
          hargaSatuan: trip.kategori === 'katalog' ? i.harga : null,
          katalogId: i.katalogId || null,
          status: 'menunggu',
        }))
        const c = hitungPesanan({ items: daftar }, trip)
        const depositNominal = hitungDepositAwal(trip, c.totalBayar)
        const status =
          trip.kategori === 'bebas' ? 'review' : trip.deposit?.pakai && depositNominal > 0 ? 'menunggu_dp' : 'dikonfirmasi'
        const at = sekarang()
        const p = {
          id: uid('ps'),
          nomor: nomorPesanan(db.pesanan.map((x) => x.nomor)),
          tripId: trip.id,
          penitipId: session.penitipId || null,
          penitipNama: identitas.nama.trim(),
          penitipHp: identitas.hp.trim(),
          penitipAlamat: identitas.alamat.trim(),
          catatan: (catatan || '').trim(),
          items: daftar,
          status,
          depositNominal,
          depositDibayar: false,
          alasanTolak: '',
          tagihanTerkirim: false,
          riwayat: [{ status, at }],
          createdAt: at,
          lunasAt: null,
        }
        mutate((d) => d.pesanan.push(p))
        if (!session.penitipId)
          setSession((s) => ({ ...s, guestOrders: [p.nomor, ...(s.guestOrders || [])].slice(0, 30) }))
        return p
      },
      accPesanan(id) {
        mutate((d) => {
          const p = cariPesanan(d, id)
          const trip = d.trips.find((t) => t.id === p.tripId)
          ubahStatus(p, trip.deposit?.pakai && p.depositNominal > 0 ? 'menunggu_dp' : 'dikonfirmasi')
        })
      },
      tolakPesanan(id, alasan) {
        mutate((d) => {
          const p = cariPesanan(d, id)
          p.alasanTolak = alasan
          ubahStatus(p, 'ditolak')
        })
      },
      tandaiDP(id) {
        mutate((d) => {
          const p = cariPesanan(d, id)
          p.depositDibayar = true
          if (p.status === 'menunggu_dp') ubahStatus(p, 'dikonfirmasi')
        })
      },
      mulaiBelanja(tripId) {
        mutate((d) => {
          d.pesanan.forEach((p) => {
            if (p.tripId === tripId && p.status === 'dikonfirmasi') ubahStatus(p, 'dibelanjakan')
          })
        })
      },
      /** updates: [{ pesananId, itemId, patch }] */
      ubahItem(updates) {
        mutate((d) => {
          for (const u of updates) {
            const it = cariPesanan(d, u.pesananId)?.items.find((i) => i.id === u.itemId)
            if (it) Object.assign(it, u.patch)
          }
        })
      },
      tambahItem(pesananId, data) {
        mutate((d) => {
          cariPesanan(d, pesananId).items.push({
            id: uid('it'),
            nama: data.nama.trim(),
            qty: Number(data.qty) || 1,
            catatan: 'barang tambahan',
            hargaEstimasi: null,
            hargaSatuan: data.harga || null,
            katalogId: null,
            status: data.harga ? 'dibeli' : 'menunggu',
          })
        })
      },
      selesaiBelanja(ids) {
        mutate((d) => {
          ids.forEach((id) => {
            const p = cariPesanan(d, id)
            if (p && p.status === 'dibelanjakan') ubahStatus(p, 'selesai_belanja')
          })
        })
      },
      lanjutBelanja(id) {
        mutate((d) => {
          const p = cariPesanan(d, id)
          if (p.status === 'selesai_belanja') ubahStatus(p, 'dibelanjakan')
        })
      },
      tandaiTagihanTerkirim(id) {
        mutate((d) => {
          const p = cariPesanan(d, id)
          p.tagihanTerkirim = true
          if (p.status === 'selesai_belanja') ubahStatus(p, 'menunggu_pelunasan')
        })
      },
      tandaiLunas(id) {
        mutate((d) => {
          const p = cariPesanan(d, id)
          p.lunasAt = sekarang()
          ubahStatus(p, 'lunas')
        })
      },

      // ================= DEMO =================
      resetDemo() {
        const fresh = resetDB()
        lastDB.current = null
        lastSession.current = null
        setDb(fresh)
        setSession({ ...SESSION_KOSONG })
      },
    }
  }, [db, session, mutate])

  const value = useMemo(
    () => ({ db, session, setSession, toast, setToast, notify, ...actions }),
    [db, session, toast, notify, actions],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
