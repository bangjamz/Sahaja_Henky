import { useRef, useState } from 'react'
type Question = { pertanyaan: string; opsi: string[]; benar: number; penjelasan: string }
export type Lesson = {
  title: string
  summary: string
  body_html: string
  steps: string[]
  quiz: Question[]
  updated_at: string | null
}

export function safeBody(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  for (const tag of Array.from(doc.body.querySelectorAll('*'))) {
    if (!/^(P|BR|DIV|STRONG|B|I|EM|UL|OL|LI|H2|H3|BLOCKQUOTE|U|H4|SPAN|IMG)$/.test(tag.tagName)) {
      tag.replaceWith(...tag.childNodes)
      continue
    }
    const src = tag.getAttribute('src')
    for (const name of tag.getAttributeNames()) tag.removeAttribute(name)
    if (
      tag.tagName === 'IMG' &&
      src &&
      /^\/unggahan\/sesi-[a-z0-9-]+\.(png|jpe?g|webp)$/i.test(src)
    )
      tag.setAttribute('src', src)
  }
  return doc.body.innerHTML
}
export function Studio({
  lesson,
  save,
  busy,
}: {
  lesson: Lesson
  save: (d: Lesson) => void
  busy: boolean
}) {
  const [d, set] = useState(lesson),
    [index, select] = useState(0)
  const editor = useRef<HTMLDivElement>(null)
  const question = d.quiz[index]
  function update(changes: Partial<Question>) {
    set({ ...d, quiz: d.quiz.map((q, i) => (i === index ? { ...q, ...changes } : q)) })
  }
  function edit() {
    set({ ...d, body_html: safeBody(editor.current?.innerHTML ?? '') })
  }
  return (
    <form
      className="studio"
      onSubmit={(e) => {
        e.preventDefault()
        if (confirm('Terbitkan materi dan latihan ini untuk seluruh kelas?')) save(d)
      }}
    >
      <div>
        <h3>Sunting sesi</h3>
        <p>
          Perubahan berlaku untuk semua kelas. Soal latihan terpisah dari instrumen penelitian yang
          dikunci.
        </p>
        <label>
          Judul
          <input
            required
            minLength={3}
            maxLength={160}
            value={d.title}
            onChange={(e) => set({ ...d, title: e.target.value })}
          />
        </label>
        <label>
          Tujuan
          <textarea
            required
            value={d.summary}
            onChange={(e) => set({ ...d, summary: e.target.value })}
          />
        </label>
        <div className="actions">
          {[
            ['Tebal', 'bold'],
            ['Miring', 'italic'],
            ['Daftar', 'insertUnorderedList'],
            ['Urungkan', 'undo'],
          ].map(([text, cmd]) => (
            <button
              key={cmd}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                editor.current?.focus()
                if (cmd) document.execCommand(cmd)
                edit()
              }}
            >
              {text}
            </button>
          ))}
        </div>
        <div
          ref={editor}
          role="textbox"
          tabIndex={0}
          aria-label="Isi materi"
          className="reading"
          contentEditable
          onDrop={(e) => e.preventDefault()}
          onPaste={(e) => {
            e.preventDefault()
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
          }}
          onInput={edit}
          dangerouslySetInnerHTML={{ __html: safeBody(lesson.body_html) }}
        />
        <details>
          <summary>Langkah pembelajaran</summary>
          {d.steps.map((step, i) => (
            <label key={i}>
              Langkah {i + 1}
              <textarea
                required
                maxLength={250}
                value={step}
                onChange={(e) =>
                  set({ ...d, steps: d.steps.map((v, j) => (i === j ? e.target.value : v)) })
                }
              />
            </label>
          ))}
        </details>
        {question && (
          <>
            <label>
              Soal latihan
              <select value={index} onChange={(e) => select(+e.target.value)}>
                {d.quiz.map((_, i) => (
                  <option key={i} value={i}>
                    Soal {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Pertanyaan
              <textarea
                required
                maxLength={400}
                value={question.pertanyaan}
                onChange={(e) => update({ pertanyaan: e.target.value })}
              />
            </label>
            {question.opsi.map((op, i) => (
              <label key={i}>
                Pilihan {i + 1}
                <input
                  required
                  maxLength={250}
                  value={op}
                  onChange={(e) =>
                    update({ opsi: question.opsi.map((v, j) => (i === j ? e.target.value : v)) })
                  }
                />
              </label>
            ))}
            <label>
              Jawaban benar
              <select value={question.benar} onChange={(e) => update({ benar: +e.target.value })}>
                {question.opsi.map((op, i) => (
                  <option key={i} value={i}>
                    {op}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Pembahasan
              <textarea
                required
                value={question.penjelasan}
                onChange={(e) => update({ penjelasan: e.target.value })}
              />
            </label>
          </>
        )}
        <button disabled={busy} className="primary">
          Simpan dan terbitkan
        </button>
      </div>
      <section className="preview">
        <small>PRATINJAU MATERI DAN KUNCI LATIHAN</small>
        <h2>{d.title}</h2>
        <strong>{d.summary}</strong>
        <div className="reading" dangerouslySetInnerHTML={{ __html: safeBody(d.body_html) }} />
        {question && (
          <>
            <h3>{question.pertanyaan}</h3>
            {question.opsi.map((v, i) => (
              <p key={i}>
                {i === question.benar ? '✓ ' : ''}
                {v}
              </p>
            ))}
            <small>{question.penjelasan}</small>
          </>
        )}
        <details>
          <summary>Langkah sesi</summary>
          {d.steps.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
        </details>
      </section>
    </form>
  )
}

type Path = { b: number; p: number }
export type Model = {
  jalur_a: Path
  jalur_b: Path
  efek_langsung_c_aksen: Path
  efek_total_c: Path
  efek_tidak_langsung: { b: number; boot_ci95_low: number; boot_ci95_high: number }
}
export function Diagram({ model, n, demo }: { model?: Model; n: number; demo: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const fmt = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 4 })
  const label = (l: string, x?: Path) =>
    x ? l + ' = ' + fmt(x.b) + '  ·  p ' + (x.p === 0 ? '< 0,0001' : '= ' + fmt(x.p)) : l
  const ab = model?.efek_tidak_langsung
  return (
    <article>
      <div className="flexrow">
        <h3>Model mediasi pengetahuan</h3>
        <button
          onClick={() => {
            if (!ref.current) return
            const a = document.createElement('a')
            a.href = URL.createObjectURL(
              new Blob([new XMLSerializer().serializeToString(ref.current)], {
                type: 'image/svg+xml',
              }),
            )
            a.download = (demo ? 'SIMULASI-' : '') + 'SAHAJA-model.svg'
            a.click()
            setTimeout(() => URL.revokeObjectURL(a.href), 5000)
          }}
        >
          Unduh SVG
        </button>
      </div>
      <div className="scroll">
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 820 350"
          style={{ minWidth: 660, width: '100%' }}
          fontFamily="Arial, sans-serif"
          textAnchor="middle"
          fill="#172342"
          role="img"
          aria-label="Jalur intervensi, pengetahuan dan sikap"
        >
          <rect width="820" height="350" fill="white" />
          <defs>
            <marker
              id="arrow14"
              viewBox="0 0 10 10"
              refX="10"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10Z" fill="#5035d0" />
            </marker>
          </defs>
          <text x="410" y="25">
            {demo ? 'SIMULASI · ' : ''}
            {model
              ? 'Model 4 · Kontrol skor awal'
              : 'Model konseptual · Koefisien belum diestimasi'}{' '}
            · n = {n}
          </text>
          {[
            [135, 219, 'X · Kelompok'],
            [410, 79, 'M · Pengetahuan'],
            [685, 219, 'Y · Sikap'],
          ].map(([x, y, t]) => (
            <g key={x}>
              <rect
                x={Number(x) - 101}
                y={Number(y) - 29}
                width="202"
                height="58"
                rx="14"
                fill="#efedff"
              />
              <text x={x} y={Number(y) + 6} fontWeight="bold">
                {t}
              </text>
            </g>
          ))}
          {['M160 188 L310 105', 'M510 105 L660 188', 'M236 219 H584'].map((d) => (
            <path key={d} d={d} stroke="#5035d0" strokeWidth="2" markerEnd="url(#arrow14)" />
          ))}
          <text x="135" y="112">
            {label('a', model?.jalur_a)}
          </text>
          <text x="685" y="112">
            {label('b', model?.jalur_b)}
          </text>
          <text x="410" y="205">
            {label('c′', model?.efek_langsung_c_aksen)}
          </text>
          <text x="410" y="280">
            {ab
              ? 'Efek tidak langsung a × b = ' +
                fmt(ab.b) +
                ' · IK 95% bootstrap [' +
                fmt(ab.boot_ci95_low) +
                ', ' +
                fmt(ab.boot_ci95_high) +
                ']'
              : 'a × b = efek tidak langsung · c′ = efek langsung'}
          </text>
          <text x="410" y="314">
            {model
              ? label('Efek total c', model.efek_total_c)
              : 'Data belum memadai untuk menguji jalur. Panah menunjukkan hipotesis.'}
          </text>
        </svg>
      </div>
    </article>
  )
}
