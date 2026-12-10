import { Imersif, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { t } from '../../teks'

interface KartuFaktaMitos {
  pernyataan: string
  status: string
  penjelasan: string
}

interface SoalKuis {
  pertanyaan: string
  opsi: string[]
  benar: number
  penjelasan: string
}

interface KontenSesiApi {
  session_number: number
  title: string
  summary: string
  body_html: string
  steps: string[]
  myth_facts: KartuFaktaMitos[]
  quiz: SoalKuis[]
}

export function DetailSesi() {
  const { no = '3' } = useParams()
  const navigate = useNavigate()
  const [konten, setKonten] = useState<KontenSesiApi | null>(null)
  const [langkah, setLangkah] = useState(0)
  const [flipTerbuka, setFlipTerbuka] = useState<Record<number, boolean>>({})
  const [jawabanKuis, setJawabanKuis] = useState<Record<number, number>>({})
  const [tugasSelesai, setTugasSelesai] = useState(false)

  useEffect(() => {
    let batal = false
    async function ambil() {
      try {
        const res = await fetch(`/api/konten/sesi/${no}`, { headers: { Accept: 'application/json' } })
        if (!batal && res.ok) {
          const data = (await res.json()) as KontenSesiApi
          setKonten(data)
        }
      } catch {
        // Tetap tampilkan cadangan lokal jika offline.
      }
    }
    void ambil()
    return () => {
      batal = true
    }
  }, [no])

  const daftarLangkah = ['Buka', 'Pahami', 'Fakta/Mitos', 'Bahas', 'Kuis', 'Bawa Pulang']
  const judulSesi = konten?.title ?? `Sesi ${no}`
  const ringkasanSesi =
    konten?.summary ?? 'Materi edukasi kesehatan remaja bersama Saja dan Haja.'
  const htmlMateri =
    konten?.body_html ??
    '<p>Tarik napas pelan dan nikmati sesi belajarmu bersama Saja dan Haja hari ini.</p>'
  const faktaMitos = konten?.myth_facts ?? []
  const daftarKuis = konten?.quiz ?? []

  return (
    <Imersif
      lebar="bacaan"
      progres={{
        sekarang: langkah + 1,
        total: 6,
        label: `Sesi ${no} · Langkah ${langkah + 1} dari 6 (${daftarLangkah[langkah]})`,
      }}
      keluar={{ label: t('umum.keluar'), onKlik: () => void navigate('/belajar') }}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
          {daftarLangkah.map((nama, idx) => (
            <button
              key={nama}
              type="button"
              onClick={() => setLangkah(idx)}
              className={[
                'h-2.5 rounded-pill transition-colors',
                idx < langkah ? 'bg-success' : idx === langkah ? 'bg-primary-strong' : 'bg-border',
              ].join(' ')}
              aria-label={nama}
            />
          ))}
        </div>

        {langkah === 0 && (
          <Kartu className="flex flex-col gap-3">
            <span className="w-fit rounded-pill bg-secondary-soft px-3 py-1 text-label text-secondary">
              Sesi {no}
            </span>
            <h1 className="text-title text-text">{judulSesi}</h1>
            <p className="text-body text-text-muted">{ringkasanSesi}</p>
            <Tombol onClick={() => setLangkah(1)}>Lanjut ke Materi</Tombol>
          </Kartu>
        )}

        {langkah === 1 && (
          <Kartu className="flex flex-col gap-4 overflow-hidden p-0">
            <img src="/aset/ilustrasi-sesi3.png" alt="Ilustrasi belajar remaja" className="h-44 w-full object-cover" />
            <div className="flex flex-col gap-3 p-5 pt-0">
              <h1 className="text-heading text-text">Materi Inti: {judulSesi}</h1>
              <div
                className="space-y-3 text-body text-text [&_img]:max-w-full [&_img]:rounded-card [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: htmlMateri }}
              />
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <Tombol varian="kedua" className="w-full justify-center" onClick={() => setLangkah(0)}>
                  {t('umum.kembali')}
                </Tombol>
                <Tombol className="w-full justify-center" onClick={() => setLangkah(2)}>
                  Lanjut Fakta/Mitos
                </Tombol>
              </div>
            </div>
          </Kartu>
        )}

        {langkah === 2 && (
          <div className="flex flex-col gap-3">
            <h1 className="text-title text-text">Fakta atau Mitos?</h1>
            {faktaMitos.map((item, idx) => (
              <Kartu key={idx} className="flex flex-col gap-3">
                <p className="text-body-strong text-text">{item.pernyataan}</p>
                {flipTerbuka[idx] ? (
                  <div className="rounded-input border border-border bg-bg p-3 text-small text-text">
                    <span className="inline-block rounded-pill bg-primary-soft px-2.5 py-0.5 text-label font-semibold text-primary-strong">
                      {item.status}
                    </span>
                    <p className="mt-1.5 text-text-muted">{item.penjelasan}</p>
                  </div>
                ) : (
                  <Tombol
                    varian="kedua"
                    onClick={() => setFlipTerbuka((f) => ({ ...f, [idx]: true }))}
                  >
                    Ketuk untuk Lihat Penjelasan
                  </Tombol>
                )}
              </Kartu>
            ))}
            <Tombol onClick={() => setLangkah(3)}>Lanjut ke Diskusi</Tombol>
          </div>
        )}

        {langkah === 3 && (
          <Kartu className="flex flex-col gap-3">
            <h1 className="text-title text-text">Bahas Bersama Kelas</h1>
            <p className="text-body text-text-muted">
              Punya pertanyaan yang masih bikin penasaran soal {judulSesi}? Kamu bisa menanyakannya dengan aman memakai nama samaran di Ruang Forum.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Tombol varian="kedua" className="w-full justify-center" onClick={() => void navigate('/forum')}>
                Buka Forum
              </Tombol>
              <Tombol className="w-full justify-center" onClick={() => setLangkah(4)}>
                Lanjut ke Kuis
              </Tombol>
            </div>
          </Kartu>
        )}

        {langkah === 4 && (
          <div className="flex flex-col gap-3">
            <h1 className="text-title text-text">Kuis Ringan</h1>
            {daftarKuis.map((soal, sIdx) => {
              const dipilih = jawabanKuis[sIdx]
              return (
                <Kartu key={sIdx} className="flex flex-col gap-3">
                  <p className="text-body-strong text-text">
                    {sIdx + 1}. {soal.pertanyaan}
                  </p>
                  <div className="flex flex-col gap-2">
                    {soal.opsi.map((teksOpsi, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setJawabanKuis((j) => ({ ...j, [sIdx]: oIdx }))}
                        className={[
                          'min-h-touch rounded-button border px-3 py-2 text-left text-small transition',
                          dipilih === oIdx
                            ? 'border-primary-strong bg-primary-soft font-semibold text-primary-strong'
                            : 'border-border bg-surface text-text hover:bg-bg',
                        ].join(' ')}
                      >
                        {teksOpsi}
                      </button>
                    ))}
                  </div>
                  {dipilih !== undefined && (
                    <LabelStatus
                      jenis={dipilih === soal.benar ? 'terkirim' : 'menunggu'}
                      teks={
                        dipilih === soal.benar
                          ? `Tepat sekali! ${soal.penjelasan}`
                          : `Hampir tepat, yuk simak penjelasannya: ${soal.penjelasan}`
                      }
                    />
                  )}
                </Kartu>
              )
            })}
            <Tombol onClick={() => setLangkah(5)}>Lanjut ke Bawa Pulang</Tombol>
          </div>
        )}

        {langkah === 5 && (
          <Kartu className="flex flex-col gap-3">
            <h1 className="text-title text-text">Sesi {no} Tuntas!</h1>
            <p className="text-body text-text-muted">
              Keren! Kamu sudah menyelesaikan seluruh langkah pada {judulSesi}.
            </p>
            {tugasSelesai && (
              <LabelStatus jenis="terkirim" teks="Progres sesi tercatat di perangkatmu." />
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Tombol varian="kedua" className="w-full justify-center" onClick={() => setTugasSelesai(true)}>
                Tandai Selesai
              </Tombol>
              <Tombol className="w-full justify-center" onClick={() => void navigate('/belajar')}>
                Kembali ke Peta
              </Tombol>
            </div>
          </Kartu>
        )}
      </div>
    </Imersif>
  )
}
