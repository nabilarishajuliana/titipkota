// Masuk / daftar akun penitip (nama, no HP, alamat, PIN).
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { Button, Card, Field, Input, Segmented, Textarea } from '../../components/ui'

export default function MasukPenitip() {
  const { loginPenitip, daftarPenitip, notify } = useApp()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const next = sp.get('next') || '/penitip/riwayat'
  const [mode, setMode] = useState('masuk')
  const [f, setF] = useState({ nama: '', hp: '', alamat: '', pin: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: k === 'pin' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value })

  const submit = (e) => {
    e.preventDefault()
    setErr('')
    if (f.hp.replace(/\D/g, '').length < 9) return setErr('Nomor HP belum valid.')
    if (!/^\d{6}$/.test(f.pin)) return setErr('PIN harus 6 angka.')
    let r
    if (mode === 'masuk') r = loginPenitip(f.hp, f.pin)
    else {
      if (f.nama.trim().length < 2) return setErr('Isi nama kamu.')
      if (f.alamat.trim().length < 5) return setErr('Isi alamat lengkap.')
      r = daftarPenitip(f)
    }
    if (!r.ok) return setErr(r.msg)
    notify(mode === 'masuk' ? `Selamat datang, ${r.user.nama}!` : 'Akun berhasil dibuat!')
    nav(next, { replace: true })
  }

  return (
    <Screen title={mode === 'masuk' ? 'Masuk Penitip' : 'Daftar Penitip'} back="/cari">
      <form onSubmit={submit} className="p-4">
        <div className="text-center pt-3 pb-5">
          <div className="text-[42px]">🛍️</div>
          <h1 className="text-[20px] font-extrabold tracking-tight mt-1">Akun Penitip</h1>
          <p className="text-[13px] text-ink3 mt-1 px-4">Simpan data diri sekali, pantau semua titipanmu dari satu tempat.</p>
        </div>

        <Segmented
          className="mb-5"
          value={mode}
          onChange={(m) => { setMode(m); setErr('') }}
          options={[
            { value: 'masuk', label: 'Masuk' },
            { value: 'daftar', label: 'Daftar baru' },
          ]}
        />

        {mode === 'daftar' && (
          <Field label="Nama panggilan">
            <Input value={f.nama} onChange={set('nama')} placeholder="Contoh: Bu Rini" />
          </Field>
        )}
        <Field label="Nomor WhatsApp">
          <Input inputMode="tel" value={f.hp} onChange={set('hp')} placeholder="0812 3456 7890" />
        </Field>
        {mode === 'daftar' && (
          <Field label="Alamat" hint="Dipakai otomatis setiap kamu nitip.">
            <Textarea rows={2} value={f.alamat} onChange={set('alamat')} placeholder="Dusun, RT/RW, patokan rumah" />
          </Field>
        )}
        <Field label={mode === 'masuk' ? 'PIN' : 'Buat PIN (6 angka)'}>
          <Input type="password" inputMode="numeric" value={f.pin} onChange={set('pin')} placeholder="••••••" className="tracking-[8px] font-bold" />
        </Field>

        {err && <div className="text-[12.5px] text-bad font-semibold mb-3">{err}</div>}
        <Button type="submit">{mode === 'masuk' ? 'Masuk' : 'Buat Akun'}</Button>

        {mode === 'masuk' && (
          <Card flat className="mt-4 flex items-center justify-between gap-3">
            <div className="text-[12px] text-ink2">
              <b>Akun demo</b>
              <div className="font-mono">0812-3456-7890 · 123456</div>
            </div>
            <Button size="sm" variant="soft" full={false} onClick={() => setF({ ...f, hp: '081234567890', pin: '123456' })}>
              Isi otomatis
            </Button>
          </Card>
        )}
        <p className="text-[11.5px] text-ink3 text-center mt-4">Tidak mau daftar? Kamu tetap bisa nitip sebagai tamu.</p>
      </form>
    </Screen>
  )
}
