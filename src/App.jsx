// Daftar semua halaman (route) TitipKota. Lihat SRS v2 bagian 13.
import { Route, Routes } from 'react-router-dom'
import PhoneShell from './components/PhoneShell'
import { RequireAdmin, RequirePenitip, RequirePenjastip } from './components/Guards'
import { ToastHost } from './components/Overlay'

import Onboarding from './pages/Onboarding'
import TidakDitemukan from './pages/TidakDitemukan'

// Penitip
import Cari from './pages/penitip/Cari'
import DetailListing from './pages/penitip/DetailListing'
import FormPesan from './pages/penitip/FormPesan'
import Konfirmasi from './pages/penitip/Konfirmasi'
import StatusPesanan from './pages/penitip/StatusPesanan'
import MasukPenitip from './pages/penitip/MasukPenitip'
import ProfilPenitip from './pages/penitip/ProfilPenitip'
import RiwayatPenitip from './pages/penitip/RiwayatPenitip'

// Penjastip
import MasukPenjastip from './pages/penjastip/MasukPenjastip'
import DaftarPenjastip from './pages/penjastip/DaftarPenjastip'
import Dashboard from './pages/penjastip/Dashboard'
import BuatTrip from './pages/penjastip/BuatTrip'
import DaftarTrip from './pages/penjastip/DaftarTrip'
import DetailTrip from './pages/penjastip/DetailTrip'
import DetailPesanan from './pages/penjastip/DetailPesanan'
import ModeBelanja from './pages/penjastip/ModeBelanja'
import ProfilPenjastip from './pages/penjastip/ProfilPenjastip'

// Admin
import MasukAdmin from './pages/admin/MasukAdmin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminVerifikasi from './pages/admin/AdminVerifikasi'
import AdminTrip from './pages/admin/AdminTrip'
import AdminKomisi from './pages/admin/AdminKomisi'

const pj = (el) => <RequirePenjastip>{el}</RequirePenjastip>

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Onboarding />} />

        <Route element={<PhoneShell />}>
          {/* ---------- Penitip ---------- */}
          <Route path="/cari" element={<Cari />} />
          <Route path="/t/:kode" element={<DetailListing />} />
          <Route path="/t/:kode/pesan" element={<FormPesan />} />
          <Route path="/t/:kode/konfirmasi/:nomor" element={<Konfirmasi />} />
          <Route path="/pesanan/:nomor" element={<StatusPesanan />} />
          <Route path="/penitip/masuk" element={<MasukPenitip />} />
          <Route path="/penitip/riwayat" element={<RiwayatPenitip />} />
          <Route path="/penitip/profil" element={<RequirePenitip><ProfilPenitip /></RequirePenitip>} />

          {/* ---------- Penjastip ---------- */}
          <Route path="/penjastip/masuk" element={<MasukPenjastip />} />
          <Route path="/penjastip/daftar" element={<DaftarPenjastip />} />
          <Route path="/penjastip" element={pj(<Dashboard />)} />
          <Route path="/penjastip/trip" element={pj(<DaftarTrip />)} />
          <Route path="/penjastip/trip/baru" element={pj(<BuatTrip />)} />
          <Route path="/penjastip/trip/:id" element={pj(<DetailTrip />)} />
          <Route path="/penjastip/trip/:id/belanja" element={pj(<ModeBelanja />)} />
          <Route path="/penjastip/trip/:id/pesanan/:pid" element={pj(<DetailPesanan />)} />
          <Route path="/penjastip/profil" element={pj(<ProfilPenjastip />)} />

          {/* /@username (profil publik penjastip) ditangani di sini */}
          <Route path="*" element={<TidakDitemukan />} />
        </Route>

        {/* ---------- Admin ---------- */}
        <Route path="/admin/masuk" element={<MasukAdmin />} />
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<AdminDashboard />} />
          <Route path="verifikasi" element={<AdminVerifikasi />} />
          <Route path="trip" element={<AdminTrip />} />
          <Route path="komisi" element={<AdminKomisi />} />
        </Route>
      </Routes>
      <ToastHost />
    </>
  )
}
