// Foto: bisa berupa gambar unggahan (dataURL) atau ilustrasi emoji (data contoh).
import { useRef } from 'react'
import { kompresGambar } from '../lib/hooks'
import { useApp } from '../context/AppContext'
import { Icon } from './Icon'

const LATAR = [
  'bg-linear-to-br from-[#DDF2EE] to-[#B8E0DA]',
  'bg-linear-to-br from-[#FDEEE9] to-[#F8CDBF]',
  'bg-linear-to-br from-[#E3ECFD] to-[#C3D5FA]',
  'bg-linear-to-br from-[#EFE6FA] to-[#D9C6F1]',
  'bg-linear-to-br from-[#FDF3E2] to-[#F6DDAE]',
]

export function PhotoTile({ foto, nama, className = '', emojiSize = 'text-4xl' }) {
  if (foto?.type === 'img')
    return <img src={foto.src} alt={foto.caption || nama || ''} className={`object-cover bg-line2 ${className}`} />
  if (foto?.type === 'emoji')
    return (
      <div className={`grid place-items-center ${LATAR[(foto.warna || 0) % LATAR.length]} ${className}`}>
        <span className={emojiSize}>{foto.emoji}</span>
      </div>
    )
  return (
    <div className={`grid place-items-center bg-linear-to-br from-line2 to-line text-ink3 font-extrabold ${className}`}>
      <span className="text-xl">{(nama || '?').trim()[0]?.toUpperCase()}</span>
    </div>
  )
}

/** Tombol pilih gambar; hasilnya sudah dikompres jadi dataURL. */
export function UploadFoto({ onPick, children, className = '' }) {
  const ref = useRef(null)
  const { notify } = useApp()
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.click()}>
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          try {
            onPick(await kompresGambar(f))
          } catch {
            notify('Gambar gagal dibaca. Coba file lain.', 'bad')
          }
        }}
      />
    </>
  )
}

export function TombolFoto({ src, onPick, onHapus, label = 'Foto', className = 'size-16' }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <UploadFoto
        onPick={onPick}
        className="size-full rounded-xl border-[1.5px] border-dashed border-primary-mid bg-primary-soft grid place-items-center overflow-hidden text-primary-dark"
      >
        {src ? (
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-0.5 text-[10px] font-bold">
            <Icon name="camera" className="size-5" />
            {label}
          </span>
        )}
      </UploadFoto>
      {src && onHapus && (
        <button
          type="button"
          onClick={onHapus}
          className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-night text-white grid place-items-center"
          aria-label="Hapus foto"
        >
          <Icon name="x" className="size-3" strokeWidth={3} />
        </button>
      )}
    </div>
  )
}
