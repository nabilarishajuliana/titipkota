// Login admin TitipKota.
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Button, Field, Input } from '../../components/ui'

export default function MasukAdmin() {
  const { loginAdmin, notify } = useApp()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const [u, setU] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const r = loginAdmin(u, pw)
    if (!r.ok) return setErr(r.msg)
    notify('Masuk sebagai admin')
    nav(sp.get('next') || '/admin', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-night grid place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-[380px] bg-white rounded-3xl shadow-lift p-6">
        <div className="text-center mb-6">
          <div className="text-[44px]">🛡️</div>
          <h1 className="text-[21px] font-extrabold tracking-tight mt-1">Admin TitipKota</h1>
          <p className="text-[13px] text-ink3 mt-1">Panel pengelola platform</p>
        </div>
        <Field label="Username">
          <Input value={u} onChange={(e) => setU(e.target.value)} placeholder="admin" autoComplete="username" />
        </Field>
        <Field label="Password">
          <Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
        </Field>
        {err && <div className="text-[12.5px] text-bad font-semibold mb-3">{err}</div>}
        <Button type="submit">Masuk</Button>
        <div className="mt-4 rounded-xl bg-line2 p-3 flex items-center justify-between gap-2">
          <div className="text-[12px] text-ink2">
            <b>Akun demo</b>
            <div className="font-mono">admin · admin123</div>
          </div>
          <Button size="sm" variant="soft" full={false} onClick={() => { setU('admin'); setPw('admin123') }}>
            Isi otomatis
          </Button>
        </div>
        <Link to="/" className="block text-center text-[12.5px] font-semibold text-ink3 mt-5">
          ← Kembali ke halaman awal
        </Link>
      </form>
    </div>
  )
}
