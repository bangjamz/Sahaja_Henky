import { useState } from 'react'
import { headerAuthStaf } from '../auth/authStore'
export function DasborPeneliti() {
  const [msg, set] = useState('')
  const [cards, show] = useState<[string, string][]>([])
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        show([])
        const d = Object.fromEntries(new FormData(e.currentTarget))
        set('Memeriksa akses…')
        try {
          const r = await fetch('/api/penelitian/' + String(d.program) + '/ringkasan', {
            headers: headerAuthStaf(),
          })
          if (!r.ok) throw Error()
          const result = await r.json()
          const { program, alur_partisipan: a, usability: u, validasi_ahli: v } = result.data
          set(program.title)
          show([
            ['Terdaftar', a.terdaftar],
            ['Izin wali', a.persetujuan_orang_tua],
            ['Kesediaan siswa', a.assent_siswa],
            ['Pengukuran awal', a.pretest],
            ['Pengukuran akhir', a.posttest],
            ['SUS lengkap', u.jumlah_sus],
            ['Rerata SUS', u.rerata_sus ?? 'Belum tersedia'],
            ['Ahli telah menilai', v.sudah_mengisi + ' / ' + v.total_undangan],
          ])
        } catch {
          set('Data belum tersedia. Periksa ID program dan hak akses.')
        }
      }}
    >
      <h1 className="text-title">Alur peserta</h1>
      <label>
        ID program <input name="program" type="number" min="1" required />
      </label>
      <button className="bg-primary p-3 rounded-xl text-white">Alur peserta</button>
      <p role="status">{msg}</p>
      <div className="grid grid-cols-2 gap-3 desktop:grid-cols-4">
        {cards.map(([name, val]) => (
          <div className="rounded-xl bg-surface p-5" key={name}>
            <div>{name}</div>
            <strong className="text-title">{val}</strong>
          </div>
        ))}
      </div>
    </form>
  )
}
