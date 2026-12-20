import { useState } from 'react'
import { headerAuthStaf } from '../auth/authStore'
export function ValidasiDanUsability() {
  const [msg, set] = useState('')
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const d = Object.fromEntries(new FormData(e.currentTarget))
        set('Memeriksa akses…')
        try {
          const r = await fetch('/api/penelitian/' + String(d.program) + '/validasi-ahli', {
            headers: headerAuthStaf(),
            method: 'POST',
            body: JSON.stringify(d),
          })
          if (!r.ok) throw Error()
          const data = (await r.json()).data
          set(location.origin + import.meta.env.BASE_URL + 'ahli.html#' + data.token)
        } catch {
          set('Data belum tersedia. Periksa ID program dan hak akses.')
        }
      }}
    >
      <h1 className="text-title">Buat undangan ahli</h1>
      <label>
        ID program <input name="program" type="number" min="1" required />
      </label>
      <label>
        Kode ahli <input name="validator_code" required />
      </label>
      <label>
        Bidang <input name="expertise" required />
      </label>
      <select name="instrument_code">
        <option>L07</option>
        <option>L08</option>
        <option>L09</option>
      </select>
      <button className="bg-primary p-3 rounded-xl text-white">Buat undangan ahli</button>
      <pre className="whitespace-pre-wrap break-all">{msg}</pre>
    </form>
  )
}
