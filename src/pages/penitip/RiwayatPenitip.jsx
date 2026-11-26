// Riwayat pesanan penitip (akun) + pesanan tamu dari perangkat ini.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { NavPenitip } from '../../components/Nav'
import { Button, Card, Empty, InfoBox, Input, Segmented } from '../../components/ui'
import { PesananRow } from '../../components/Bits'
import { cariPesananNomor, penjastipOf, tripById } from '../../lib/data'
import { hariLabel, namaPendek } from '../../lib/format'

export default function RiwayatPenitip() {
  const { db, session, notify } = useApp()
  const nav = useNavigate()
  const [tab, setTab] = useState('jalan')
  const [nomor, setNomor] = useState('')
  const me = db.penitip.find((p) => p.id === session.penitipId)

  const mine = db.pesanan
    .filter((p) => (me && p.penitipId === me.id) || (session.guestOrders || []).includes(p.nomor))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const jalan = mine.filter((p) => !['lunas', 'ditolak'].includes(p.status))
  const selesai = mine.filter((p) => ['lunas', 'ditolak'].includes(p.status))
  const daftar = tab === 'jalan' ? jalan : selesai

  return (
    <Screen title="Pesananku" subtitle={me ? me.nama : 'Mode tamu'} nav={<NavPenitip />}>
      <div className="p-4">
        {!me && (
          <InfoBox className="mb-3" icon="👤">
            Kamu belum masuk. Yang tampil hanya pesanan dari perangkat ini.{' '}
            <Link to="/penitip/masuk?next=/penitip/riwayat" className="font-bold underline">
              Masuk / daftar
            </Link>{' '}
            supaya riwayat tersimpan di akun.
          </InfoBox>
        )}

        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'jalan', label: `Berjalan (${jalan.length})` },
            { value: 'selesai', label: `Selesai (${selesai.length})` },
          ]}
        />

        {daftar.length ? (
          <Card className="mt-3 py-1">
            {daftar.map((p) => {
              const trip = tripById(db, p.tripId)
              const pj = penjastipOf(db, trip.penjastipId)
              return (
                <PesananRow
                  key={p.id}
                  p={p}
                  trip={trip}
                  to={`/pesanan/${p.nomor}`}
                  judul={`${namaPendek(pj.nama)} · ${trip.tujuan}`}
                  sub={`${p.nomor} · ${hariLabel(trip.berangkat)} · ${p.items.map((i) => i.nama).join(', ')}`}
                />
              )
            })}
          </Card>
        ) : (
          <Empty
            icon={tab === 'jalan' ? '🛍️' : '📦'}
            title={tab === 'jalan' ? 'Belum ada titipan berjalan' : 'Belum ada riwayat'}
            action={<Button to="/cari" full={false} size="md">Cari penjastip</Button>}
          >
            {tab === 'jalan' ? 'Titipan yang sedang diproses akan muncul di sini.' : 'Titipan yang lunas atau ditolak muncul di sini.'}
          </Empty>
        )}

        <Card flat className="mt-4">
          <div className="text-[13px] font-bold mb-2">Cek pesanan lain dengan nomor</div>
          <div className="flex gap-2">
            <Input value={nomor} onChange={(e) => setNomor(e.target.value.toUpperCase())} placeholder="TK-XXXX" className="font-mono tracking-widest" />
            <Button
              full={false}
              size="md"
              onClick={() => {
                const p = cariPesananNomor(db, nomor)
                if (!p) return notify('Nomor pesanan tidak ditemukan', 'bad')
                nav(`/pesanan/${p.nomor}`)
              }}
            >
              Cek
            </Button>
          </div>
        </Card>
        <div className="h-3" />
      </div>
    </Screen>
  )
}
