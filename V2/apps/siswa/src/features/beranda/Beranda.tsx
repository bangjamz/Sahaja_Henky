import { Link } from 'react-router'
export function Beranda() {
  const login = localStorage.getItem('sahaja.siswa.token')
  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl bg-[#5536e9] p-7 text-[#ffffff]">
        <h1 className="mb-4 text-[28px] font-bold">Ruang belajar</h1>
        <p>Kegiatanmu mengikuti jadwal kelas. Pilih tempat yang nyaman untuk mengisi sendiri.</p>
        <Link
          className="mt-6 inline-block rounded-xl bg-[#d0ff65] p-4 font-bold text-[#171837]"
          to={login ? '/kuesioner' : '/aktivasi'}
        >
          {login ? 'Buka kegiatan' : 'Masuk dengan kode'} →
        </Link>
      </section>
      <Link to="/bantuan">Perlu bicara dengan guru BK?</Link>
    </div>
  )
}
