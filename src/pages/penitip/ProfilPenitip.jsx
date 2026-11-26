// Profil akun penitip: ubah data diri (dipakai auto-isi form), keluar.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenitip } from '../../components/Guards'
import { Screen } from '../../components/Screen'
import { NavPenitip } from '../../components/Nav'
import { Avatar, Button, Card, Field, Input, Stat, Textarea } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { formatHP, tanggal } from '../../lib/format'

export default function ProfilPenitip() {
  const me = useMePenitip()
  const { db, updatePenitip, logoutPenitip, notify } = useApp()
  const nav = useNavigate()
  const [f, setF] = useState({ nama: me.nama, alamat: me.alamat })
  const mine = db.pesanan.filter((p) => p.penitipId === me.id)
  const berubah = f.nama !== me.nama || f.alamat !== me.alamat

  return (
    <Screen title="Akun Saya" nav={<NavPenitip />}>
      <div className="p-4">
        <Card className="flex items-center gap-3.5">
          <Avatar nama={me.nama} size="lg" />
          <div className="min-w-0">
            <div className="text-[18px] font-extrabold tracking-tight truncate">{me.nama}</div>
            <div className="text-[13px] text-ink2">{formatHP(me.hp)}</div>
            <div className="text-[11.5px] text-ink3">Penitip sejak {tanggal(me.createdAt, { month: 'long', year: 'numeric' })}</div>
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-2.5 mt-3">
          <Stat n={mine.length} l="Total titipan" />
          <Stat n={mine.filter((p) => p.status === 'lunas').length} l="Lunas" />
          <Stat n={mine.filter((p) => !['lunas', 'ditolak'].includes(p.status)).length} l="Berjalan" tone="text-primary-dark" />
        </div>

        <Card className="mt-3">
          <div className="text-[14px] font-bold mb-3">Data untuk form titipan</div>
          <Field label="Nama">
            <Input value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
          </Field>
          <Field label="Nomor WhatsApp" hint="Nomor dipakai untuk masuk, tidak bisa diubah di simulasi ini.">
            <Input value={formatHP(me.hp)} disabled className="bg-line2 text-ink3" />
          </Field>
          <Field label="Alamat">
            <Textarea rows={2} value={f.alamat} onChange={(e) => setF({ ...f, alamat: e.target.value })} />
          </Field>
          <Button
            disabled={!berubah || f.nama.trim().length < 2}
            onClick={() => {
              updatePenitip(me.id, { nama: f.nama.trim(), alamat: f.alamat.trim() })
              notify('Profil tersimpan')
            }}
          >
            Simpan Perubahan
          </Button>
        </Card>

        <div className="mt-3 space-y-2.5">
          <Button variant="ghost" icon="list" to="/penitip/riwayat">
            Riwayat pesanan
          </Button>
          <Button variant="ghost" icon="home" to="/">
            Ganti peran (halaman awal)
          </Button>
          <Button
            variant="danger"
            icon="logout"
            onClick={() => {
              logoutPenitip()
              notify('Kamu sudah keluar')
              nav('/cari')
            }}
          >
            Keluar
          </Button>
        </div>
        <p className="text-center text-[11px] text-ink3 mt-4 inline-flex w-full justify-center items-center gap-1">
          <Icon name="shield" className="size-3.5" /> Data hanya tersimpan di browser ini (simulasi).
        </p>
      </div>
    </Screen>
  )
}
