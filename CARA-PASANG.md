# TitipKota — Cara Pasang, Jalankan & Deploy

Isi ZIP ini adalah **kode lengkap aplikasi TitipKota** (React + Vite + Tailwind v4) sesuai SRS v2.
Kamu tinggal menyalinnya ke project yang sudah kamu buat dari Tutorial Setup.

---

## 1. Pasang ke project kamu

1. **Hentikan** server yang sedang jalan (`Ctrl + C` di terminal).
2. Di folder project `titipkota`, **hapus folder `src` yang lama** (isinya cuma contoh bawaan Vite).
3. Extract ZIP ini. Di dalamnya ada folder `titipkota-update/`.
4. **Salin semua isi** `titipkota-update/` ke folder utama project kamu, timpa (replace) kalau ditanya:

   | Dari ZIP | Ke project kamu |
   | --- | --- |
   | `src/` | `titipkota/src/` |
   | `public/favicon.svg` | `titipkota/public/favicon.svg` |
   | `index.html` | `titipkota/index.html` (timpa) |
   | `vite.config.js` | `titipkota/vite.config.js` (timpa) |
   | `vercel.json` | `titipkota/vercel.json` (baru — wajib untuk Vercel) |

5. Pastikan React Router sudah terpasang (kalau sudah ikut tutorial, ini sudah):

   ```bash
   npm install react-router-dom
   ```

6. Jalankan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:5173` → muncul halaman awal TitipKota. Selesai!

> **Tidak perlu** menyalin `package.json`. Dependensi yang dibutuhkan hanya:
> `react`, `react-dom`, `react-router-dom`, `tailwindcss`, `@tailwindcss/vite` (semua sudah dipasang di tutorial).

---

## 2. Akun demo

| Peran | Login | PIN / Password |
| --- | --- | --- |
| Penitip | 0812-3456-7890 (Bu Rini) | 123456 |
| Penjastip | 0813-5566-7788 (Bu Siti) | 123456 |
| Penjastip (katalog) | 0857-1122-3344 (Mas Budi) | 123456 |
| Admin | admin | admin123 |

Di setiap halaman login ada tombol **"Isi otomatis"**. Penitip juga bisa langsung nitip **tanpa akun** (mode tamu).

---

## 3. Skenario uji yang disarankan (untuk demo ke dosen)

**Tips:** buka **dua tab** browser — tab 1 sebagai penitip, tab 2 sebagai penjastip. Perubahan langsung tersinkron antar tab.

1. **Halaman awal** → pilih "Saya mau Nitip".
2. **Penitip – trip katalog:** buka trip *Mas Budi (Pasar Kue Bondowoso)* → pilih Risol & Es Dawet → kirim. Pesanan **langsung diterima** (katalog = auto-ACC) dan diminta **DP 50%**.
3. **Penitip – trip bebas:** buka trip *Bu Siti (Pasar Induk Bondowoso)* → ketik barang sendiri (coba ketik "ber" → muncul saran autocomplete) → kirim. Status **Menunggu Review**.
4. **Penjastip (Bu Siti):** Dashboard → *Kelola Trip* → **ACC** atau **Tolak** titipan → *Tagih tanda jadi via WA* → **Tanda jadi diterima**.
5. **Mode Belanja:** tab *Per Barang* (barang sama dari banyak penitip sudah digabung, coba **Pisahkan**) → isi harga → **Beli semua** → tandai satu barang **Tidak ada di toko**. Coba juga tab *Per Penitip* (centang satu-satu / centang semua).
6. **Selesai Belanja** → buka penitip → **Kirim Tagihan Akhir** (otomatis dikurangi tanda jadi/DP) → **Tandai Lunas**.
7. **Penitip** → Pesananku → lihat status berubah real-time sampai Lunas.
8. **Penjastip baru:** Halaman login penjastip → *Daftar* → akun berstatus *menunggu verifikasi*.
9. **Admin:** login → *Penjastip* → **Setujui** pendaftar tadi → dashboard, monitoring trip, rekap komisi (Tandai lunas / Tagih WA).
10. **Buat trip sendiri:** Penjastip → *Buka Trip Baru* → pilih Bebas atau Katalog → isi ongkos % & deposit → lihat contoh hitungan → *Buka Trip & Bagikan*.

Mau mulai dari nol lagi? Klik **Reset data demo** (di halaman awal, panel samping, atau menu admin).

---

## 4. Deploy ke Vercel (dapat link yang bisa dishare)

### Cara A — lewat GitHub (disarankan)

1. Buat repository baru di GitHub, lalu dari folder project:
   ```bash
   git init
   git add .
   git commit -m "TitipKota v2"
   git branch -M main
   git remote add origin https://github.com/USERNAME/titipkota.git
   git push -u origin main
   ```
2. Buka [vercel.com](https://vercel.com) → login pakai GitHub → **Add New → Project** → pilih repo `titipkota`.
3. Framework otomatis terdeteksi **Vite**. Biarkan pengaturan default (Build: `npm run build`, Output: `dist`) → **Deploy**.
4. Selesai — kamu dapat link seperti `https://titipkota.vercel.app`. Setiap `git push` berikutnya otomatis ter-deploy ulang.

### Cara B — tanpa GitHub (Vercel CLI)

```bash
npx vercel
```
Ikuti pertanyaannya (login, pilih nama project, tekan Enter untuk default). Untuk versi final: `npx vercel --prod`.

> **Penting:** file `vercel.json` wajib ikut. Tanpa file ini, membuka link langsung seperti `/t/TR-SITI` atau `/@busiti` akan error 404 di Vercel.

---

## 5. Catatan simulasi

- **Tanpa backend.** Semua data tersimpan di `localStorage` browser masing-masing pengunjung. Setiap orang yang membuka link mendapat salinan data demo sendiri.
- **WhatsApp** dibuka lewat link `wa.me` dengan pesan yang sudah tersusun (nomor di data demo adalah nomor contoh).
- **Pembayaran** tidak sungguhan: "DP diterima" dan "Lunas" adalah tombol penanda status oleh penjastip.
- Foto yang diunggah otomatis diperkecil supaya hemat penyimpanan browser.

---

## 6. Peta halaman (route)

| Route | Halaman |
| --- | --- |
| `/` | Halaman awal (pilih peran) |
| `/cari` | Directory penjastip + search + filter |
| `/t/:kode` | Detail trip (link share) |
| `/t/:kode/pesan` | Form titipan (bebas) / pilih barang (katalog) |
| `/t/:kode/konfirmasi/:nomor` | Konfirmasi + simpan akun |
| `/pesanan/:nomor` | Status titipan real-time |
| `/penitip/masuk`, `/penitip/profil`, `/penitip/riwayat` | Akun & riwayat penitip |
| `/@username` | Profil publik penjastip (link promosi) |
| `/penjastip/masuk`, `/penjastip/daftar` | Login & daftar penjastip |
| `/penjastip` | Dashboard penjastip |
| `/penjastip/trip` | Daftar trip (aktif & riwayat) |
| `/penjastip/trip/baru` | Buka trip (kategori → detail → barang/foto → ongkos & deposit) |
| `/penjastip/trip/:id` | Detail trip: review/ACC, DP, daftar penitip |
| `/penjastip/trip/:id/belanja` | Mode Belanja (per barang / per penitip) |
| `/penjastip/trip/:id/pesanan/:pid` | Detail penitip + kirim tagihan akhir + lunas |
| `/penjastip/profil` | Profil, link promosi, info bayar, QRIS, komisi |
| `/admin/masuk`, `/admin` | Login & dashboard admin |
| `/admin/verifikasi`, `/admin/trip`, `/admin/komisi` | Penjastip, monitoring trip, rekap komisi |

## 7. Struktur kode

```
src/
├─ main.jsx, App.jsx, index.css     ← entry, daftar route, token warna Tailwind
├─ context/AppContext.jsx           ← state global + semua aksi (ACC, DP, belanja, lunas…)
├─ data/seed.js, store.js           ← data contoh & penyimpanan localStorage
├─ lib/                             ← rumus (calc), format, WhatsApp, status, komisi
├─ components/                      ← UI dasar, bingkai HP, navigasi, kartu, sheet
└─ pages/
   ├─ Onboarding.jsx
   ├─ penitip/   (Cari, DetailListing, FormPesan, Konfirmasi, StatusPesanan, …)
   ├─ penjastip/ (Dashboard, BuatTrip, DetailTrip, ModeBelanja, DetailPesanan, …)
   └─ admin/     (AdminDashboard, AdminVerifikasi, AdminTrip, AdminKomisi, …)
```

Kalau nanti mau pakai database sungguhan, cukup ganti isi `src/data/store.js` dan aksi di `AppContext.jsx` — tampilan tidak perlu dibongkar.
