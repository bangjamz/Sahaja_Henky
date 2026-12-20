import { Link } from 'react-router'
import { ambilProfilStaf } from '../auth/authStore'
export function BerandaPendamping() {
  const u = ambilProfilStaf()
  return (
    <div className="grid gap-5">
      <h1 className="text-title">Beranda</h1>
      {u && <Link to={u.is_researcher ? '/peneliti' : '/fasilitator'}>Buka ruang pendamping</Link>}
      {!u ? (
        <Link to="/masuk">Masuk ke akun pendamping</Link>
      ) : (
        <>
          {u.roles.some((r) => r.role === 'counselor') && (
            <Link to="/eskalasi">Periksa permintaan bicara</Link>
          )}
          {u.is_researcher && (
            <>
              <Link to="/dasbor">Alur peserta</Link>
              <Link to="/validasi">Undang ahli</Link>
              <Link to="/ekspor">Ekspor data</Link>
            </>
          )}
          <Link to="/sesi">Tampilkan materi di kelas</Link>
          <Link to="/logbook">Isi catatan sesi</Link>
        </>
      )}
    </div>
  )
}
