// Halaman setelah pesanan terkirim: nomor pesanan, langkah selanjutnya, info DP, simpan akun (untuk tamu).
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { Button, Card, Empty, Field, InfoBox, Input, SecHead, StatusBadge } from '../../components/ui'
import { DaftarItem, RincianUang } from '../../components/Bits'
import { Icon } from '../../components/Icon'
import { cariPesananNomor, cariTripKode, penjastipOf } from '../../lib/data'
import { namaPendek, rupiah } from '../../lib/format'
import { salinTeks } from '../../lib/hooks'
import { bukaWA, pesanBuktiBayar } from '../../lib/wa'

export default function Konfirmasi() {
  const { kode, nomor } = useParams()
  const { db, session, daftarPenitip, notify } = useApp()
  const [pin, setPin] = useState('')
  const [pesanAkun, setPesanAkun] = useState(null)
  const trip = cariTripKode(db, kode)
  const p = cariPesananNomor(db, nomor)

  if (!trip || !p || p.tripId !== trip.id)
    return (
      <Screen title="Pesanan" back="/cari">
        <Empty icon="🧾" title="Pesanan tidak ditemukan" action={<Button to="/cari" full={false} size="md">Ke beranda</Button>} />
      </Screen>
    )

  const pj = penjastipOf(db, trip.penjastipId)
  const katalog = trip.kategori === 'katalog'
  const labelDP = katalog ? 'DP' : 'tanda jadi'

  const simpanAkun = () => {
    if (!/^\d{6}$/.test(pin)) return setPesanAkun({ ok: false, msg: 'PIN harus 6 angka.' })
    const r = daftarPenitip({ nama: p.penitipNama, hp: p.penitipHp, alamat: p.penitipAlamat, pin })
    setPesanAkun(r)
    if (r.ok) notify('Akun tersimpan! Pesananmu sekarang ada di riwayat.')
  }

  return (
    <Screen
      footer={
        <div className="flex gap-2.5">
          <Button variant="ghost" to="/cari" className="flex-1">
            Beranda
          </Button>
          <Button to={`/pesanan/${p.nomor}`} className="flex-[1.4]">
            Cek Status
          </Button>
        </div>
      }
    >
      <div className="p-4 pt-8">
        <div className="size-[74px] rounded-full bg-ok-soft grid place-items-center mx-auto text-ok">
          <Icon name="check" className="size-9" strokeWidth={3} />
        </div>
        <div className="text-center mt-4">
          <h1 className="text-[21px] font-extrabold tracking-tight">Pesanan terkirim!</h1>
          <p className="text-[13px] text-ink3 mt-1">{namaPendek(pj.nama)} sudah menerima daftar titipanmu.</p>
        </div>

        <Card className="mt-5 text-center">
          <div className="text-[11px] font-bold text-ink3 tracking-wider">NOMOR PESANAN</div>
          <button
            type="button"
            onClick={async () => notify((await salinTeks(p.nomor)) ? 'Nomor pesanan disalin' : 'Gagal menyalin')}
            className="font-mono text-[28px] font-bold tracking-[3px] text-primary-dark mt-1 inline-flex items-center gap-2"
          >
            {p.nomor} <Icon name="copy" className="size-4 text-ink3" />
          </button>
          <div className="mt-2">
            <StatusBadge status={p.status} />
          </div>
        </Card>

        {/* Langkah selanjutnya */}
        {p.status === 'review' && (
          <InfoBox className="mt-3" tone="warn" icon="⏳">
            <b>Menunggu review.</b> {namaPendek(pj.nama)} akan memeriksa titipanmu dulu.
            {trip.deposit?.pakai ? ` Kalau di-ACC, kamu diminta bayar tanda jadi ${rupiah(p.depositNominal)}.` : ' Kalau di-ACC, titipanmu langsung dikonfirmasi.'}
          </InfoBox>
        )}
        {p.status === 'menunggu_dp' && (
          <Card tint className="mt-3">
            <div className="text-[13px] font-bold text-primary-dark">Bayar {labelDP} supaya pesanan dikunci</div>
            <div className="text-[26px] font-extrabold tracking-tight text-primary-dark mt-1">{rupiah(p.depositNominal)}</div>
            <div className="text-[12.5px] text-primary-dark/85 mt-1">Ke: {pj.infoBayar || 'tanyakan ke penjastip'}</div>
            <Button
              variant="wa"
              icon="wa"
              size="md"
              className="mt-3"
              onClick={() => bukaWA(pj.hp, pesanBuktiBayar(p, trip, labelDP, p.depositNominal))}
            >
              Kabari {namaPendek(pj.nama)} sudah transfer
            </Button>
          </Card>
        )}
        {p.status === 'dikonfirmasi' && (
          <InfoBox className="mt-3" tone="ok" icon="✅">
            Pesanan langsung dikonfirmasi. Tinggal tunggu {namaPendek(pj.nama)} belanja.
          </InfoBox>
        )}

        <SecHead title="Ringkasan titipan" />
        <Card className="py-1">
          <DaftarItem p={p} trip={trip} />
        </Card>
        <Card className="mt-2.5">
          <RincianUang p={p} trip={trip} compact />
        </Card>

        {/* Simpan akun (tamu) */}
        {!session.penitipId && (
          <Card tint className="mt-4">
            <div className="text-[14.5px] font-bold text-primary-dark">Simpan akun biar bisa pantau pesanan</div>
            <p className="text-[12.5px] text-primary-dark/85 mt-1 leading-snug">
              Cukup buat PIN 6 angka. Nama, nomor WA & alamat diambil dari pesanan ini. Riwayat pesananmu jadi tersimpan.
            </p>
            {pesanAkun?.ok ? (
              <div className="mt-3 text-[13px] font-bold text-ok">✓ Akun tersimpan. Lihat di menu Pesananku.</div>
            ) : (
              <>
                <Field className="mt-3 mb-2" error={pesanAkun && !pesanAkun.ok ? pesanAkun.msg : null}>
                  <Input
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="Buat PIN 6 angka"
                    className="tracking-[6px] font-bold"
                  />
                </Field>
                <Button size="md" onClick={simpanAkun}>
                  Simpan Akun
                </Button>
                {pesanAkun && !pesanAkun.ok && pesanAkun.msg.includes('masuk') && (
                  <Link to="/penitip/masuk" className="block text-center text-[12.5px] font-bold text-primary mt-2">
                    Masuk ke akun →
                  </Link>
                )}
              </>
            )}
          </Card>
        )}
        <div className="h-3" />
      </div>
    </Screen>
  )
}
