// Detail satu penitip dalam trip: rincian titipan, status, dan aksi sesuai tahap
// (ACC/tolak → tagih DP → belanja → kirim tagihan akhir − DP → tandai lunas).
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen, IconBtn } from '../../components/Screen'
import TolakSheet from '../../components/TolakSheet'
import { Avatar, Button, Card, Empty, InfoBox, SecHead, StatusBadge } from '../../components/ui'
import { DaftarItem, RincianUang, Timeline, WaPreview } from '../../components/Bits'
import { tripById } from '../../lib/data'
import { cekSiapSelesai, hitungPesanan } from '../../lib/calc'
import { formatHP, namaPendek, rupiah, waktuRelatif } from '../../lib/format'
import { bukaWA, pesanTagihanAkhir, pesanTagihanDP } from '../../lib/wa'

export default function DetailPesanan() {
  const { id, pid } = useParams()
  const me = useMePenjastip()
  const { db, accPesanan, tandaiDP, tandaiTagihanTerkirim, tandaiLunas, lanjutBelanja, notify } = useApp()
  const nav = useNavigate()
  const [tolak, setTolak] = useState(false)
  const trip = tripById(db, id)
  const p = db.pesanan.find((x) => x.id === pid)

  if (!trip || !p || trip.penjastipId !== me.id || p.tripId !== trip.id)
    return (
      <Screen title="Pesanan" back={`/penjastip/trip/${id}`}>
        <Empty icon="🧾" title="Pesanan tidak ditemukan" />
      </Screen>
    )

  const c = hitungPesanan(p, trip)
  const siap = cekSiapSelesai(p, trip)
  const labelDP = trip.kategori === 'katalog' ? 'DP' : 'tanda jadi'
  const pesanAkhir = pesanTagihanAkhir(p, trip, me)
  const chat = () => bukaWA(p.penitipHp, `Halo ${namaPendek(p.penitipNama)}, soal titipan ${p.nomor} ya 🙏`)

  let footer = null
  if (p.status === 'review')
    footer = (
      <div className="flex gap-2.5">
        <Button variant="danger" className="flex-1" icon="x" onClick={() => setTolak(true)}>
          Tolak
        </Button>
        <Button
          className="flex-[1.6]"
          icon="check"
          onClick={() => {
            accPesanan(p.id)
            notify(trip.deposit?.pakai ? `Di-ACC. Tagih ${labelDP} ke ${namaPendek(p.penitipNama)}.` : 'Di-ACC & dikonfirmasi.')
          }}
        >
          ACC Titipan
        </Button>
      </div>
    )
  else if (p.status === 'menunggu_dp')
    footer = (
      <div className="flex gap-2.5">
        <Button variant="wa" className="flex-1" icon="wa" onClick={() => bukaWA(p.penitipHp, pesanTagihanDP(p, trip, me))}>
          Tagih {labelDP}
        </Button>
        <Button
          className="flex-1"
          icon="check"
          onClick={() => {
            tandaiDP(p.id)
            notify(`${labelDP[0].toUpperCase() + labelDP.slice(1)} diterima. Pesanan dikonfirmasi.`)
          }}
        >
          {labelDP === 'DP' ? 'DP' : 'Tanda jadi'} diterima
        </Button>
      </div>
    )
  else if (p.status === 'dikonfirmasi' || p.status === 'dibelanjakan')
    footer = (
      <Button variant="accent" icon="cart" to={`/penjastip/trip/${trip.id}/belanja?mode=penitip`}>
        Buka Mode Belanja
      </Button>
    )
  else if (p.status === 'selesai_belanja')
    footer = (
      <div className="flex gap-2.5">
        <Button
          variant="wa"
          className="flex-[1.7]"
          icon="wa"
          onClick={() => {
            bukaWA(p.penitipHp, pesanAkhir)
            tandaiTagihanTerkirim(p.id)
            notify('Tagihan akhir terkirim. Menunggu pelunasan.')
          }}
        >
          Kirim Tagihan Akhir
        </Button>
        <Button
          variant="ghost"
          className="flex-1"
          onClick={() => {
            tandaiLunas(p.id)
            notify('Ditandai lunas 🎉')
          }}
        >
          Lunas
        </Button>
      </div>
    )
  else if (p.status === 'menunggu_pelunasan')
    footer = (
      <div className="flex gap-2.5">
        <Button variant="ghost" className="flex-1" icon="wa" onClick={() => bukaWA(p.penitipHp, pesanAkhir)}>
          Kirim ulang
        </Button>
        <Button
          className="flex-[1.5]"
          icon="check"
          onClick={() => {
            tandaiLunas(p.id)
            notify('Ditandai lunas 🎉')
          }}
        >
          Tandai Lunas
        </Button>
      </div>
    )

  return (
    <Screen title={p.penitipNama} subtitle={`${p.nomor} · ${trip.tujuan}`} back={`/penjastip/trip/${trip.id}`} right={<IconBtn icon="wa" label="Chat" onClick={chat} />} footer={footer}>
      <div className="p-4">
        <Card className="flex items-start gap-3">
          <Avatar nama={p.penitipNama} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <b className="text-[15.5px]">{p.penitipNama}</b>
              <StatusBadge status={p.status} />
            </div>
            <div className="text-[12.5px] text-ink2 mt-0.5">{formatHP(p.penitipHp)}</div>
            <div className="text-[12px] text-ink3 mt-0.5 leading-snug">📍 {p.penitipAlamat}</div>
            <div className="text-[11px] text-ink3 mt-1">
              Dipesan {waktuRelatif(p.createdAt)} · {p.penitipId ? 'akun terdaftar' : 'tamu'}
            </div>
          </div>
        </Card>

        {p.status === 'review' && (
          <InfoBox className="mt-3" tone="warn" icon="🕵️">
            Periksa titipan ini. Kalau ada yang tidak masuk akal (terlalu berat, sulit dicari, di luar rute), tolak saja — penitip akan diberi tahu.
          </InfoBox>
        )}
        {p.status === 'menunggu_dp' && (
          <InfoBox className="mt-3" tone="warn" icon="💳">
            Minta penitip bayar {labelDP} <b>{rupiah(p.depositNominal)}</b> ke {me.infoBayar || 'rekening kamu'}. Setelah uang masuk, tekan “diterima”.
          </InfoBox>
        )}
        {p.status === 'dibelanjakan' && !siap.ok && (
          <InfoBox className="mt-3" icon="🛒">
            Masih ada {siap.belum} barang belum dicentang{siap.tanpaHarga ? ` dan ${siap.tanpaHarga} barang belum diisi harga` : ''}.
          </InfoBox>
        )}
        {p.catatan && (
          <Card flat className="mt-3 text-[13px]">
            <span className="font-bold text-ink2">Catatan penitip:</span> {p.catatan}
          </Card>
        )}

        <SecHead title={`Titipan (${p.items.length} barang)`} />
        <Card className="py-1">
          <DaftarItem p={p} trip={trip} />
        </Card>

        <SecHead title="Rincian uang" />
        <Card>
          <RincianUang p={p} trip={trip} />
          {['dibelanjakan', 'dikonfirmasi'].includes(p.status) && trip.kategori === 'bebas' && (
            <p className="text-[11.5px] text-ink3 mt-2">Total terbentuk setelah kamu isi harga asli di Mode Belanja.</p>
          )}
        </Card>

        {['selesai_belanja', 'menunggu_pelunasan'].includes(p.status) && (
          <>
            <SecHead title="Pesan tagihan akhir" />
            <WaPreview text={pesanAkhir} />
            <p className="text-[11.5px] text-ink3 mt-2">
              Tagihan akhir {rupiah(c.totalBayar)} dikurangi {labelDP} {rupiah(c.depositTerbayar)} = <b>{rupiah(c.tagihanAkhir)}</b>. Pembayaran diatur langsung antara kamu & penitip.
            </p>
            {p.status === 'selesai_belanja' && (
              <button type="button" onClick={() => { lanjutBelanja(p.id); nav(`/penjastip/trip/${trip.id}/belanja?mode=penitip`) }} className="mt-2 text-[12.5px] font-bold text-primary">
                ‹ Ada yang salah? Kembali ke Mode Belanja
              </button>
            )}
          </>
        )}

        <SecHead title="Riwayat status" />
        <Card>
          <Timeline trip={trip} p={p} />
        </Card>
        <div className="h-3" />
      </div>
      {tolak && <TolakSheet pesanan={p} trip={trip} pj={me} onClose={() => setTolak(false)} />}
    </Screen>
  )
}
