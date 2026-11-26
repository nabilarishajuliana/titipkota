// Menangani /@username (profil publik penjastip) dan halaman yang tidak ada.
import { useLocation } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { Button, Empty } from '../components/ui'
import ProfilPublik from './penitip/ProfilPublik'

export default function TidakDitemukan() {
  const { pathname } = useLocation()
  const m = decodeURIComponent(pathname).match(/^\/@([\w.-]+)\/?$/)
  if (m) return <ProfilPublik username={m[1].toLowerCase()} />
  return (
    <Screen title="Halaman tidak ditemukan" back="/">
      <Empty icon="🧭" title="Halaman ini tidak ada" action={<Button to="/" full={false} size="md">Ke halaman awal</Button>}>
        Mungkin link-nya salah ketik atau trip sudah dihapus.
      </Empty>
    </Screen>
  )
}
