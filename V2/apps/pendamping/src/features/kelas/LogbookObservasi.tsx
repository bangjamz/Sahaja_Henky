import { useState } from 'react'
import { headerAuthStaf } from '../auth/authStore'
export function LogbookObservasi() {
  const [msg, set] = useState('')
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const f = e.currentTarget
        set('Menyimpan…')
        try {
          const r = await fetch('/api/staf/logbook', {
            method: 'POST',
            headers: headerAuthStaf(),
            body: JSON.stringify(Object.fromEntries(new FormData(f))),
          })
          if (!r.ok) throw Error()
          set('Tercatat. Nomor ' + (await r.json()).id)
          f.reset()
        } catch {
          set('Belum tersimpan. Periksa akses kelas dan apakah sesi pernah dicatat.')
        }
      }}
    >
      <h1>Catatan fasilitator • L14</h1>
      <label>
        ID kelas <input required name="class_id" type="number" min="1" />
      </label>
      <label>
        Sesi <input required name="session_no" type="number" min="1" max="8" />
      </label>
      <label>
        Kegiatan, kendala, tindak lanjut dan saran tanpa nama siswa
        <textarea className="w-full p-3" required name="catatan" rows={7} maxLength={2000} />
      </label>
      <button className="rounded-xl bg-primary p-3 text-white">Simpan catatan</button>
      <p role="status">{msg}</p>
    </form>
  )
}
