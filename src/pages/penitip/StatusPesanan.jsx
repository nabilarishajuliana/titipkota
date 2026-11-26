// Status pesanan realtime untuk penitip: timeline, progres belanja per barang, rincian uang & tagihan.
import { useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { Button, Card, Empty, InfoBox, Progress, SecHead, StatusBadge } from '../../components/ui'
import { DaftarItem, InfoPenjastipMini, RincianUang, Timeline } from '../../components/Bits'
import { cariPesananNomor, penjastipOf, tripById } from '../../lib/data'
import { hitungPesanan } from '../../lib/calc'
import { namaPendek, rupiah, waktuRelatif } from '../../lib/format'
import { STATUS } from '../../lib/status'
import { bukaWA, pesanBuktiBayar } from '../../lib/wa'

const EMOJI = {
  review: '🕵️', ditolak: '🙏', menunggu_dp: '💳', dikonfirmasi: '✅', dibelanjakan: '🛒',
  selesai_belanja: '🧺', menunggu_pelunasan: '🧾', lunas: '🎉',
}

export default function StatusPesanan() {
  const { nomor } = useParams()
  const { db } = useApp()
  const p = cariPesananNomor(db, nomor)

  if (!p)
    return (
      <Screen title="Status Pesanan" back="/penitip/riwayat">
        <Empty icon="🔎" title="Pesanan tidak ditemukan" action={<Button to="/cari" full={false} size="md">Ke beranda</Button>}>
          Cek lagi nomor pesanannya (contoh: TK-A7B2).
        </Empty>
      </Screen>
    )

  const trip = tripById(db, p.tripId)
  const pj = penjastipOf(db, trip.penjastipId)
  const c = hitungPesanan(p, trip)
  const total = p.items.length
  const beres = p.items.filter((i) => i.status !== 'menunggu').length
  const s = STATUS[p.status]
  const last = p.riwayat?.[p.riwayat.length - 1]?.at || p.createdAt
  const labelDP = trip.kategori === 'katalog' ? 'DP' : 'tanda jadi'

  const footer =
    p.status === 'menunggu_dp' ? (
      <Button variant="wa" icon="wa" onClick={() => bukaWA(pj.hp, pesanBuktiBayar(p, trip, labelDP, p.depositNominal))}>
        Sudah transfer {labelDP}? Kabari via WA
      </Button>
    ) : p.status === 'menunggu_pelunasan' ? (
      <Button variant="wa" icon="wa" onClick={() => bukaWA(pj.hp, pesanBuktiBayar(p, trip, 'pelunasan', c.tagihanAkhir))}>
        Sudah lunasi? Kabari via WA
      </Button>
    ) : p.status === 'lunas' || p.status === 'ditolak' ? (
      <Button to="/cari" variant="soft">
        Nitip lagi
      </Button>
    ) : (
      <Button variant="ghost" icon="wa" onClick={() => bukaWA(pj.hp, `Halo ${namaPendek(pj.nama)}, saya mau tanya soal titipan ${p.nomor} 🙏`)}>
        Chat {namaPendek(pj.nama)}
      </Button>
    )

  return (
    <Screen title="Status Titipan" subtitle={`${p.nomor} · ${p.penitipNama}`} back="/penitip/riwayat" footer={footer}>
      <div className="p-4">
        {/* Status utama */}
        <div className={`rounded-2xl p-4 ${p.status === 'ditolak' ? 'bg-bad-soft' : p.status === 'lunas' ? 'bg-ok-soft' : 'bg-primary-soft border border-primary-mid'}`}>
          <div className="flex items-center gap-3">
            <div className="text-[30px]">{EMOJI[p.status]}</div>
            <div className="flex-1 min-w-0">
              <div className={`text-[17px] font-extrabold tracking-tight ${p.status === 'ditolak' ? 'text-bad' : p.status === 'lunas' ? 'text-ok' : 'text-primary-dark'}`}>
                {s.label}
              </div>
              <div className="text-[11.5px] text-ink2">Diperbarui {waktuRelatif(last)}</div>
            </div>
          </div>
          <p className="text-[13px] text-ink2 mt-2 leading-snug">{s.penitip}</p>
          {['dibelanjakan', 'selesai_belanja'].includes(p.status) && (
            <div className="mt-3">
              <Progress value={(beres / total) * 100} />
              <div className="text-[11.5px] font-bold text-primary-dark mt-1.5">
                {beres} dari {total} barang sudah diproses
              </div>
            </div>
          )}
        </div>

        {/* Aksi pembayaran */}
        {p.status === 'menunggu_dp' && (
          <Card className="mt-3">
            <div className="text-[12.5px] font-bold text-ink2">Bayar {labelDP}</div>
            <div className="text-[26px] font-extrabold tracking-tight text-accent mt-0.5">{rupiah(p.depositNominal)}</div>
            <div className="text-[12.5px] text-ink2 mt-1">Ke: <b>{pj.infoBayar || 'tanyakan ke penjastip'}</b></div>
            <p className="text-[11.5px] text-ink3 mt-2">Setelah {namaPendek(pj.nama)} menandai DP diterima, pesananmu dikunci & siap dibelanjakan.</p>
          </Card>
        )}
        {p.status === 'menunggu_pelunasan' && (
          <Card className="mt-3">
            <div className="text-[12.5px] font-bold text-ink2">{c.tagihanAkhir >= 0 ? 'Sisa yang perlu dibayar' : 'Kelebihan bayar (dikembalikan)'}</div>
            <div className="text-[26px] font-extrabold tracking-tight text-accent mt-0.5">{rupiah(Math.abs(c.tagihanAkhir))}</div>
            <div className="text-[12.5px] text-ink2 mt-1">Ke: <b>{pj.infoBayar || 'tanyakan ke penjastip'}</b> atau tunai saat ambil barang</div>
          </Card>
        )}
        {p.status === 'ditolak' && (
          <InfoBox className="mt-3" tone="bad" icon="ℹ️">
            <b>Alasan:</b> {p.alasanTolak || '-'}. Tidak ada uang yang ditagih. Coba titip ke penjastip lain, ya.
          </InfoBox>
        )}

        <Card className="mt-3">
          <InfoPenjastipMini pj={pj} trip={trip} />
        </Card>

        <SecHead title="Rincian barang" />
        <Card className="py-1">
          <DaftarItem p={p} trip={trip} />
        </Card>

        <SecHead title="Rincian pembayaran" />
        <Card>
          <RincianUang p={p} trip={trip} />
        </Card>

        <SecHead title="Perjalanan pesanan" />
        <Card>
          <Timeline trip={trip} p={p} />
        </Card>
        <div className="h-3" />
      </div>
    </Screen>
  )
}
