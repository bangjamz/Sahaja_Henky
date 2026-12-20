import { useState } from 'react'
import { headerAuthStaf } from '../auth/authStore'
export function Eskalasi() {
  const [kelas, K] = useState('')
  const [msg, M] = useState('')
  const [rows, R] = useState<{ id: number; kode: string; waktu: string }[]>([])
  async function load(id?: number) {
    R([])
    M('Memeriksa…')
    try {
      const r = await fetch('/api/staf/bantuan/' + kelas, {
        method: id ? 'POST' : 'GET',
        body: id ? JSON.stringify({ id }) : undefined,
        headers: headerAuthStaf(),
      })
      if (!r.ok) throw Error()
      if (id) {
        await load()
        return
      }
      const x = await r.json()
      R(x.data)
      M(x.data.length ? '' : 'Tidak ada permintaan terbuka.')
    } catch {
      M('Belum terkonfirmasi. Periksa akses guru BK untuk kelas ini.')
    }
  }
  return (
    <div className="grid gap-4">
      <h1>Permintaan bicara • Guru BK</h1>
      <label>
        ID kelas{' '}
        <input
          type="number"
          value={kelas}
          onChange={(e) => {
            R([])
            K(e.target.value)
            M('')
          }}
        />
      </label>
      <button onClick={() => void load()}>Periksa antrean</button>
      <p>{msg}</p>
      {rows.map((x) => (
        <div key={x.id}>
          {x.kode} • {new Date(x.waktu).toLocaleString('id-ID')}{' '}
          <button
            onClick={() => {
              if (confirm('Tindak lanjut sudah dilakukan?')) void load(x.id)
            }}
          >
            Tandai ditangani
          </button>
        </div>
      ))}
    </div>
  )
}
