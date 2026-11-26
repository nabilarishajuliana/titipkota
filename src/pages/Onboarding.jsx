// Halaman pembuka: menjelaskan TitipKota + pilih masuk sebagai Penitip / Penjastip / Admin.
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Icon } from '../components/Icon'

const PERAN = [
  {
    to: '/cari',
    emoji: '🛍️',
    judul: 'Saya mau Nitip',
    sub: 'Penitip',
    desc: 'Cari penjastip yang ke kota, titip belanjaan, pantau statusnya sampai lunas.',
    demo: 'Bisa langsung tanpa akun · Demo: 0812-3456-7890 / 123456',
    warna: 'from-[#2A9D8F] to-[#1F7A6F]',
  },
  {
    to: '/penjastip',
    emoji: '🛵',
    judul: 'Saya Penjastip',
    sub: 'Penjastip',
    desc: 'Buka trip, terima titipan lewat satu link, belanja dengan daftar rapi, tagih otomatis.',
    demo: 'Demo: 0813-5566-7788 / PIN 123456',
    warna: 'from-[#E76F51] to-[#C24B2C]',
  },
  {
    to: '/admin',
    emoji: '🛡️',
    judul: 'Admin',
    sub: 'Pengelola',
    desc: 'Verifikasi penjastip baru, pantau trip berjalan, rekap komisi mingguan.',
    demo: 'Demo: admin / admin123',
    warna: 'from-[#24434B] to-[#0F2429]',
  },
]

const LANGKAH = [
  { e: '📣', j: 'Penjastip buka trip', d: '"Hari ini ke Pasar Bondowoso, siapa mau nitip?" — sekali buat, bagikan link ke Status WA.' },
  { e: '📝', j: 'Penitip titip lewat link', d: 'Pilih dari katalog, atau tulis sendiri daftar titipan. Tidak perlu chat satu-satu.' },
  { e: '🧺', j: 'Belanja dengan daftar rapi', d: 'Barang sama dari banyak penitip otomatis digabung. Tinggal centang & isi harga.' },
  { e: '💬', j: 'Tagihan otomatis ke WA', d: 'Total + ongkos dihitung sistem, dikurangi DP, langsung terkirim ke WhatsApp penitip.' },
]

const FITUR = [
  { e: '✍️', j: 'Trip Bebas', d: 'Penitip tulis sendiri apa yang mau dititip. Cocok untuk belanja random.' },
  { e: '🧾', j: 'Trip Katalog', d: 'Penjastip tentukan barang & harga. Penitip tinggal pilih dan checkout.' },
  { e: '🔒', j: 'Deposit / Tanda Jadi', d: 'Penitip bayar DP dulu. Penjastip tidak menalangi semua modal.' },
  { e: '📍', j: 'Status Realtime', d: 'Penitip bisa lihat barang mana yang sudah dibeli, dicari, atau tidak ada.' },
]

const TIM = [
  'Fanny Rahmadinata',
  'Nasywa Ashilah Fairuz Zahra',
  'Nabila Risha Juliana',
  'Juanne Meilanie Raya Maturbongs',
  'Kayla Dicta Pramudya',
  'Sovia Aribi Damayanti',
]

export default function Onboarding() {
  const { resetDemo, notify } = useApp()
  const nav = useNavigate()

  return (
    <div className="min-h-dvh bg-bg">
      {/* Header */}
      <header className="max-w-6xl mx-auto px-5 md:px-8 pt-5 flex items-center justify-between">
        <div className="text-[20px] font-extrabold tracking-tight">🛵 TitipKota</div>
        <span className="hidden sm:inline text-[12px] font-semibold text-ink2 bg-white px-3 py-1.5 rounded-full shadow-card">
          Simulasi aplikasi · data contoh
        </span>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-10 grid md:grid-cols-[1.1fr_.9fr] gap-10 items-center">
        <div>
          <span className="inline-flex items-center gap-2 text-[12px] font-bold text-primary-dark bg-primary-soft px-3 py-1.5 rounded-full">
            📍 Mulai dari Desa Taal, Bondowoso
          </span>
          <h1 className="mt-4 text-[34px] md:text-[48px] leading-[1.08] font-extrabold tracking-tight">
            Jastip desa,
            <br />
            <span className="text-primary">rapi dari satu link.</span>
          </h1>
          <p className="mt-4 text-[15.5px] md:text-[17px] text-ink2 leading-relaxed max-w-xl">
            TitipKota membantu penjastip di desa menerima banyak titipan tanpa catat manual di buku atau balas chat satu per satu —
            dan membantu penitip memantau belanjaannya sampai lunas.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/cari" className="inline-flex items-center gap-2 bg-primary text-white font-bold px-5 py-3.5 rounded-xl hover:bg-primary-dark">
              Coba sebagai Penitip <Icon name="chevron" className="size-4" />
            </Link>
            <Link to="/penjastip" className="inline-flex items-center gap-2 bg-white text-ink font-bold px-5 py-3.5 rounded-xl border-[1.5px] border-line hover:bg-line2">
              Coba sebagai Penjastip
            </Link>
          </div>
        </div>

        {/* Ilustrasi kartu */}
        <div className="relative hidden md:block">
          <div className="absolute -inset-6 bg-linear-to-br from-primary-soft to-accent-soft rounded-[36px] -rotate-2" />
          <div className="relative bg-white rounded-3xl shadow-lift p-5">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-[14px] bg-linear-to-br from-[#2A9D8F] to-[#1F7A6F] text-white font-extrabold grid place-items-center">SA</div>
              <div>
                <div className="font-bold">Bu Siti Aminah</div>
                <div className="text-[12px] text-ink3">Hari ini ke Pasar Induk Bondowoso</div>
              </div>
              <span className="ml-auto text-[10.5px] font-bold bg-ok-soft text-ok px-2 py-1 rounded-full">Buka</span>
            </div>
            <div className="mt-4 space-y-2">
              {[
                ['Beras 5kg', '×3 · 3 penitip', true],
                ['Minyak Goreng 1L', '×4 · 2 penitip', true],
                ['Telur Ayam 1kg', '×3 · 3 penitip', false],
              ].map(([n, s, ok]) => (
                <div key={n} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                  <span className={`size-6 rounded-lg grid place-items-center text-[12px] font-bold ${ok ? 'bg-ok text-white' : 'border-2 border-line'}`}>{ok ? '✓' : ''}</span>
                  <div className="flex-1">
                    <div className="text-[13.5px] font-bold">{n}</div>
                    <div className="text-[11.5px] text-ink3">{s}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-accent-soft px-3 py-2.5 flex justify-between text-[13px] font-bold text-accent-dark">
              <span>Tagihan Bu Rini</span>
              <span>Rp 94.400</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pilih peran */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 pb-12">
        <h2 className="text-[20px] md:text-[24px] font-extrabold tracking-tight">Masuk sebagai…</h2>
        <p className="text-[14px] text-ink2 mt-1">Pilih peran untuk mencoba alurnya. Semua akun demo sudah disiapkan.</p>
        <div className="mt-5 grid md:grid-cols-3 gap-4">
          {PERAN.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="group bg-white rounded-3xl shadow-card overflow-hidden transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className={`bg-linear-to-br ${r.warna} text-white p-5 relative overflow-hidden`}>
                <div className="absolute -right-6 -top-6 size-28 rounded-full bg-white/10" />
                <div className="text-4xl">{r.emoji}</div>
                <div className="mt-3 text-[11px] font-bold uppercase tracking-widest opacity-80">{r.sub}</div>
                <div className="text-[21px] font-extrabold tracking-tight">{r.judul}</div>
              </div>
              <div className="p-5">
                <p className="text-[14px] text-ink2 leading-relaxed">{r.desc}</p>
                <div className="mt-3 text-[11.5px] text-ink3 font-semibold">{r.demo}</div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-primary group-hover:gap-2.5 transition-all">
                  Masuk <Icon name="chevron" className="size-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Cara kerja */}
      <section className="bg-white border-y border-line">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-12">
          <h2 className="text-[20px] md:text-[24px] font-extrabold tracking-tight">Cara kerjanya</h2>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LANGKAH.map((l, i) => (
              <div key={l.j} className="rounded-2xl bg-bg p-5">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{l.e}</span>
                  <span className="text-[11px] font-bold text-ink3">LANGKAH {i + 1}</span>
                </div>
                <div className="mt-3 font-bold text-[15px]">{l.j}</div>
                <p className="mt-1 text-[13px] text-ink2 leading-relaxed">{l.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fitur */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 py-12">
        <h2 className="text-[20px] md:text-[24px] font-extrabold tracking-tight">Yang bikin beda</h2>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FITUR.map((f) => (
            <div key={f.j} className="rounded-2xl bg-white shadow-card p-5">
              <div className="text-2xl">{f.e}</div>
              <div className="mt-3 font-bold text-[15px]">{f.j}</div>
              <p className="mt-1 text-[13px] text-ink2 leading-relaxed">{f.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl bg-primary-soft border border-primary-mid p-5 text-[13.5px] text-primary-dark leading-relaxed">
          <b>Model bisnis:</b> penitip gratis. Penjastip untung dari ongkos jasa (persen yang mereka tentukan sendiri), dan membayar
          komisi kecil <b>Rp500 per orderan</b> ke TitipKota setiap minggu.
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-night text-white/70">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 flex flex-col md:flex-row gap-6 md:items-end justify-between">
          <div>
            <div className="text-white font-extrabold text-[17px]">🛵 TitipKota</div>
            <div className="text-[12.5px] mt-1">Kelompok 7 · Kewirausahaan Bidang IT · D4 Teknik Informatika, Universitas Airlangga</div>
            <div className="text-[11.5px] mt-2 text-white/50 max-w-2xl">{TIM.join(' · ')}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Kembalikan semua data demo ke kondisi awal?')) {
                resetDemo()
                notify('Data demo sudah di-reset')
                nav('/')
              }
            }}
            className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-white/80 hover:text-white bg-white/10 px-4 py-2.5 rounded-xl self-start"
          >
            <Icon name="refresh" className="size-4" /> Reset data demo
          </button>
        </div>
      </footer>
    </div>
  )
}
