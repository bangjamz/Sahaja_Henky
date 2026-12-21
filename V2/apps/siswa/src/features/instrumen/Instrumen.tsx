import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
export function Instrumen() {
  const navigate = useNavigate()
  const frame = useRef<HTMLIFrameElement>(null)
  const [library, showLibrary] = useState(true)
  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return
      if (e.data === 'library' || e.data === 'focus') showLibrary(e.data === 'library')
      if (e.data === 'beranda') void navigate('/')
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [navigate])
  return (
    <iframe
      title="Kegiatan SAHAJA"
      ref={frame}
      className={'w-full h-dvh border-0 activity-frame ' + (library ? 'library' : 'focus-mode')}
      src={import.meta.env.BASE_URL + 'ruang.html'}
    />
  )
}
