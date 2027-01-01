import { useState, type ReactNode } from 'react'
import { names, type Activation } from './network'

const paths = {
  right: 'M9 5l7 7-7 7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M5 19 19 5M6 5h13v13',
  reset: 'M3 4v6h6 M3.4 10A9 9 0 1 1 5 18',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0m-2 5.5 5 5',
  play: 'M6 4l14 8-14 8z',
  pause: 'M8 5v14M16 5v14',
  close: 'M6 6l12 12M6 18 18 6',
  cube: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
  layers: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  matrix: 'M8 3H3v18h5M16 3h5v18h-5M8 9h2m4 0h2m-8 6h2m4 0h2',
  graph: 'M3 3v18h18M4 16C11 16 11 7 20 7',
  wave: 'M2 12h5l3-9 4 18 3-9h5',
  conv: 'M3 3h18v18H3zM3 9h18M9 3v18M3 15h18M15 3v18M3 3h6v6H3',
  plane: 'M4 3v17h17M6 14l4-8 10-2-4 8z',
  tools: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  network: 'M6 6l12 6-12 6m0-12v12M6 4a2 2 0 1 1-.01 0M6 16a2 2 0 1 1-.01 0M18 10a2 2 0 1 1-.01 0',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M4 12l5 5 11-11',
  sliders: 'M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6m7 4v6',
  drag: 'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
  git: 'M9 21v-3c-4 1-4-2-6-2m12 5v-3q0-2-1-2.6c4-.6 7-1.8 7-6.4q0-2-2-4 .5-2 0-3-2 0-4 1a12 12 0 0 0-6 0Q7 2 5 2q-.5 1 0 3-2 2-2 4c0 4.6 3 5.8 7 6.4Q9 16 9 18',
  moon: 'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  copy: 'M8 8h12v13H8zM16 5V3H4v13h1',
  undo: 'M9 4 3 10l6 6M4 10h10a6 6 0 0 1 6 6v3',
  step: 'M5 5v14l10-7zM19 5v14',
  rotate: 'M4 12a8 8 0 1 0 2-5L3 10m0-6v6h6',
}
export type IconId = keyof typeof paths
export function Icon({
  name,
  size = 18,
  filled = false,
}: {
  name: IconId
  size?: number
  filled?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Logo() {
  return (
    <svg viewBox="0 0 100 100" width="38" height="38" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 15H24V23H12V77H24V85H4Z M96 15H76V23H88V77H76V85H96Z M44 44h12v12H44Z"
      />
      <path
        fill="var(--accent)"
        fillRule="evenodd"
        d="M15 50Q50 13 85 50Q50 87 15 50ZM37.4 50a12.6 12.6 0 1 0 25.2 0a12.6 12.6 0 1 0-25.2 0Z"
      />
    </svg>
  )
}
export function ActSwitch({
  value,
  onChange,
}: {
  value: Activation
  onChange: (a: Activation) => void
}) {
  return (
    <div role="group" className="segmented" aria-label="激活函数">
      {names.map((name) => (
        <button key={name} aria-pressed={value === name} onClick={() => onChange(name)}>
          {name}
        </button>
      ))}
    </div>
  )
}

type Field = {
  name: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
}
export function Numeric({ name, value, onChange, min, max, step = 1 }: Field) {
  const [draft, setDraft] = useState<string | null>(null)
  const invalid =
    draft !== null &&
    (draft === '' ||
      !Number.isFinite(+draft) ||
      +draft < min ||
      +draft > max ||
      Math.abs((+draft - min) / step - Math.round((+draft - min) / step)) > 1e-6)
  return (
    <span className="numeric">
      <input
        type="number"
        aria-label={name}
        aria-invalid={invalid}
        value={draft ?? value.toFixed(step === 1 ? 0 : 2)}
        min={min}
        max={max}
        step={step}
        onFocus={(event) => event.currentTarget.select()}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur()
        }}
        onChange={(e) => {
          const el = e.currentTarget
          setDraft(el.value)
          if (el.value !== '' && el.validity.valid) onChange(el.valueAsNumber)
        }}
      />
      {invalid && (
        <small className="invalid" role="alert">
          请输入 {min} 到 {max}，步长 {step}
        </small>
      )}
    </span>
  )
}
export function Slider({ title, step = 0.05, ...p }: Field & { title?: ReactNode }) {
  return (
    <div className="slider">
      <span>{title ?? p.name}</span>
      <input
        type="range"
        min={p.min}
        max={p.max}
        step={step}
        value={p.value}
        onChange={(e) => p.onChange(e.currentTarget.valueAsNumber)}
        aria-label={p.name + '滑块'}
      />
      <Numeric {...p} step={step} />
      <small>
        {p.min} 至 {p.max} · 步长 {step}
      </small>
    </div>
  )
}
export function Counter(p: Field) {
  const { name, value, min, max, onChange } = p
  return (
    <div className="counter">
      <button
        disabled={value <= min}
        aria-label={'减小' + name}
        onClick={() => onChange(value - 1)}
      >
        <Icon name="minus" size={15} />
      </button>
      <Numeric {...p} />
      <button
        disabled={value >= max}
        aria-label={'增大' + name}
        onClick={() => onChange(value + 1)}
      >
        <Icon name="plus" size={15} />
      </button>
    </div>
  )
}
export function usePreference<T>(name: string, fallback: T) {
  const key = 'tensorarium:' + name
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
    } catch {
      return fallback
    }
  })
  return [
    value,
    (next: T) => {
      setValue(next)
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* Private browsing can disable storage. */
      }
    },
  ] as const
}

export function useBookmarks() {
  const [pins, setPins] = usePreference<string[]>('pins', [])
  return {
    pins,
    toggle: (id: string) =>
      setPins(pins.includes(id) ? pins.filter((p) => p !== id) : [...pins, id]),
  }
}
export type Bookmarks = ReturnType<typeof useBookmarks>
export function Pin({
  entry,
  bookmarks,
}: {
  entry: { id: string; title: string }
  bookmarks: Bookmarks
}) {
  const pinned = bookmarks.pins.includes(entry.id)
  const label = (pinned ? '取消收藏' : '收藏') + entry.title
  return (
    <button
      className="icon-button"
      title={label}
      aria-label={label}
      aria-pressed={pinned}
      onClick={() => bookmarks.toggle(entry.id)}
    >
      <Icon name="bookmark" filled={pinned} />
    </button>
  )
}
