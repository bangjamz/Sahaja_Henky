import { useState } from 'react'
import { headerAuthStaf } from '../auth/authStore'
export function EksporData() {
  const [msg, set] = useState('')
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const d = Object.fromEntries(new FormData(e.currentTarget))
        set('Memeriksa akses…')
        try {
          const r = await fetch('/api/penelitian/' + String(d.program) + '/ekspor/excel', {
            headers: headerAuthStaf(),
          })
          if (!r.ok) throw Error()
          const u = URL.createObjectURL(await r.blob())
          const a = document.createElement('a')
          a.href = u
          a.download = 'SAHAJA.xlsx'
          a.click()
          setTimeout(() => URL.revokeObjectURL(u), 10000)
          set('Unduhan dimulai.')
        } catch {
          set('Data belum tersedia. Periksa ID program dan hak akses.')
        }
      }}
    >
      <h1 className="text-title">Unduh Excel</h1>
      <label>
        ID program <input name="program" type="number" min="1" required />
      </label>
      <button className="bg-primary p-3 rounded-xl text-white">Unduh Excel</button>
      <pre className="whitespace-pre-wrap break-all">{msg}</pre>
    </form>
  )
}
