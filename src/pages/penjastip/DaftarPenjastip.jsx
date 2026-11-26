// Pendaftaran penjastip baru. Akun berstatus "menunggu verifikasi" sampai di-ACC admin.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { Button, Field, InfoBox, Input, Select, Textarea } from '../../components/ui'

const DESA = ['Desa Taal', 'Desa Wonosari', 'Desa Sumber Kalong', 'Desa Tamanan', 'Desa Kemirian']

export default function DaftarPenjastip() {
  const { daftarPenjastip, notify } = useApp()
  const nav = useNavigate()
  const [f, setF] = useState({ nama: '', username: '', hp: '', desa: DESA[0], desaLain: '', bio: '', pin: '' })
  const [err, setErr] = useState({})
  const set = (k, fn = (v) => v) => (e) => setF({ ...f, [k]: fn(e.target.value) })

  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (f.nama.trim().length < 3) x.nama = 'Isi nama lengkap'
    if (!/^[a-z0-9._]{3,20}$/.test(f.username)) x.username = '3–20 huruf kecil/angka, boleh titik & garis bawah'
    if (f.hp.replace(/\D/g, '').length < 9) x.hp = 'Nomor WhatsApp belum valid'
    if (f.desa === 'lain' && f.desaLain.trim().length < 3) x.desa = 'Tulis nama desa'
    if (f.bio.trim().length < 10) x.bio = 'Ceritakan singkat (min. 10 karakter)'
    if (!/^\d{6}$/.test(f.pin)) x.pin = 'PIN harus 6 angka'
    setErr(x)
    if (Object.keys(x).length) return
    const r = daftarPenjastip({ ...f, desa: f.desa === 'lain' ? f.desaLain : f.desa })
    if (!r.ok) return notify(r.msg, 'bad')
    notify('Pendaftaran terkirim! Menunggu verifikasi admin.')
    nav('/penjastip', { replace: true })
  }

  return (
    <Screen
      title="Daftar Penjastip"
      back="/penjastip/masuk"
      footer={
        <Button type="submit" form="form-daftar">
          Daftar Sekarang
        </Button>
      }
    >
      <form id="form-daftar" onSubmit={submit} className="p-4">
        <InfoBox className="mb-4" icon="👋">
          Daftar gratis. Kamu untung dari <b>ongkos jasa</b> yang kamu tentukan sendiri. TitipKota hanya mengambil komisi <b>Rp500 per orderan</b>, ditagih mingguan.
        </InfoBox>
        <Field label="Nama lengkap" hint="Ditampilkan ke penitip." error={err.nama}>
          <Input value={f.nama} onChange={set('nama')} placeholder="Contoh: Bu Siti Aminah" />
        </Field>
        <Field label="Username link promosi" hint="Link ini yang kamu bagikan di Status WA." error={err.username}>
          <Input
            prefix="titipkota.id/@"
            value={f.username}
            onChange={set('username', (v) => v.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
            placeholder="busiti"
          />
        </Field>
        <Field label="Nomor WhatsApp" error={err.hp}>
          <Input inputMode="tel" value={f.hp} onChange={set('hp')} placeholder="0813 5566 7788" />
        </Field>
        <Field label="Desa" error={err.desa}>
          <Select value={f.desa} onChange={set('desa')}>
            {DESA.map((d) => (
              <option key={d}>{d}</option>
            ))}
            <option value="lain">Lainnya…</option>
          </Select>
          {f.desa === 'lain' && <Input className="mt-2" value={f.desaLain} onChange={set('desaLain')} placeholder="Nama desa" />}
        </Field>
        <Field label="Cerita singkat" hint="Misal: seberapa sering ke kota, biasa belanja di mana." error={err.bio}>
          <Textarea value={f.bio} onChange={set('bio')} placeholder="Ke Bondowoso 4× seminggu buat kerja, bisa dititipi sembako…" />
        </Field>
        <Field label="Buat PIN (6 angka)" error={err.pin}>
          <Input
            type="password"
            inputMode="numeric"
            value={f.pin}
            onChange={set('pin', (v) => v.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••••"
            className="tracking-[8px] font-bold"
          />
        </Field>
        <InfoBox tone="warn" icon="🔍">
          Akunmu diperiksa tim TitipKota dulu (maks. 1×24 jam) supaya penitip yakin penjastip di sini aman.
        </InfoBox>
      </form>
    </Screen>
  )
}
