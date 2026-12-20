import { useEffect } from 'react'
import { useNavigate } from 'react-router'
export function Instrumen() {
  const navigate = useNavigate()
  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.origin === location.origin && e.data === 'beranda') void navigate('/')
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [navigate])
  return (
    <iframe
      title="Kegiatan SAHAJA"
      className="w-full h-dvh border-0"
      src={import.meta.env.BASE_URL + 'ruang.html'}
    />
  )
}
