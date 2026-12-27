import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { RunRequest, RunResponse, Tensor2D } from '@tensorarium/core'
import { copy, type Language } from './content'
import './style.css'

const input: Tensor2D = {
  shape: [7, 7],
  data: Float32Array.from([
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ]),
}
const filters = [
  [-1, 0, 1, -1, 0, 1, -1, 0, 1],
  [-1, -1, -1, 0, 0, 0, 1, 1, 1],
  [0, -1, 0, -1, 5, -1, 0, -1, 0],
]
const kernels: Tensor2D[] = filters.map((values) => ({
  shape: [3, 3],
  data: Float32Array.from(values),
}))
const start = 16

function useResponse(kernel: Tensor2D) {
  const worker = useRef<Worker | null>(null)
  const latest = useRef(0)
  const [result, setResult] = useState<{ kernel: Tensor2D; response: RunResponse }>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const instance = new Worker(new URL('./compute.worker.ts', import.meta.url), { type: 'module' })
    worker.current = instance
    instance.onerror = () => setFailed(true)
    return () => instance.terminate()
  }, [])
  useEffect(() => {
    const id = ++latest.current
    const instance = worker.current!
    instance.onmessage = ({ data }: MessageEvent<RunResponse>) => {
      if (data.id === latest.current) setResult({ kernel, response: data })
    }
    instance.postMessage({ id, input, op: { type: 'Conv2D', kernel } } satisfies RunRequest)
  }, [kernel])
  if (failed) return 'error'
  if (result?.kernel !== kernel) return 'loading'
  return 'output' in result.response ? result.response.output : 'error'
}

function Pixels({ row, col }: { row: number; col: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    input.data.forEach((v, i) => {
      const x = i % 7,
        y = Math.floor(i / 7)
      ctx.fillStyle = v ? '#c2b5ff' : '#253554'
      ctx.fillRect(x * 50 + 1, y * 50 + 1, 48, 48)
    })
  }, [])
  return (
    <div className="pixels">
      <canvas ref={ref} width={350} height={350} aria-hidden="true" />
      <div className="window" style={{ left: (col / 7) * 100 + '%', top: (row / 7) * 100 + '%' }} />
    </div>
  )
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: back ? 'rotate(180deg)' : undefined }}
    >
      <path d="M4 12h16m-6-6 6 6-6 6" />
    </svg>
  )
}
function App() {
  const [lang, setLang] = useState<Language>('zh')
  const [filter, setFilter] = useState(0)
  const [cell, setCell] = useState(start)
  const t = copy[lang]
  const row = Math.floor(cell / 5),
    col = cell % 5
  const kernel = kernels[filter]
  const response = useResponse(kernel)
  const output = typeof response === 'string' ? null : response.data
  const coords = (i: number) => '[' + Math.floor(i / 5) + ', ' + (i % 5) + ']'
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.title = t.title + ' | Tensorarium'
  }, [lang, t.title])
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="brand flex items-center gap-2">
            <svg
              aria-hidden="true"
              width="38"
              height="38"
              viewBox="0 0 40 40"
              fill="none"
              strokeWidth="3.5"
            >
              <ellipse
                cx="20"
                cy="20"
                rx="9"
                ry="18"
                transform="rotate(44 20 20)"
                stroke="#604fe5"
              />
              <ellipse
                cx="20"
                cy="20"
                rx="9"
                ry="18"
                transform="rotate(-44 20 20)"
                stroke="#0baa9e"
              />
              <circle cx="20" cy="20" r="4" fill="#604fe5" />
              <circle cx="32" cy="8" r="4" fill="#604fe5" />
            </svg>
            Tensorarium
          </div>
          <button className="language" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <ellipse cx="12" cy="12" rx="4" ry="10" />
              <path d="M2 12h20" />
            </svg>
            {t.language}
          </button>
        </div>
      </header>
      <main className="wrap">
        <section className="intro flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
          </div>
          <button
            className="reset"
            onClick={() => {
              setCell(start)
              setFilter(0)
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M3 10a9 9 0 1 1 1 7M3 4v6h6" />
            </svg>
            {t.reset}
          </button>
        </section>
        <section className="lab">
          <div className="toolbar flex flex-wrap items-center justify-between gap-3">
            <div className="filters flex">
              {t.filters.map((name, i) => (
                <button key={i} aria-pressed={i === filter} onClick={() => setFilter(i)}>
                  {name}
                </button>
              ))}
            </div>
            <div className="legend flex items-center gap-3">
              {t.negative}
              <span />
              {t.positive}
            </div>
          </div>
          <div className="diagram">
            <div className="layer">
              <h2>
                {t.input} <small>7 × 7</small>
              </h2>
              <Pixels row={row} col={col} />
            </div>
            <div className="op">⊙</div>
            <div className="layer">
              <h2>
                {t.kernel} <small>3 × 3</small>
              </h2>
              <div className="kernel">
                {filters[filter].map((x, i) => (
                  <span key={i} data-sign={Math.sign(x)}>
                    {x}
                  </span>
                ))}
              </div>
            </div>
            <div className="op">
              <Arrow />
            </div>
            <div className="layer">
              <h2>
                {t.output} <small>5 × 5</small>
              </h2>
              <div className="map">
                {output ? (
                  Array.from(output, (v, i) => (
                    <button
                      key={i}
                      aria-label={t.cell + ' ' + coords(i) + ' = ' + v}
                      aria-pressed={cell === i}
                      onClick={() => setCell(i)}
                      style={{
                        backgroundColor:
                          v === 0
                            ? '#253554'
                            : `color-mix(in srgb, ${v > 0 ? '#47e4c6' : '#ff8c81'} ${Math.min(92, Math.abs(v) * 30)}%, #253554)`,
                        color: Math.abs(v) >= 2 ? '#071831' : 'white',
                      }}
                    >
                      {v}
                    </button>
                  ))
                ) : (
                  <span role="status">{t[response === 'error' ? 'error' : 'loading']}</span>
                )}
              </div>
            </div>
          </div>
        </section>
        <section className="detail">
          <div className="flex items-center justify-between gap-2">
            <h2>
              {t.cell} <code>{coords(cell)}</code>
            </h2>
            <div className="flex gap-2">
              <button aria-label={t.prev} disabled={cell === 0} onClick={() => setCell(cell - 1)}>
                <Arrow back />
              </button>
              <button aria-label={t.next} disabled={cell === 24} onClick={() => setCell(cell + 1)}>
                <Arrow />
              </button>
            </div>
          </div>
          <p>{t.explain}</p>
          <div className="equation" aria-live="polite">
            {filters[filter].map((w, i) => {
              const pixel = input.data[(row + Math.floor(i / 3)) * 7 + col + (i % 3)]
              return (
                <span key={i}>
                  {i > 0 && <em>+</em>}
                  <b>{pixel}</b> × {w < 0 ? '(' + w + ')' : w}
                </span>
              )
            })}
            <strong>
              = <output>{output?.[cell] ?? '…'}</output>
            </strong>
          </div>
        </section>
        <footer>{t.note}</footer>
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
