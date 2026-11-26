// Profil penjastip: foto, link promosi, info pembayaran (+QRIS), tagihan komisi, keluar.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMePenjastip } from '../../components/Guards'
import { Screen } from '../../components/Screen'
import { NavPenjastip } from '../../components/Nav'
import { Avatar, Badge, Button, Card, Field, Input, KV, SecHead, Textarea } from '../../components/ui'
import { TombolFoto, UploadFoto } from '../../components/Photo'
import { Icon } from '../../components/Icon'
import { daftarPeriode, statPenjastip } from '../../lib/komisi'
import { rupiah } from '../../lib/format'
import { salinTeks } from '../../lib/hooks'
import { urlApp } from '../../lib/wa'

export default function ProfilPenjastip() {
  const me = useMePenjastip()
  const { db, updatePenjastip, logoutPenjastip, notify } = useApp()
  const nav = useNavigate()
  const [f, setF] = useState({
    nama: me.nama,
    username: me.username,
    desa: me.desa,
    bio: me.bio,
    tokoLangganan: me.tokoLangganan,
    infoBayar: me.infoBayar,
  })
  const set = (k, fn = (v) => v) => (e) => setF({ ...f, [k]: fn(e.target.value) })
  const berubah = Object.keys(f).some((k) => f[k] !== me[k])
  const periode = daftarPeriode(3)
  const link = urlApp(`/@${me.username}`)

  const simpan = () => {
    if (!/^[a-z0-9._]{3,20}$/.test(f.username)) return notify('Username 3–20 huruf kecil/angka', 'bad')
    const r = updatePenjastip(me.id, f)
    if (!r.ok) return notify(r.msg, 'bad')
    notify('Profil tersimpan')
  }

  return (
    <Screen title="Profil Saya" nav={<NavPenjastip />}>
      <div className="p-4">
        <Card className="flex items-center gap-3.5">
          <div className="relative">
            <Avatar nama={me.nama} warna={me.warna} foto={me.foto} size="lg" />
            <UploadFoto
              onPick={(src) => {
                updatePenjastip(me.id, { foto: src })
                notify('Foto profil diperbarui')
              }}
              className="absolute -bottom-1 -right-1 size-7 rounded-full bg-primary text-white grid place-items-center ring-2 ring-white"
            >
              <Icon name="camera" className="size-3.5" />
            </UploadFoto>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[18px] font-extrabold tracking-tight truncate">{me.nama}</div>
            <div className="text-[12.5px] text-ink3">
              @{me.username} · {me.desa}
            </div>
            <div className="mt-1.5">
              {me.status === 'aktif' ? <Badge tone="ok">✓ Terverifikasi</Badge> : <Badge tone="warn">Menunggu verifikasi</Badge>}
            </div>
          </div>
        </Card>

        {me.status === 'aktif' && (
          <Card tint className="mt-3">
            <div className="text-[12.5px] font-bold text-primary-dark">Link promosi kamu</div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="flex-1 min-w-0 truncate font-mono text-[12.5px] text-primary-dark">{link}</span>
              <Button size="sm" full={false} variant="white" icon="copy" onClick={async () => notify((await salinTeks(link)) ? 'Link disalin' : 'Gagal menyalin')}>
                Salin
              </Button>
            </div>
            <Link to={`/@${me.username}`} className="text-[12px] font-bold text-primary-dark underline mt-2 inline-block">
              Lihat halaman publik →
            </Link>
          </Card>
        )}

        {/* Komisi */}
        <SecHead title="Tagihan komisi TitipKota" />
        <Card>
          {periode.map((pr) => {
            const s = statPenjastip(db, me.id, pr.key)
            const status = pr.berjalan ? 'berjalan' : db.komisiStatus?.[`${me.id}|${pr.key}`] || 'pending'
            return (
              <div key={pr.key} className="flex items-center gap-3 py-2.5 border-b border-line2 last:border-0">
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-semibold">{pr.nama}</div>
                  <div className="text-[11.5px] text-ink3">
                    {pr.label} · {s.orderan} orderan
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[14px] font-bold">{rupiah(s.komisi)}</div>
                  {status === 'berjalan' ? (
                    <Badge tone="gray">Berjalan</Badge>
                  ) : status === 'lunas' ? (
                    <Badge tone="ok">Lunas</Badge>
                  ) : (
                    <Badge tone="bad">Belum bayar</Badge>
                  )}
                </div>
              </div>
            )
          })}
          <p className="text-[11.5px] text-ink3 mt-2">Rp500 per orderan lunas, ditagih tiap Senin oleh admin.</p>
        </Card>

        {/* Data profil */}
        <SecHead title="Data profil" />
        <Card>
          <Field label="Nama tampilan">
            <Input value={f.nama} onChange={set('nama')} />
          </Field>
          <Field label="Username (link promosi)">
            <Input prefix="titipkota.id/@" value={f.username} onChange={set('username', (v) => v.toLowerCase().replace(/[^a-z0-9._]/g, ''))} />
          </Field>
          <Field label="Desa">
            <Input value={f.desa} onChange={set('desa')} />
          </Field>
          <Field label="Cerita singkat">
            <Textarea value={f.bio} onChange={set('bio')} />
          </Field>
          <Field label="Toko / pasar langganan" hint="Satu toko per baris.">
            <Textarea value={f.tokoLangganan} onChange={set('tokoLangganan')} />
          </Field>
        </Card>

        <SecHead title="Info pembayaran" />
        <Card>
          <Field label="Rekening / e-wallet" hint="Otomatis ikut di pesan tagihan DP & tagihan akhir.">
            <Input value={f.infoBayar} onChange={set('infoBayar')} placeholder="BCA 1234567890 a.n. Nama" />
          </Field>
          <div className="flex items-center gap-3">
            <TombolFoto
              src={me.qris}
              label="QRIS"
              onPick={(src) => {
                updatePenjastip(me.id, { qris: src })
                notify('Foto QRIS tersimpan')
              }}
              onHapus={() => updatePenjastip(me.id, { qris: null })}
              className="size-20"
            />
            <div className="text-[12px] text-ink2 leading-snug">
              <b>Foto QRIS</b> (opsional). Tunjukkan ke penitip saat menagih supaya bisa bayar lewat scan.
            </div>
          </div>
        </Card>

        <Button className="mt-3" disabled={!berubah} onClick={simpan}>
          Simpan Perubahan
        </Button>

        <SecHead title="Lainnya" />
        <Card className="py-1">
          <KV k="Rating" v={me.jumlahUlasan ? `★ ${me.rating} (${me.jumlahUlasan} ulasan)` : 'Belum ada'} />
          <KV k="Penjastip sejak" v={me.sejak} />
          <KV k="Nomor WhatsApp" v={me.hp} />
        </Card>
        <div className="mt-3 space-y-2.5">
          <Button variant="ghost" icon="home" to="/">
            Ganti peran (halaman awal)
          </Button>
          <Button
            variant="danger"
            icon="logout"
            onClick={() => {
              logoutPenjastip()
              notify('Kamu sudah keluar')
              nav('/penjastip/masuk')
            }}
          >
            Keluar
          </Button>
        </div>
        <div className="h-3" />
      </div>
    </Screen>
  )
}
