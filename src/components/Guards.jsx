// Penjaga halaman: arahkan ke halaman masuk kalau belum login.
import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

function ke(path, loc) {
  return `${path}?next=${encodeURIComponent(loc.pathname + loc.search)}`
}

export function RequirePenitip({ children }) {
  const { db, session } = useApp()
  const loc = useLocation()
  const ada = db.penitip.some((p) => p.id === session.penitipId)
  return ada ? children : <Navigate to={ke('/penitip/masuk', loc)} replace />
}

export function RequirePenjastip({ children }) {
  const { db, session } = useApp()
  const loc = useLocation()
  const ada = db.penjastip.some((p) => p.id === session.penjastipId)
  return ada ? children : <Navigate to={ke('/penjastip/masuk', loc)} replace />
}

export function RequireAdmin({ children }) {
  const { session } = useApp()
  const loc = useLocation()
  return session.admin ? children : <Navigate to={ke('/admin/masuk', loc)} replace />
}

export function useMePenjastip() {
  const { db, session } = useApp()
  return db.penjastip.find((p) => p.id === session.penjastipId)
}

export function useMePenitip() {
  const { db, session } = useApp()
  return db.penitip.find((p) => p.id === session.penitipId)
}
