import { useLayoutEffect, useRef } from 'react'
import { evaluate, functions, fixed, sequence, type Model } from './network'
import { Icon } from './ui'

type Point = [number, number]
export const defaultAngle = -0.38
// Orthographic projection. The point, surface and formula use the same unrounded output.
function paint(canvas: HTMLCanvasElement, model: Model, angle: number, limit: number) {
  const context = canvas.getContext('2d')
  if (!context) return
  const ctx = context,
    styles = getComputedStyle(canvas)
  const color = (key: string) => styles.getPropertyValue('--' + key).trim()
  const { act, input } = model,
    unit = model.layers[0][0]
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (w === 0 || h === 0) return
  const scale = Math.max(1, Math.min(3, window.devicePixelRatio))
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  ctx.scale(canvas.width / 680, canvas.height / 406)
  const fontScale = Math.max(1, 570 / w)
  const paper = color('paper'),
    result = color('result'),
    muted = color('muted')
  const co = Math.cos(angle),
    si = Math.sin(angle),
    positive = color('positive'),
    negative = color('negative')
  const range = 2,
    span = range * (Math.abs(si) + Math.abs(co))
  const project = (x: number, y: number, z: number): Point => [
    340 + (292 * (co * x - si * y)) / span,
    201 + (86 * (si * x + co * y)) / span - (act === 'Tanh' ? z : z * 1.65 - 0.82) * 97,
  ]
  const line = (a: Point, b: Point, stroke: string, width = 1, alpha = 1) => {
    ctx.globalAlpha = alpha
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.stroke()
  }
  const dot = ([x, y]: Point, r: number, fill: string, alpha = 1) => {
    ctx.globalAlpha = alpha
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const text = (t: string, [x, y]: Point, fill: string, size = 14) => {
    ctx.globalAlpha = 1
    ctx.fillStyle = fill
    ctx.font = '600 ' + size * fontScale + 'px Consolas, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(t, x, y)
  }
  const axis = (x: number, y: number) => project(x, y, 0)
  for (let i = -8; i <= 8; i++) {
    const t = i / 4
    line(axis(t, -2), axis(t, 2), muted, i ? 1 : 1.8, i ? 0.16 : 0.46)
    line(axis(-2, t), axis(2, t), muted, i ? 1 : 1.8, i ? 0.16 : 0.46)
  }
  // A fine point mesh is drawn back to front. Signed outputs share a zero midpoint.
  const cells = w < 500 ? 64 : 96
  const rows = sequence(cells + 1).map((i) => {
    const x = (si > 0 ? 1 : -1) * ((i / cells) * 4 - 2)
    return sequence(cells + 1).map((j) => {
      const y = (co > 0 ? 1 : -1) * ((j / cells) * 4 - 2)
      const a = functions[act](unit.w[0] * x + unit.w[1] * y + unit.b) / limit
      return {
        p: project(x, y, a),
        stroke: a < 0 ? negative : a > 0 ? positive : muted,
        amount: Math.abs(a),
      }
    })
  })
  for (let i = 0; i <= cells; i++) {
    for (let j = 0; j <= cells; j++) {
      const { p, stroke, amount } = rows[i][j]
      if (i && j) {
        ctx.beginPath()
        ctx.moveTo(...p)
        ctx.lineTo(...rows[i - 1][j].p)
        ctx.lineTo(...rows[i - 1][j - 1].p)
        ctx.lineTo(...rows[i][j - 1].p)
        ctx.fillStyle = paper
        ctx.globalAlpha = 0.68
        ctx.fill()
        ctx.fillStyle = stroke
        ctx.globalAlpha = 0.04 + 0.18 * amount
        ctx.fill()
      }
      const strength = 0.28 + amount * 0.52
      if (i && j % 4 === 0) line(rows[i - 1][j].p, p, stroke, j % 16 === 0 ? 1.45 : 0.8, strength)
      if (j && i % 4 === 0) line(rows[i][j - 1].p, p, stroke, i % 16 === 0 ? 1.45 : 0.8, strength)
      dot(p, 0.7 + amount * 0.48, stroke, 0.42 + amount * 0.56)
    }
  }
  for (const [x, y, caption] of [
    [2, 0, 'x₁'],
    [0, 2, 'x₂'],
  ] as const) {
    const [u, v] = axis(x, y)
    const label: Point = [
      Math.max(26, Math.min(654, 340 + (u - 340) * 1.16)),
      v + (v < 201 ? -18 : 18),
    ]
    dot([u, v], 3, muted)
    dot(label, 12 * fontScale, paper, 0.94)
    text(caption, label, muted, 16)
  }
  const { y } = evaluate(unit, input, act)
  const base = axis(input[0], input[1]),
    sample = project(input[0], input[1], y / limit)
  ctx.setLineDash([5, 5])
  line(axis(input[0], 0), base, result, 1.6, 0.78)
  line(axis(0, input[1]), base, result, 1.6, 0.78)
  line(base, sample, result, 2)
  ctx.setLineDash([])
  dot(base, 3.5, result)
  const direction = sample[0] > 340 ? -1 : 1
  const label: Point = [
    sample[0] + direction * 90 * fontScale,
    sample[1] + (sample[1] < 100 ? 58 : -58),
  ]
  line(sample, label, paper, 4)
  line(sample, label, result, 1.6)
  dot(sample, 15, result, 0.19)
  dot(sample, 10, paper)
  dot(sample, 7, result)
  ctx.fillStyle = paper
  ctx.strokeStyle = result
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.roundRect(
    label[0] - 57 * fontScale,
    label[1] - 16 * fontScale,
    114 * fontScale,
    32 * fontScale,
    7,
  )
  ctx.fill()
  ctx.stroke()
  text('y ' + (act === 'ReLU' && y === 0 ? '= 0' : '≈ ' + fixed(y, 2)), label, result, 15)
}

export function Surface({
  model,
  angle,
  rotate,
  dark,
}: {
  model: Model
  angle: number
  rotate: (a: number) => void
  dark: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const gesture = useRef({ x: 0, angle: 0 })
  const { act, input } = model,
    unit = model.layers[0][0]
  const { z, y } = evaluate(unit, input, act)
  const limit =
    act === 'ReLU' ? Math.max(1, Math.ceil(2 * (Math.abs(unit.w[0]) + Math.abs(unit.w[1])) + 2)) : 1
  useLayoutEffect(() => {
    const element = canvas.current!
    const redraw = () => paint(element, model, angle, limit)
    const observer = new ResizeObserver(redraw)
    observer.observe(element)
    redraw()
    return () => observer.disconnect()
  }, [model, angle, dark, limit])
  return (
    <figure className="surface">
      <div className="plot">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="img"
          aria-label={act + ' 输出曲面。左右方向键旋转，Home 恢复。样本输出 ' + fixed(y, 4)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            gesture.current = { x: e.clientX, angle }
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              rotate(gesture.current.angle + (e.clientX - gesture.current.x) * 0.009)
          }}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) {
              e.preventDefault()
              rotate(
                e.key === 'Home' ? defaultAngle : angle + (e.key === 'ArrowLeft' ? -0.14 : 0.14),
              )
            }
          }}
        />
        <button
          title="恢复视角"
          aria-label="恢复视角"
          className="icon-button"
          onClick={() => rotate(defaultAngle)}
        >
          <Icon name="rotate" />
        </button>
        <div className="drag-note">
          <Icon name="drag" size={15} />
          拖动旋转
        </div>
      </div>
      <figcaption>
        <div className="surface-values">
          <span>x = ({input.map((v) => fixed(v, 2)).join(', ')})</span>
          <output>
            {act}({fixed(z)}) {act === 'ReLU' && y === 0 ? '= 0' : '≈ ' + fixed(y, 4)}
          </output>
        </div>
        <div className="legend">
          输出 y {act === 'Tanh' ? <span className="negative">−1</span> : <span>0</span>}
          <span className={'ramp ' + (act === 'Tanh' ? 'diverging' : '')}></span>
          <span className="positive">+{limit}</span>
          <span className="sample-dot" />
          当前样本
        </div>
      </figcaption>
    </figure>
  )
}
