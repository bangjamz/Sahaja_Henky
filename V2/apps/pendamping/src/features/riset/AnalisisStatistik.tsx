import { useState } from 'react'
import { headerAuthStaf } from '../auth/authStore'
export function AnalisisStatistik() {
  const [msg, set] = useState('')
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const d = Object.fromEntries(new FormData(e.currentTarget))
        set('Memeriksa akses…')
        try {
          const r = await fetch('/api/penelitian/' + String(d.program) + '/statistik', {
            headers: headerAuthStaf(),
          })
          if (!r.ok) throw Error()
          const result = await r.json()
          set(JSON.stringify(result.data ?? result, null, 2))
        } catch {
          set('Data belum tersedia. Periksa ID program dan hak akses.')
        }
      }}
    >
      <h1 className="text-title">Analisis penelitian</h1>
      <label>
        ID program <input name="program" type="number" min="1" required />
      </label>
      <button className="bg-primary p-3 rounded-xl text-white">Analisis penelitian</button>
      <pre className="whitespace-pre-wrap break-all">{msg}</pre>
    </form>
  )
}
