// Masuk akun penjastip.
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Screen } from '../../components/Screen'
import { Button, Card, Field, Input } from '../../components/ui'

export default function MasukPenjastip() {
  const { loginPenjastip, notify } = useApp()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const next = sp.get('next') || '/penjastip'
  const [hp, setHp] = useState('')
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const r = loginPenjastip(hp, pin)
    if (!r.ok) return setErr(r.msg)
    notify(`Selamat datang, ${r.user.nama}!`)
    nav(next, { replace: true })
  }

  return (
    <Screen>
      <form onSubmit={submit} className="p-5 pt-12">
        <div className="text-center mb-8">
          <div className="text-[48px]">🛵</div>
          <h1 className="text-[24px] font-extrabold tracking-tight mt-1">TitipKota</h1>
          <p className="text-[13px] text-ink3 mt-1">Masuk ke akun penjastip kamu</p>
        </div>
        <Field label="Nomor WhatsApp">
          <Input inputMode="tel" value={hp} onChange={(e) => setHp(e.target.value)} placeholder="0813 5566 7788" />
        </Field>
        <Field label="PIN (6 angka)">
          <Input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••••"
            className="tracking-[8px] font-bold"
          />
        </Field>
        {err && <div className="text-[12.5px] text-bad font-semibold mb-3">{err}</div>}
        <Button type="submit" className="mt-1">
          Masuk
        </Button>

        <Card flat className="mt-4 flex items-center justify-between gap-3">
          <div className="text-[12px] text-ink2">
            <b>Akun demo (Bu Siti)</b>
            <div className="font-mono">0813-5566-7788 · 123456</div>
          </div>
          <Button size="sm" variant="soft" full={false} onClick={() => { setHp('081355667788'); setPin('123456') }}>
            Isi otomatis
          </Button>
        </Card>

        <div className="h-px bg-line my-6" />
        <p className="text-center text-[13px] text-ink2">
          Belum punya akun penjastip?
          <br />
          <Link to="/penjastip/daftar" className="font-bold text-primary text-[14px]">
            Daftar sekarang, gratis
          </Link>
        </p>
        <p className="text-center mt-5">
          <Link to="/" className="text-[12.5px] font-semibold text-ink3">
            ← Kembali ke halaman awal
          </Link>
        </p>
      </form>
    </Screen>
  )
}
