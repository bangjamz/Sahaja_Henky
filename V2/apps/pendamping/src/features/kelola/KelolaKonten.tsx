import { Isian, Kartu, LabelStatus, Tombol } from '@sahaja/ui'
import {
  Bold,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Plus,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Tautan } from '../../app/Tautan'
import { ambilTokenStaf, headerAuthStaf } from '../auth/authStore'

interface ItemFaktaMitos {
  pernyataan: string
  status: 'Fakta' | 'Mitos'
  penjelasan: string
}

interface ItemKuis {
  pertanyaan: string
  opsi: string[]
  benar: number
  penjelasan: string
}

interface DataSesi {
  session_number: number
  title: string
  summary: string
  body_html: string
  steps: string[]
  myth_facts: ItemFaktaMitos[]
  quiz: ItemKuis[]
}

export function KelolaKonten() {
  const token = ambilTokenStaf()
  const [sesiNo, setSesiNo] = useState(3)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [bodyHtml, setBodyHtml] = useState('')
  const [steps, setSteps] = useState<string[]>([])
  const [mythFacts, setMythFacts] = useState<ItemFaktaMitos[]>([])
  const [quiz, setQuiz] = useState<ItemKuis[]>([])
  const [tampilPreview, setTampilPreview] = useState(true)
  const [memuat, setMemuat] = useState(false)
  const [pesan, setPesan] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const editorRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let batal = false
    async function ambil() {
      setGalat(null)
      try {
        const res = await fetch(`/api/konten/sesi/${sesiNo}`, { headers: headerAuthStaf() })
        if (!res.ok || batal) return
        const data = (await res.json()) as DataSesi
        setTitle(data.title)
        setSummary(data.summary ?? '')
        setBodyHtml(data.body_html ?? '')
        setSteps(data.steps ?? [])
        setMythFacts(data.myth_facts ?? [])
        setQuiz(data.quiz ?? [])
        if (editorRef.current) {
          editorRef.current.innerHTML = data.body_html ?? ''
        }
      } catch {
        if (!batal) setGalat('Gagal memuat konten sesi dari server.')
      }
    }
    void ambil()
    return () => {
      batal = true
    }
  }, [sesiNo])

  function formatTeks(perintah: string, nilai?: string) {
    editorRef.current?.focus()
    document.execCommand(perintah, false, nilai)
    if (editorRef.current) {
      setBodyHtml(editorRef.current.innerHTML)
    }
  }

  async function unggahGambar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !token) return
    setMemuat(true)
    setGalat(null)
    try {
      const form = new FormData()
      form.append('gambar', file)
      const res = await fetch('/api/staf/konten/unggah-gambar', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: form,
      })
      const data = (await res.json()) as { url?: string; message?: string }
      if (!res.ok || !data.url) {
        throw new Error(data.message ?? 'Gagal mengunggah gambar.')
      }
      formatTeks('insertHTML', `<p><img src="${data.url}" alt="Ilustrasi sesi" /></p>`)
      setPesan('Gambar berhasil diunggah dan disisipkan ke materi.')
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal mengunggah gambar.')
    } finally {
      setMemuat(false)
      e.target.value = ''
    }
  }

  async function simpanSesi() {
    if (!token) {
      setGalat(
        'Silakan masuk sebagai Admin atau Peneliti terlebih dahulu untuk menyimpan perubahan.',
      )
      return
    }
    setMemuat(true)
    setGalat(null)
    setPesan(null)
    try {
      const res = await fetch(`/api/staf/konten/sesi/${sesiNo}`, {
        method: 'PUT',
        headers: headerAuthStaf(),
        body: JSON.stringify({
          title,
          summary,
          body_html: editorRef.current?.innerHTML ?? bodyHtml,
          steps,
          myth_facts: mythFacts,
          quiz,
        }),
      })
      const data = (await res.json()) as { status?: string; message?: string }
      if (!res.ok) {
        throw new Error(data.message ?? 'Gagal menyimpan konten sesi.')
      }
      setPesan(
        `Sesi ${sesiNo} berhasil disimpan! Perubahan langsung tampil di Aplikasi Siswa dan Layar Proyektor.`,
      )
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal menyimpan konten sesi.')
    } finally {
      setMemuat(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-title text-text">Editor Konten dan Soal Sesi (WYSIWYG)</h1>
          <p className="mt-1 text-small text-text-muted">
            Sunting materi, unggah gambar, ubah kartu Fakta/Mitos, dan tambah soal kuis. Hasil
            langsung sinkron ke Aplikasi Siswa dan Proyektor 16:9.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tombol varian="kedua" onClick={() => setTampilPreview((p) => !p)}>
            <Eye aria-hidden className="mr-1.5 size-4" />
            {tampilPreview ? 'Sembunyikan Preview HP' : 'Tampilkan Preview HP'}
          </Tombol>
          <Tombol memuat={memuat} onClick={() => void simpanSesi()}>
            Simpan Perubahan Sesi {sesiNo}
          </Tombol>
        </div>
      </div>

      {!token && (
        <Kartu className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-small text-text-muted">
            Masuk sebagai Super Admin atau Peneliti untuk menyimpan perubahan konten dan mengunggah
            gambar.
          </p>
          <Tautan
            href="/akun"
            className="inline-flex min-h-touch items-center rounded-button bg-primary-strong px-4 text-small font-semibold text-white"
          >
            Masuk Akun Staf
          </Tautan>
        </Kartu>
      )}

      {pesan && <LabelStatus jenis="terkirim" teks={pesan} />}
      {galat && <LabelStatus jenis="menunggu" teks={galat} />}

      {/* Pilihan Sesi 1 sampai 8 */}
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setSesiNo(n)}
            className={[
              'min-h-touch rounded-button border px-4 text-small font-semibold transition',
              sesiNo === n
                ? 'border-[#1E40AF] bg-[#1E40AF] text-white'
                : 'border-border bg-surface text-text hover:bg-bg',
            ].join(' ')}
          >
            Sesi {n}
          </button>
        ))}
      </div>

      {/* Layout Split: Editor Kiri + Preview Layar HP Kanan */}
      <div
        className={
          tampilPreview ? 'grid grid-cols-1 gap-5 desktop:grid-cols-12' : 'flex flex-col gap-5'
        }
      >
        <div
          className={
            tampilPreview
              ? 'flex min-w-0 flex-col gap-5 desktop:col-span-7'
              : 'flex min-w-0 flex-col gap-5'
          }
        >
          <Kartu className="flex flex-col gap-3">
            <h2 className="text-subtitle text-text">1. Judul dan Materi Inti (WYSIWYG)</h2>
            <Isian label="Judul Sesi" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Isian
              label="Ringkasan Singkat"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />

            <div className="flex flex-col gap-1.5">
              <span className="text-small font-semibold text-text">
                Isi Materi (What You See Is What You Get)
              </span>
              <div className="flex flex-wrap items-center gap-1.5 rounded-t-input border border-b-0 border-border bg-[#F2F2F2] p-2">
                <button
                  type="button"
                  onClick={() => formatTeks('bold')}
                  className="rounded border border-border bg-surface p-2 hover:bg-bg"
                  title="Tebal"
                >
                  <Bold className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => formatTeks('italic')}
                  className="rounded border border-border bg-surface p-2 hover:bg-bg"
                  title="Miring"
                >
                  <Italic className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => formatTeks('formatBlock', 'h3')}
                  className="rounded border border-border bg-surface p-2 hover:bg-bg"
                  title="Subjudul"
                >
                  <Heading2 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => formatTeks('insertUnorderedList')}
                  className="rounded border border-border bg-surface p-2 hover:bg-bg"
                  title="Daftar Poin"
                >
                  <List className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => formatTeks('insertOrderedList')}
                  className="rounded border border-border bg-surface p-2 hover:bg-bg"
                  title="Daftar Nomor"
                >
                  <ListOrdered className="size-4" />
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-surface px-2.5 py-1.5 text-label font-semibold text-primary-strong hover:bg-bg">
                  <ImagePlus className="size-4" />
                  <span>Unggah Gambar</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void unggahGambar(e)}
                    className="sr-only"
                  />
                </label>
              </div>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => setBodyHtml(e.currentTarget.innerHTML)}
                className="min-h-48 rounded-b-input border border-border bg-surface p-4 text-body text-text focus:outline-none [&_h3]:text-heading [&_h3]:font-bold [&_img]:my-2 [&_img]:max-h-56 [&_img]:rounded-card [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
              />
            </div>
          </Kartu>

          {/* Editor Kartu Fakta / Mitos */}
          <Kartu className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-subtitle text-text">
                2. Kartu Fakta atau Mitos ({mythFacts.length})
              </h2>
              <Tombol
                varian="kedua"
                onClick={() =>
                  setMythFacts((m) => [
                    ...m,
                    {
                      pernyataan: 'Pernyataan baru...',
                      status: 'Mitos',
                      penjelasan: 'Penjelasan singkat ramah remaja.',
                    },
                  ])
                }
              >
                <Plus className="mr-1 size-4" /> Tambah Kartu
              </Tombol>
            </div>
            {mythFacts.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2 rounded-input border border-border bg-bg p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      setMythFacts((arr) =>
                        arr.map((x, i) =>
                          i === idx ? { ...x, status: e.target.value as 'Fakta' | 'Mitos' } : x,
                        ),
                      )
                    }
                    className="rounded-button border border-border bg-surface px-3 py-1.5 text-small font-semibold"
                  >
                    <option value="Mitos">Mitos</option>
                    <option value="Fakta">Fakta</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setMythFacts((arr) => arr.filter((_, i) => i !== idx))}
                    className="text-small text-text-muted hover:text-text"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <Isian
                  label="Pernyataan"
                  value={item.pernyataan}
                  onChange={(e) =>
                    setMythFacts((arr) =>
                      arr.map((x, i) => (i === idx ? { ...x, pernyataan: e.target.value } : x)),
                    )
                  }
                />
                <Isian
                  label="Penjelasan"
                  value={item.penjelasan}
                  onChange={(e) =>
                    setMythFacts((arr) =>
                      arr.map((x, i) => (i === idx ? { ...x, penjelasan: e.target.value } : x)),
                    )
                  }
                />
              </div>
            ))}
          </Kartu>

          {/* Editor Soal Kuis */}
          <Kartu className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-subtitle text-text">
                3. Daftar Soal Kuis Latihan ({quiz.length})
              </h2>
              <Tombol
                varian="kedua"
                onClick={() =>
                  setQuiz((q) => [
                    ...q,
                    {
                      pertanyaan: 'Tulis pertanyaan latihan baru...',
                      opsi: ['Pilihan A', 'Pilihan B', 'Pilihan C'],
                      benar: 0,
                      penjelasan: 'Penjelasan jawaban yang ramah remaja.',
                    },
                  ])
                }
              >
                <Plus className="mr-1 size-4" /> Tambah Soal
              </Tombol>
            </div>
            {quiz.map((soal, sIdx) => (
              <div
                key={sIdx}
                className="flex flex-col gap-2 rounded-input border border-border bg-bg p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-small font-bold text-text">Soal {sIdx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setQuiz((arr) => arr.filter((_, i) => i !== sIdx))}
                    className="text-small text-text-muted hover:text-text"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <Isian
                  label="Pertanyaan"
                  value={soal.pertanyaan}
                  onChange={(e) =>
                    setQuiz((arr) =>
                      arr.map((x, i) => (i === sIdx ? { ...x, pertanyaan: e.target.value } : x)),
                    )
                  }
                />
                {soal.opsi.map((op, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`benar-${sIdx}`}
                      checked={soal.benar === oIdx}
                      onChange={() =>
                        setQuiz((arr) =>
                          arr.map((x, i) => (i === sIdx ? { ...x, benar: oIdx } : x)),
                        )
                      }
                      title="Tandai sebagai kunci benar"
                    />
                    <input
                      value={op}
                      onChange={(e) =>
                        setQuiz((arr) =>
                          arr.map((x, i) =>
                            i === sIdx
                              ? {
                                  ...x,
                                  opsi: x.opsi.map((v, j) => (j === oIdx ? e.target.value : v)),
                                }
                              : x,
                          ),
                        )
                      }
                      className="min-h-touch flex-1 rounded-button border border-border bg-surface px-3 text-small"
                    />
                  </div>
                ))}
                <Isian
                  label="Penjelasan Umpan Balik"
                  value={soal.penjelasan}
                  onChange={(e) =>
                    setQuiz((arr) =>
                      arr.map((x, i) => (i === sIdx ? { ...x, penjelasan: e.target.value } : x)),
                    )
                  }
                />
              </div>
            ))}
          </Kartu>
        </div>

        {/* Panel Preview Layar HP Siswa (Live WYSIWYG Preview) */}
        {tampilPreview && (
          <div className="min-w-0 desktop:col-span-5">
            <div className="sticky top-20 flex flex-col items-center">
              <div className="w-full max-w-[380px] overflow-hidden rounded-[28px] border-4 border-slate-800 bg-bg shadow-2">
                <div className="flex items-center justify-between bg-primary-strong px-4 py-3 text-label font-semibold text-white">
                  <span>Preview Layar HP Siswa</span>
                  <span>Sesi {sesiNo}</span>
                </div>
                <div className="max-h-[72vh] space-y-4 overflow-y-auto p-4">
                  <div className="rounded-card border border-border bg-surface p-4">
                    <span className="inline-block rounded-pill bg-secondary-soft px-2.5 py-0.5 text-label font-semibold text-secondary">
                      Materi Inti
                    </span>
                    <h3 className="mt-2 text-heading text-text">{title || `Sesi ${sesiNo}`}</h3>
                    <p className="mt-1 text-small text-text-muted">{summary}</p>
                    <div
                      className="mt-3 space-y-2 text-small text-text [&_h3]:text-body-strong [&_h3]:font-bold [&_img]:w-full [&_img]:rounded-input [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{ __html: bodyHtml }}
                    />
                  </div>

                  {mythFacts.length > 0 && (
                    <div className="rounded-card border border-border bg-surface p-4">
                      <p className="text-label font-bold text-primary-strong">
                        Preview Fakta/Mitos ({mythFacts.length})
                      </p>
                      <p className="mt-1 text-small font-semibold text-text">
                        {mythFacts[0]?.pernyataan}
                      </p>
                      <p className="mt-1 text-label text-text-muted">
                        [{mythFacts[0]?.status}] {mythFacts[0]?.penjelasan}
                      </p>
                    </div>
                  )}

                  {quiz.length > 0 && (
                    <div className="rounded-card border border-border bg-surface p-4">
                      <p className="text-label font-bold text-primary-strong">
                        Preview Kuis ({quiz.length} soal)
                      </p>
                      <p className="mt-1 text-small font-semibold text-text">
                        1. {quiz[0]?.pertanyaan}
                      </p>
                      <div className="mt-2 space-y-1.5">
                        {quiz[0]?.opsi.map((op, i) => (
                          <div
                            key={i}
                            className={[
                              'rounded-button border px-3 py-1.5 text-label',
                              i === quiz[0]?.benar
                                ? 'border-primary-strong bg-primary-soft font-semibold text-primary-strong'
                                : 'border-border bg-bg text-text',
                            ].join(' ')}
                          >
                            {op}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
