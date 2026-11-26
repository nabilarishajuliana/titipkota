// Sheet alasan penolakan titipan (trip bebas). Setelah ditolak, penjastip bisa kirim kabar via WA.
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Sheet } from './Overlay'
import { Button, Chip, Textarea } from './ui'
import { bukaWA, pesanDitolak } from '../lib/wa'
import { namaPendek } from '../lib/format'

const ALASAN = ['Barang terlalu berat', 'Barang sulit dicari', 'Di luar rute belanja', 'Slot sudah penuh', 'Harga terlalu tinggi']

export default function TolakSheet({ pesanan, trip, pj, onClose }) {
  const { tolakPesanan, notify } = useApp()
  const [pilih, setPilih] = useState('')
  const [teks, setTeks] = useState('')
  if (!pesanan) return null
  const alasan = [pilih, teks.trim()].filter(Boolean).join('. ')

  return (
    <Sheet
      open
      onClose={onClose}
      title={`Tolak titipan ${namaPendek(pesanan.penitipNama)}?`}
      footer={
        <Button
          variant="danger"
          icon="x"
          disabled={!alasan}
          onClick={() => {
            tolakPesanan(pesanan.id, alasan)
            notify('Titipan ditolak. Penitip mendapat notifikasi.')
            bukaWA(pesanan.penitipHp, pesanDitolak({ ...pesanan, alasanTolak: alasan }, trip, pj))
            onClose()
          }}
        >
          Tolak & kabari via WA
        </Button>
      }
    >
      <p className="text-[13px] text-ink2 mb-3">Pilih atau tulis alasan supaya penitip paham. Penitip tidak dikenai biaya apa pun.</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {ALASAN.map((a) => (
          <Chip key={a} active={pilih === a} onClick={() => setPilih(pilih === a ? '' : a)}>
            {a}
          </Chip>
        ))}
      </div>
      <Textarea rows={2} value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="Keterangan tambahan (opsional)" />
    </Sheet>
  )
}
