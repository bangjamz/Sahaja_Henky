import { ArrowRight, BookOpen, ChevronRight, CloudCheck, MessagesSquare } from 'lucide-react'
import { Link } from 'react-router'

export function Beranda() {
  const login = localStorage.getItem('sahaja.siswa.token')
  return (
    <div className="flex flex-col gap-5">
      <section className="relative overflow-hidden rounded-[24px] bg-[#5536e9] p-6 text-[#ffffff]">
        <BookOpen
          aria-hidden
          size={112}
          strokeWidth={1.4}
          className="absolute -right-5 -top-4 rotate-12 text-[#ffffff]/20"
        />
        <h1 className="relative mb-3 text-[27px] font-bold tracking-tight">Ruang belajar</h1>
        <p className="relative max-w-[30ch]">
          {login
            ? 'Buka kegiatan yang sudah disiapkan untuk kelasmu.'
            : 'Siapkan kode aktivasi dari pendamping untuk mulai belajar.'}
        </p>
        <Link
          className="mt-6 inline-flex items-center gap-4 rounded-[15px] bg-[#d0ff65] px-5 py-4 font-bold text-[#171837]"
          to={login ? '/belajar' : '/aktivasi'}
        >
          {login ? 'Buka kegiatan' : 'Masuk dengan kode'} <ArrowRight size={18} aria-hidden />
        </Link>
      </section>
      {login && (
        <section className="px-1 py-2">
          <h2 className="mb-2 flex items-center gap-2 font-bold">
            <CloudCheck size={21} aria-hidden />
            Bisa dilanjutkan nanti
          </h2>
          <p className="text-[15px] leading-relaxed text-text-muted">
            Tunggu tanda draf tersimpan sebelum menutup aplikasi. Saat kembali, sambungkan internet
            dan ketuk <b>Belajar</b>.
          </p>
        </section>
      )}
      <Link
        to="/bantuan"
        className="flex min-h-16 items-center gap-3 rounded-[18px] border border-border bg-surface px-4 py-3 text-[15px] font-semibold"
      >
        <MessagesSquare size={21} aria-hidden />
        Perlu bicara dengan guru BK?
        <ChevronRight className="ml-auto" size={18} aria-hidden />
      </Link>
    </div>
  )
}
