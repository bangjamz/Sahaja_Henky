import { Diagram, Studio, safeBody, type Lesson, type Model } from './Studio'
import { Settings, ShieldCheck, Ellipsis, X, Home } from 'lucide-react'
import { ambilProfilStaf } from '../auth/authStore'
import { useRef, useEffect, useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MonitorPlay,
  RefreshCw,
  UserRoundCheck,
  Users,
} from 'lucide-react'
import { headerAuthStaf } from '../auth/authStore'
import './ruang.css'

type Kid = {
  id: number
  code: string
  ready: boolean
  verified: boolean
  parent: boolean
  assent: boolean
  forms: string[]
  completed: number[]
  attended: number[]
  sus: boolean
  response: boolean
}
type Group = {
  name: string
  school: string
  id: number
  title: string
  program: number
  research: boolean
  verify: boolean
  arm: string
  stage: string | null
  steps: string[]
  students: Kid[]
  records: {
    session: number
    kind: string
    pct: number | null
    values: { notes?: string[]; present?: number[]; catatan?: string }
  }[]
}
type Data = { classes: Group[]; name: string; check: string[][] }
type Mean = { mean: number | null; sd: number | null; n: number }
type Stats = {
  paired: {
    group: string
    measure: string
    allocated: number
    n: number
    pre: Mean
    post: Mean
    delta: Mean
  }[]
  alur_partisipan: { lengkap_pre_post: number; dialokasikan: number; memenuhi_per_protocol: number }
  evaluasi_utama: { catatan?: string; status?: string; h3_mediasi_process_model4?: Model }
  kepraktisan_dan_usability: {
    by_phase: { pilot: Mean; posttest: Mean }
    keterbacaan_l10: Mean
    angket_respon_l12: Mean
  }
  uji_coba_instrumen: {
    pengetahuan_stdkq: { kr20: number | null }
    sikap_pencegahan: { cronbach_alpha: number | null }
  }
  validasi_ahli: { validasi_isi_l09: { s_cvi_ave: number | null } }
  keterlaksanaan: { tuntas_minimal_6_sesi: number }
}

type Invite = {
  id: number
  validator_code: string
  instrument_code: string
  closed: boolean
  status: string
}
const demo = 'demoSahaja' in window
const role = location.pathname.endsWith('fasilitator') ? 'fasilitator' : 'peneliti'
const stages: Record<string, string> = {
  analysis: 'Survei kebutuhan',
  pilot: 'Uji instrumen',
  pretest: 'Pengukuran awal',
  posttest: 'Pengukuran akhir',
  belajar: 'Pembelajaran',
  sus: 'Pengalaman pengguna',
  L10: 'Keterbacaan',
  L12: 'Respons siswa',
  closed: 'Ditutup',
}
const arms: Record<string, string> = {
  experiment: 'Intervensi',
  control: 'Kontrol',
  pilot: 'Uji coba',
  survey: 'Survei',
}
const sections = [
  'Ringkasan',
  'Peserta',
  'Pertemuan',
  'Materi',
  'Penilaian pakar',
  'Analisis',
  'Administrasi',
  'Pengaturan',
]
const icons = [
  LayoutDashboard,
  Users,
  ClipboardList,
  BookOpen,
  UserRoundCheck,
  BarChart3,
  ShieldCheck,
  Settings,
]
const num = (v: number | null | undefined) =>
  v == null
    ? '—'
    : v.toLocaleString('id-ID', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
async function request(path: string, body?: unknown, method?: string) {
  const h = headerAuthStaf()
  if (demo) h.Authorization = 'Bearer sim-' + role
  const r = await fetch('/api/' + path, {
    method: method ?? (body ? 'POST' : 'GET'),
    headers: h,
    cache: 'no-store',
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!r.ok)
    throw Error(
      r.status === 403
        ? 'Akses dibatasi untuk peran atau tahap ini.'
        : r.status === 409
          ? 'Tahap sudah berubah atau catatan telah dikunci. Muat ulang.'
          : r.status === 422
            ? 'Periksa kembali kelengkapan isian.'
            : 'Permintaan belum berhasil. Periksa koneksi dan akses akun.',
    )
  return r
}
const get = async (path: string, body?: unknown) => (await request(path, body)).json()
const submitted = (s: Kid, t: string | null) =>
  t === 'belajar'
    ? s.completed.length > 0
    : t === 'sus'
      ? s.sus
      : t === 'L10' || t === 'L12'
        ? s.response
        : t === 'closed'
          ? true
          : s.forms.includes(t ?? '')
export function Ruang() {
  const [data, D] = useState<Data>(),
    [sel, S] = useState(Number(new URLSearchParams(location.search).get('kelas'))),
    [view, V] = useState(location.hash === '#analisis' ? 5 : 0),
    [notice, N] = useState(''),
    [busy, B] = useState(false),
    [stats, A] = useState<Stats>(),
    [session, T] = useState(1),
    [lessons, L] = useState<Lesson[]>([]),
    [links, I] = useState<Invite[]>([]),
    [link, U] = useState(''),
    [collapsed, C] = useState(() => localStorage.getItem('sahaja.compact') === '1')
  const [query, Q] = useState(''),
    [kid, K] = useState<Kid>(),
    [code, pin] = useState(''),
    [editing, E] = useState(false)
  const [compact, setCompact] = useState(() => localStorage.getItem('sahaja.compact') === '1')
  const sheet = useRef<HTMLDialogElement>(null)
  const generation = useRef(0)
  const profile = ambilProfilStaf()
  const admin = profile?.is_super_admin || profile?.roles.some((r) => r.role === 'program_admin')
  function resetPanel() {
    generation.current++
    K(undefined)
    pin('')
    Q('')
    E(false)
    P(false)
  }
  const [projector, P] = useState(false)
  async function run(work: () => Promise<void>) {
    N('')
    B(true)
    try {
      await work()
    } catch (e) {
      N(e instanceof Error ? e.message : 'Periksa koneksi.')
    } finally {
      B(false)
    }
  }
  async function reload() {
    D(await get('staf/ruang'))
  }
  useEffect(() => {
    let active = true
    get('staf/ruang')
      .then((x: Data) => {
        if (active) D(x)
      })
      .catch((e: Error) => {
        if (active) N(e.message)
      })
    return () => {
      active = false
    }
  }, [])
  useEffect(() => {
    function update() {
      if (document.visibilityState === 'visible') void run(reload)
    }
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  const cls =
      data?.classes.find((x) => x.id === sel) ??
      (demo && location.hash === '#analisis'
        ? data?.classes.find((x) => x.title.includes('Data lengkap'))
        : undefined) ??
      data?.classes[0],
    base = 'penelitian/' + cls?.program + '/'
  const staff = cls?.research === true
  async function refresh() {
    await reload()
    if (view === 5) A(undefined)
    if (view === 4 && staff) I((await get(base + 'ringkasan')).data.validasi_ahli.rincian)
    if (view === 3) L((await get('konten/sesi')).sesi)
  }
  useEffect(() => {
    if (!cls?.id) return
    let active = true
    async function fetchTab() {
      const path = view === 4 && staff ? base + 'ringkasan' : view === 3 ? 'konten/sesi' : ''
      if (!path) return
      try {
        const x = await get(path)
        if (!active) return

        if (view === 4) I(x.data.validasi_ahli.rincian)
        if (view === 3) L(x.sesi)
      } catch (e) {
        if (active) N(e instanceof Error ? e.message : 'Gagal memuat data.')
      }
    }
    void fetchTab()
    return () => {
      active = false
    }
  }, [view, cls?.id, staff, base])
  if (!data || !cls)
    return (
      <div className="rd">
        <main>
          <h1>Ruang pendamping</h1>
          <p>{notice || 'Membuka kelas…'}</p>
          {notice && <a href={import.meta.env.BASE_URL + 'masuk'}>Masuk dengan akun staf</a>}
        </main>
      </div>
    )
  const k = cls,
    programs = data.classes.filter((x, i, a) => a.findIndex((g) => g.program === x.program) === i),
    classes = data.classes.filter((x) => x.program === k.program)
  const mainTabs = staff ? [0, 1, 5] : [0, 2, 3]
  const extras = sections
    .map((_, i) => i)
    .filter((i) => !mainTabs.includes(i) && (staff || i < 4 || i === 7))
  const tabLabels = ['Beranda', 'Peserta', 'Sesi', 'Materi', '', 'Analisis']
  const students = k.students,
    ready = students.filter((s) => s.ready),
    stage = k.stage,
    idx = stage ? k.steps.indexOf(stage) : -1,
    next = k.steps[idx + 1],
    count = students.filter((s) => submitted(s, stage)).length
  const obs = staff ? (k.arm === 'pilot' ? 'L10' : 'L13') : 'L14',
    record = k.records.find((x) => x.kind === obs && x.session === session)
  const filtered = students.filter((s) => s.code.toLowerCase().includes(query.trim().toLowerCase()))
  const lesson = lessons[session - 1]
  function change(id: number) {
    resetPanel()
    S(id)
    A(undefined)
    U('')
    I([])
    T(1)
    N('')
    V(0)
    window.history.replaceState(null, '', '?kelas=' + id)
  }
  function nav(i: number) {
    sheet.current?.close()
    if (i !== view) {
      resetPanel()
      A(undefined)
    }
    V(i)
    N('')
    P(false)
    window.scrollTo(0, 0)
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    await run(async () => {
      await get('staf/observasi/' + k.id, {
        kind: obs,
        session,
        date: f.get('date'),
        present: f.getAll('present').map(Number),
        notes: f.getAll('note'),
        ...(staff ? { checks: data?.check.map((_, i) => Number(f.get('q' + i))) } : {}),
      })
      await reload()
      N('Catatan tersimpan dan terkunci.')
    })
  }
  async function advance() {
    if (
      !next ||
      !confirm(
        'Buka ' +
          stages[next] +
          ' untuk ' +
          k.school +
          ' ' +
          k.name +
          '? Tahap sebelumnya ditutup untuk seluruh kelas. Draf yang belum dikirim tidak dapat dilanjutkan.',
      )
    )
      return
    await run(async () => {
      await get('staf/tahap/' + k.id, { previous: stage, stage: next })
      await reload()
      N('Tahap kelas diperbarui.')
    })
  }
  const sessionPicker = (
    <div className="sessions">
      {Array.from({ length: 8 }, (_, i) => (
        <button
          type="button"
          key={i}
          className={i + 1 === session ? 'chosen' : ''}
          onClick={() => T(i + 1)}
        >
          {i + 1}
          {k.records.some((x) => x.session === i + 1 && x.kind === obs) && <Check size={13} />}
        </button>
      ))}
    </div>
  )
  const studentLink = demo && stage !== 'closed' && (
    <a className="pill" href={'/siswa/' + k.arm} target="_blank" rel="noreferrer">
      <GraduationCap size={18} />
      Coba sebagai siswa
    </a>
  )
  const openGate = staff && next && (
    <button
      disabled={busy || (demo && stage !== null && count === 0)}
      className="primary"
      onClick={() => void advance()}
    >
      {next === 'closed' ? 'Tutup kegiatan' : 'Buka ' + stages[next]?.toLowerCase()}{' '}
      <ArrowRight size={16} />
    </button>
  )
  return (
    <div className={'rd ' + (collapsed ? 'compact' : '')}>
      <nav className="phone-tabs" aria-label="Navigasi pendamping">
        {mainTabs.map((i) => {
          const Icon = i === 0 ? Home : (icons[i] ?? Activity)
          return (
            <button key={i} aria-current={view === i ? 'page' : undefined} onClick={() => nav(i)}>
              <span>
                <Icon size={22} aria-hidden />
              </span>
              {tabLabels[i]}
            </button>
          )
        })}
        <button
          aria-haspopup="dialog"
          aria-current={extras.includes(view) ? 'page' : undefined}
          onClick={() => sheet.current?.showModal()}
        >
          <span>
            <Ellipsis size={24} aria-hidden />
          </span>
          Lainnya
        </button>
      </nav>
      <dialog
        className="phone-sheet"
        aria-labelledby="more-title"
        ref={sheet}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) sheet.current?.close()
        }}
      >
        <section>
          <div className="flexrow">
            <h2 id="more-title">Lainnya</h2>
            <button onClick={() => sheet.current?.close()} aria-label="Tutup menu">
              <X size={21} />
            </button>
          </div>
          {extras.map((i) => {
            const Icon = icons[i] ?? Activity
            return (
              <button
                className="option"
                key={i}
                aria-current={view === i ? 'page' : undefined}
                onClick={() => nav(i)}
              >
                <Icon size={21} />
                {sections[i]}
                {view === i && <Check size={18} />}
              </button>
            )
          })}
        </section>
      </dialog>
      <aside>
        <div className="logo">
          <svg
            width="32"
            height="32"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
          >
            <path d="M49 85C28 84 10 66 10 37C32 38 50 55 50 85ZM50 85C51 55 69 38 90 37C90 66 72 84 50 85ZM50 14C34 14 34 38 50 38C66 38 66 14 50 14Z" />
          </svg>
          <strong>sahaja</strong>
        </div>
        <small>{staff ? 'Peneliti' : 'Fasilitator'}</small>
        <nav>
          {sections.map((t, i) => {
            const Icon = icons[i] ?? Activity
            return !staff && i >= 4 && i !== 7 ? null : (
              <button
                key={i}
                title={t}
                className={view === i ? 'chosen' : ''}
                onClick={() => nav(i)}
              >
                <Icon size={19} />
                <span>{t}</span>
              </button>
            )
          })}
        </nav>
        <div className="foot">
          <strong>{data.name}</strong>
          <small>
            {staff ? 'Peneliti' : 'Fasilitator'} · {classes.length} kelas
          </small>
        </div>
      </aside>
      <main>
        <header>
          <button aria-label="Menu" onClick={() => C(!collapsed)}>
            <Menu size={19} />
          </button>
          <strong>Ruang pendamping</strong>
          {demo && (
            <>
              <em>SIMULASI</em>
              <a href={staff ? '/fasilitator' : '/peneliti'}>
                {staff ? 'Fasilitator' : 'Peneliti'} ↗
              </a>
            </>
          )}
          <button
            title="Muat ulang"
            aria-label="Muat ulang"
            disabled={busy}
            onClick={() => void run(refresh)}
          >
            <RefreshCw size={17} />
          </button>
        </header>
        <div className="inner">
          <div className="flexrow">
            <h1>{sections[view]}</h1>
            <div className="actions">
              <select
                aria-label="Program"
                value={k.program}
                onChange={(e) =>
                  change(programs.find((x) => x.program === Number(e.target.value))?.id ?? k.id)
                }
              >
                {programs.map((x) => (
                  <option key={x.program} value={x.program}>
                    {x.title.replace('[SIMULASI] ', '')}
                  </option>
                ))}
              </select>
              {view < 4 && (
                <select aria-label="Kelas" value={k.id} onChange={(e) => change(+e.target.value)}>
                  {classes.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.school} · {x.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
          {notice && (
            <p role="alert" className="notice">
              {notice}
            </p>
          )}
          {busy && <p role="status">Memuat data…</p>}
          {view === 0 && (
            <>
              <section className="hero">
                <div>
                  <div className="eyebrow">
                    {arms[k.arm]} / {k.school} · {k.name}
                  </div>
                  <h2>{stage ? stages[stage] : 'Persiapan kelas'}</h2>
                  <p>
                    {stage === 'closed'
                      ? 'Kegiatan kelas selesai. Rekap sudah tersedia.'
                      : stage === 'belajar'
                        ? 'Gunakan materi yang sama di layar kelas. Catat kehadiran dan kegiatan setelah sesi.'
                        : staff
                          ? 'Periksa isian yang masuk sebelum berpindah tahap.'
                          : 'Dampingi siswa secara pribadi tanpa melihat jawaban mereka.'}
                  </p>
                  <div className="actions">
                    {stage === 'closed' && staff ? (
                      <button onClick={() => nav(5)}>
                        Lihat hasil analisis <ArrowRight size={17} />
                      </button>
                    ) : (
                      studentLink
                    )}
                    {stage === 'belajar' && <button onClick={() => nav(2)}>Catat pertemuan</button>}
                    {openGate}
                  </div>
                </div>
                <div
                  className="ring"
                  style={{
                    background:
                      'conic-gradient(#ccfa77 ' +
                      (students.length
                        ? (100 * (stage === 'closed' || !staff ? ready.length : count)) /
                          students.length
                        : 0) +
                      '%,#ffffff35 0)',
                  }}
                >
                  <div>
                    <strong>
                      {stage === 'closed' || !staff ? ready.length : count} / {students.length}
                    </strong>
                    <span>{stage === 'closed' || !staff ? 'Siap' : 'Masuk'}</span>
                  </div>
                </div>
              </section>
              <div className="metrics">
                {[
                  ['Peserta', students.length],
                  ['Izin terverifikasi', students.filter((x) => x.verified).length],
                  ['Bersedia', students.filter((x) => x.assent).length],
                  ['Sesi tercatat', k.records.filter((x) => x.kind === obs).length],
                ].map(([label, v]) => (
                  <article key={label}>
                    <small>{label}</small>
                    <b>{v}</b>
                  </article>
                ))}
              </div>
              <div className="columns">
                <article>
                  <h3>Tahap kelas</h3>
                  {k.steps.map((t, i) => (
                    <div key={t} className={'step ' + (idx === i ? 'now' : '')}>
                      <span>{i < idx ? <CheckCircle2 size={19} /> : i + 1}</span>
                      <strong>{stages[t]}</strong>
                      <small>{idx === i ? 'Saat ini' : idx > i ? 'Selesai' : 'Berikutnya'}</small>
                    </div>
                  ))}
                </article>
                <article>
                  <h3>{demo ? 'Coba alurnya' : 'Panduan kelas'}</h3>
                  {demo ? (
                    <>
                      <p>
                        Gunakan program <b>Latihan dari awal</b>. Buka siswa dan pilih isian
                        simulasi. Tinjau lalu kirim. Kembali ke sini dan tekan muat ulang.
                      </p>
                      <p>
                        Peneliti membuka tahap berikutnya per kelas. Saat pembelajaran, gunakan akun
                        fasilitator untuk mencatat sesi.
                      </p>
                      <p>
                        Pilih <b>Data lengkap</b> untuk melihat rekap delapan sesi serta hasil dua
                        sekolah.
                      </p>
                      {staff && (
                        <button
                          className="soft"
                          onClick={() => {
                            const x = programs.find((y) => y.title.includes('Data lengkap'))
                            if (x) {
                              change(x.id)
                              V(5)
                            }
                          }}
                        >
                          Analisis data lengkap <BarChart3 size={17} />
                        </button>
                      )}
                    </>
                  ) : (
                    <p>
                      Periksa izin dan kesediaan siswa, jadwal, serta petugas BK sebelum membuka
                      kegiatan.
                    </p>
                  )}
                </article>
              </div>
            </>
          )}
          {view === 1 && (
            <article>
              <h3>Daftar peserta · {k.name}</h3>
              <label>
                Cari kode peserta
                <input
                  type="search"
                  value={query}
                  placeholder="Ketik sebagian kode"
                  onChange={(e) => {
                    Q(e.target.value)
                    K(undefined)
                    pin('')
                  }}
                />
              </label>
              <small>
                {filtered.length} dari {students.length} peserta
              </small>
              {kid && (
                <section key={kid.id} className="preview">
                  <div className="flexrow">
                    <h3>
                      {kid.code} · {k.name}
                    </h3>
                    <button
                      onClick={() => {
                        K(undefined)
                        pin('')
                      }}
                    >
                      Tutup
                    </button>
                  </div>
                  <p>
                    Hadir {kid.attended.length} sesi · Selesai {kid.completed.length} sesi ·{' '}
                    {kid.ready ? 'Aktif' : 'Periksa persetujuan dan aktivasi'}
                  </p>
                  {k.verify && (
                    <>
                      <details>
                        <summary>Koreksi nama asli</summary>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            const form = e.currentTarget
                            const name = new FormData(form).get('name')
                            void run(async () => {
                              await get('staf/siswa/' + kid.id + '/identitas', {
                                name,
                                confirmed: true,
                              })
                              form.reset()
                              N('Nama disimpan terpisah. Kode dan jawaban peserta tetap sama.')
                            })
                          }}
                        >
                          <label>
                            Nama sesuai dokumen wali
                            <input
                              required
                              name="name"
                              minLength={2}
                              maxLength={120}
                              autoComplete="off"
                            />
                          </label>
                          <label>
                            <input type="checkbox" required /> Saya sudah mencocokkan dokumen dengan
                            kode peserta.
                          </label>
                          <button disabled={busy}>Simpan koreksi</button>
                        </form>
                      </details>
                      <button
                        disabled={busy}
                        onClick={() => {
                          if (
                            confirm(
                              'Keluar dari semua perangkat siswa dan terbitkan kode aktivasi baru?',
                            )
                          ) {
                            const id = ++generation.current
                            pin('')
                            void run(async () => {
                              const x = await get('staf/siswa/' + kid.id + '/reset-pin', {})
                              if (id === generation.current) pin(x.kode_aktivasi_baru)
                            })
                          }
                        }}
                      >
                        Atur ulang PIN
                      </button>
                      {code && (
                        <p role="status">
                          Kode aktivasi untuk {kid.code} <b>{code}</b>. Berlaku tujuh hari.
                          Sampaikan secara pribadi setelah verifikasi.
                        </p>
                      )}
                    </>
                  )}
                </section>
              )}
              <p>
                Gunakan kode peserta. Keputusan partisipasi hanya dicatat berdasarkan konfirmasi
                yang diterima.
              </p>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Izin wali</th>
                      <th>Kesediaan</th>
                      <th>Sesi selesai</th>
                      {staff && <th>Isian</th>}
                      {k.verify && <th>Keputusan</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <button
                            disabled={busy}
                            onClick={() => {
                              generation.current++
                              K(s)
                              pin('')
                              window.scrollTo(0, 0)
                            }}
                          >
                            {s.code}
                          </button>
                        </td>
                        <td>{s.verified ? 'Diperiksa' : s.parent ? 'Perlu diperiksa' : 'Belum'}</td>
                        <td>{s.assent ? 'Bersedia' : 'Menunggu'}</td>
                        <td>{s.completed.length}</td>
                        {staff && (
                          <td>
                            {[
                              ...s.forms.map((t) => stages[t]),
                              s.sus ? 'SUS' : '',
                              s.response ? 'Tanggapan' : '',
                            ]
                              .filter(Boolean)
                              .join(', ') || 'Belum ada'}
                          </td>
                        )}
                        {k.verify && (
                          <td>
                            <button
                              onClick={() => {
                                if (
                                  confirm(
                                    s.verified
                                      ? 'Catat penarikan dan hentikan akses peserta ini?'
                                      : 'Bukti izin wali asli sudah diperiksa?',
                                  )
                                )
                                  void run(async () => {
                                    await get('staf/keputusan/' + s.id, {
                                      choice: s.verified ? 'withdraw' : 'verify',
                                    })
                                    await reload()
                                  })
                              }}
                            >
                              {s.verified ? 'Catat penarikan' : 'Verifikasi izin'}
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          )}
          {view === 2 && (
            <article>
              <h3>
                {obs === 'L10'
                  ? 'L10 · Catatan pengamat'
                  : staff
                    ? 'L13 · Observasi sesi'
                    : 'L14 · Catatan fasilitator'}
              </h3>
              <p>
                {obs === 'L10'
                  ? 'Amati satu sesi uji coba. Catat waktu, bagian yang sulit dipahami dan kendala teknis.'
                  : obs === 'L13'
                    ? 'Saat mengamati kelas intervensi, pilih sesi, catat kehadiran dan tandai Ya atau Tidak untuk 12 kegiatan yang benar-benar terlaksana. Hasilnya menunjukkan persentase pelaksanaan sesi.'
                    : 'Setelah mengajar, pilih sesi, tandai siswa yang hadir dan catat pelaksanaan serta kendala kelas.'}{' '}
                Periksa sebelum menyimpan. Catatan akan dikunci.
              </p>
              {obs === 'L13' && stage !== 'belajar' && (
                <details>
                  <summary>Lihat 12 butir observasi</summary>
                  {data.check.map(([id, t]) => (
                    <p key={id}>
                      {id}. {t}
                    </p>
                  ))}
                </details>
              )}
              {sessionPicker}
              {record ? (
                <>
                  <p>
                    Catatan terkunci · {record.values.present?.length ?? 0} hadir{' '}
                    {record.pct != null ? ' · ' + num(record.pct) + '% terlaksana' : ''}
                  </p>
                  {record.values.notes?.map((x, i) => (
                    <p key={i}>{x}</p>
                  ))}
                  {record.values.catatan}
                </>
              ) : obs === 'L10' && stage === 'L10' ? (
                <form
                  key={k.id + '-' + session}
                  onSubmit={(e) => {
                    e.preventDefault()
                    const notes = new FormData(e.currentTarget).getAll('note')
                    void run(async () => {
                      await get('staf/keterbacaan/' + k.id, { session, notes })
                      await reload()
                      N('Catatan keterbacaan tersimpan.')
                    })
                  }}
                >
                  <label>
                    Waktu menyelesaikan satu sesi (menit)
                    <input required name="note" type="number" min="0" max="240" />
                  </label>
                  <label>
                    Bagian yang perlu dijelaskan kembali
                    <input name="note" maxLength={500} />
                  </label>
                  <label>
                    Galat teknis yang muncul
                    <input name="note" maxLength={500} />
                  </label>
                  <button disabled={busy} className="primary">
                    Simpan catatan pengamat
                  </button>
                </form>
              ) : stage !== 'belajar' || k.arm !== 'experiment' ? (
                <p>
                  {obs === 'L10'
                    ? 'Tersedia pada tahap keterbacaan kelas uji coba.'
                    : 'Catatan tersedia saat peneliti membuka pembelajaran kelas intervensi.'}
                </p>
              ) : (
                <form key={k.id + '-' + session} onSubmit={(e) => void save(e)}>
                  <label>
                    Tanggal sesi
                    <input
                      type="date"
                      name="date"
                      required
                      defaultValue={new Date().toLocaleDateString('sv-SE')}
                    />
                  </label>
                  <h4>Peserta hadir</h4>
                  <div className="actions">
                    {ready.map((x) => (
                      <label key={x.id}>
                        <input type="checkbox" name="present" value={x.id} /> {x.code}
                      </label>
                    ))}
                  </div>
                  {staff &&
                    data.check.map(([id, t], i) => (
                      <div className="step" key={id}>
                        <strong>
                          {id}. {t}
                        </strong>
                        {['Ya', 'Tidak'].map((v, j) => (
                          <label key={v}>
                            <input name={'q' + i} type="radio" value={1 - j} required /> {v}
                          </label>
                        ))}
                      </div>
                    ))}
                  {(staff
                    ? [
                        'Keaktifan siswa (rendah, sedang, tinggi)',
                        'Kendala teknis',
                        'Tindak lanjut melalui L15 jika perlu, tanpa rincian pribadi',
                      ]
                    : [
                        'Jumlah kiriman yang dimoderasi',
                        'Kendala dan tindak lanjut',
                        'Bagian yang paling diterima',
                        'Bagian yang sulit dan alasannya',
                        'Saran penyempurnaan',
                      ]
                  ).map((n, i) => (
                    <label key={i}>
                      {n}
                      <input name="note" maxLength={500} placeholder="Tanpa data pribadi" />
                    </label>
                  ))}
                  <button disabled={busy} className="primary">
                    Simpan dan kunci sesi
                  </button>
                </form>
              )}
            </article>
          )}
          {view === 3 && (
            <article className={projector ? 'projector' : ''}>
              <div className="flexrow">
                <h3>Materi kelas</h3>
                <button onClick={() => P(!projector)}>
                  <MonitorPlay size={18} />
                  {projector ? 'Keluar' : 'Layar kelas'}
                </button>
              </div>
              {sessionPicker}
              {staff && !projector && lesson && (
                <button onClick={() => E(!editing)}>
                  {editing ? 'Tutup editor' : 'Sunting materi dan soal'}
                </button>
              )}
              {staff && editing && !projector && lesson && (
                <Studio
                  key={session + '-' + lesson.updated_at}
                  lesson={lesson}
                  busy={busy}
                  save={(d) =>
                    void run(async () => {
                      await request('staf/konten/sesi/' + session, d, 'PUT')
                      await refresh()
                      E(false)
                      N('Materi dan latihan sudah diterbitkan.')
                    })
                  }
                />
              )}
              {lesson && (!editing || projector) && (
                <>
                  <h2>{lesson.title}</h2>
                  <p>{lesson.summary}</p>
                  <div
                    className="reading"
                    dangerouslySetInnerHTML={{ __html: safeBody(lesson.body_html) }}
                  />
                  <h3>Latihan</h3>
                  <p>{lesson.steps[2]}</p>
                  <h3>Diskusi</h3>
                  <p>{lesson.steps[3]}</p>
                </>
              )}
              {staff && !demo && (
                <a href={import.meta.env.BASE_URL + 'kelola/konten'}>Editor lanjutan dan gambar</a>
              )}
            </article>
          )}
          {view === 4 && staff && (
            <article>
              <h3>Undangan pribadi</h3>
              <p>
                Berikan bahan penilaian dan lembar persetujuan secara terpisah. Tautan berlaku 14
                hari untuk satu pengiriman.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const body = Object.fromEntries(new FormData(e.currentTarget))
                  void run(async () => {
                    const res = await get(base + 'validasi-ahli', body)
                    U(location.origin + import.meta.env.BASE_URL + 'ahli.html#' + res.data.token)
                    await refresh()
                  })
                }}
              >
                <div className="actions">
                  <input required name="validator_code" placeholder="Kode pakar" maxLength={30} />
                  <input required name="expertise" placeholder="Bidang keahlian" />
                  <select name="instrument_code">
                    <option value="L07">L07 · Materi</option>
                    <option value="L08">L08 · Media</option>
                    <option value="L09">L09 · Instrumen</option>
                  </select>
                  <button disabled={busy} className="primary">
                    Buat tautan
                  </button>
                </div>
              </form>
              {link && (
                <div className="notice">
                  <a href={link} target="_blank" rel="noreferrer">
                    Buka lembar penilaian ↗
                  </a>
                  <button
                    onClick={() =>
                      void run(async () => {
                        await navigator.clipboard.writeText(link)
                        N('Tautan disalin.')
                      })
                    }
                  >
                    Salin tautan
                  </button>
                </div>
              )}
              {links.map((x) => (
                <div key={x.id} className="step">
                  <strong>
                    {x.validator_code} · {x.instrument_code}
                  </strong>
                  {x.status === 'submitted' ? (
                    'Diterima'
                  ) : x.closed ? (
                    'Ditutup'
                  ) : (
                    <button
                      onClick={() =>
                        void run(async () => {
                          await get('staf/cabut/' + x.id, {})
                          U('')
                          await refresh()
                        })
                      }
                    >
                      Cabut tautan
                    </button>
                  )}
                </div>
              ))}
            </article>
          )}
          {view === 6 && staff && (
            <article>
              <h3>Administrasi kelas</h3>
              <p>
                {k.school} · {k.name} · {students.length} peserta
              </p>
              <button onClick={() => nav(1)}>Kelola peserta</button>{' '}
              <button onClick={() => nav(4)}>Undangan pakar</button>
              <h3>Hak akses</h3>
              <p>
                {k.verify
                  ? 'Akun ini dapat memeriksa izin, memperbaiki nama dan mengatur ulang PIN.'
                  : 'Identitas dan PIN memerlukan peran peneliti dengan izin data pribadi.'}
              </p>
              {demo ? (
                <p>
                  Simulasi menggunakan akun rekaan. Pengelolaan akun staf dan impor peserta tersedia
                  pada instalasi dengan autentikasi.
                </p>
              ) : (
                <div className="actions">
                  {k.verify && (
                    <a href={import.meta.env.BASE_URL + 'kelola/siswa'}>Impor peserta</a>
                  )}
                  {admin && (
                    <a href={import.meta.env.BASE_URL + 'kelola/pengguna'}>Kelola akun staf</a>
                  )}
                </div>
              )}
            </article>
          )}
          {view === 7 && (
            <article>
              <h3>Pengaturan tampilan</h3>
              <label>
                <input
                  type="checkbox"
                  checked={compact}
                  onChange={(e) => {
                    const on = e.target.checked
                    setCompact(on)
                    C(on)
                    localStorage.setItem('sahaja.compact', on ? '1' : '0')
                  }}
                />{' '}
                Ringkas menu samping saat membuka dasbor di komputer ini
              </label>
              <h3>Akun</h3>
              <p>
                {data.name} · {staff ? 'Peneliti' : 'Fasilitator'}
              </p>
              {!demo && <a href={import.meta.env.BASE_URL + 'akun'}>Pengaturan akun</a>}
            </article>
          )}
          {view === 5 && staff && (
            <>
              <div className="flexrow">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => {
                    const id = ++generation.current
                    A(undefined)
                    void run(async () => {
                      const result = await get(base + 'statistik')
                      if (id === generation.current) A(result.data)
                    })
                  }}
                >
                  <BarChart3 size={18} />
                  {stats ? 'Hitung ulang' : 'Jalankan analisis'}
                </button>
                <button
                  disabled={busy || !stats}
                  onClick={() =>
                    void run(async () => {
                      const r = await request(base + 'ekspor/excel')
                      const a = document.createElement('a')
                      a.href = URL.createObjectURL(await r.blob())
                      a.download = (demo ? 'SIMULASI ' : '') + 'SAHAJA ' + k.program + '.xlsx'
                      a.click()
                      setTimeout(() => URL.revokeObjectURL(a.href), 10000)
                    })
                  }
                >
                  <Download size={17} /> Unduh Excel
                </button>
              </div>
              {!stats && !busy && (
                <p>
                  Tekan Jalankan analisis untuk menghitung hasil seluruh kelas pada program ini.
                </p>
              )}
              {stats && (
                <>
                  <Diagram
                    demo={demo}
                    n={stats.alur_partisipan.lengkap_pre_post}
                    model={
                      stats.evaluasi_utama.h3_mediasi_process_model4?.jalur_a
                        ? stats.evaluasi_utama.h3_mediasi_process_model4
                        : undefined
                    }
                  />
                  <div className="metrics">
                    {[
                      ['Dialokasikan', stats.alur_partisipan.dialokasikan],
                      ['Pasangan lengkap', stats.alur_partisipan.lengkap_pre_post],
                      ['Tuntas ≥ 6 sesi', stats.keterlaksanaan.tuntas_minimal_6_sesi],
                      [
                        'SUS intervensi',
                        num(stats.kepraktisan_dan_usability.by_phase.posttest.mean),
                      ],
                    ].map(([label, v]) => (
                      <article key={label}>
                        <small>{label}</small>
                        <b>{v}</b>
                      </article>
                    ))}
                  </div>
                  <article>
                    <div className="flexrow">
                      <h3>Perubahan skor per kelompok</h3>
                      <button
                        onClick={() =>
                          void run(async () => {
                            await navigator.clipboard.writeText(
                              (demo ? 'SIMULASI\n' : '') +
                                document.getElementById('hasil')?.innerText,
                            )
                            N('Tabel disalin.')
                          })
                        }
                      >
                        <Copy size={16} /> Salin tabel
                      </button>
                    </div>
                    <div className="scroll">
                      <table id="hasil">
                        <thead>
                          <tr>
                            <th>Luaran</th>
                            <th>Kelompok</th>
                            <th>n</th>
                            <th>Awal</th>
                            <th>Akhir</th>
                            <th>Perubahan</th>
                            <th>SD perubahan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.paired.map((x) => (
                            <tr key={x.group + x.measure}>
                              <td>{x.measure}</td>
                              <td>{x.group}</td>
                              <td>{x.n}</td>
                              <td>{num(x.pre.mean)}</td>
                              <td>{num(x.post.mean)}</td>
                              <td>
                                <strong>{num(x.delta.mean)}</strong>
                              </td>
                              <td>{x.n > 1 ? num(x.delta.sd) : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p>
                      Rerata dihitung dari pasangan lengkap untuk setiap luaran. Perubahan = akhir
                      dikurangi awal.
                    </p>
                    {stats.paired
                      .filter((x) => x.n > 0)
                      .map((x) => (
                        <div className="chart" key={x.group + x.measure}>
                          <strong>
                            {x.measure} · {x.group}
                          </strong>
                          {[x.pre.mean, x.post.mean].map((v, i) => (
                            <div key={i}>
                              <small>{i ? 'Akhir' : 'Awal'}</small>
                              <i
                                style={{
                                  width:
                                    ((v ?? 0) / (x.measure === 'Pengetahuan' ? 27 : 50)) * 76 + '%',
                                }}
                              />
                              {num(v)}
                            </div>
                          ))}
                        </div>
                      ))}
                    <p className="notice">
                      {stats.evaluasi_utama.catatan ??
                        (stats.evaluasi_utama.status === 'data_kurang'
                          ? 'Pasangan lengkap belum cukup untuk inferensi.'
                          : 'Periksa asumsi dan rancangan sebelum interpretasi.')}
                    </p>
                  </article>
                  <article>
                    <h3>
                      <FlaskConical size={20} /> Mutu instrumen dan pengalaman
                    </h3>
                    {[
                      ['KR-20 pengetahuan', stats.uji_coba_instrumen.pengetahuan_stdkq.kr20],
                      [
                        'Alfa Cronbach sikap',
                        stats.uji_coba_instrumen.sikap_pencegahan.cronbach_alpha,
                      ],
                      ['S-CVI/Ave', stats.validasi_ahli.validasi_isi_l09.s_cvi_ave],
                      [
                        'Keterbacaan L10 · skala 1–5',
                        stats.kepraktisan_dan_usability.keterbacaan_l10.mean,
                      ],
                      [
                        'SUS uji coba · skala 0–100',
                        stats.kepraktisan_dan_usability.by_phase.pilot.mean,
                      ],
                      [
                        'Respons L12 · skala 1–5',
                        stats.kepraktisan_dan_usability.angket_respon_l12.mean,
                      ],
                    ].map(([t, v]) => (
                      <div className="step" key={t}>
                        <strong>{t}</strong>
                        {num(typeof v === 'number' ? v : null)}
                      </div>
                    ))}
                  </article>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
