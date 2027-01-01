import { sequence, functions, names, fixed, type Activation } from './network'

type Shape = [number, number, number]
export function Volume({ shape, x, right }: { shape: number[]; x: number; right: boolean }) {
  const [d, h, w]: Shape =
    shape.length === 3 ? [shape[0], shape[1], shape[2]] : [1, shape[0], shape[1]]
  const unit = Math.min(36, 244 / ((w + h) * 0.87), 186 / ((w + h) * 0.48 + d))
  const p = (a: number, b: number, c: number) =>
    [
      x + (a - w / 2 - b + h / 2) * unit * 0.87,
      120 + (0.48 * (a + b - (w + h) / 2) - c + d / 2) * unit,
    ].join(',')
  const [top, left, side, stroke] = right
    ? ['#bbbbff', '#9291f3', '#797bdf', '#343481']
    : ['#ffd183', '#ff9b53', '#fa7a41', '#763b16']
  const a = p(0, h, d),
    b = p(w, h, d),
    c = p(w, 0, d)
  return (
    <g stroke={stroke} strokeLinejoin="round" strokeWidth={unit < 12 ? 0.6 : 1.1}>
      <polygon points={[a, b, p(w, h, 0), p(0, h, 0)].join(' ')} fill={left} />
      <polygon points={[b, c, p(w, 0, 0), p(w, h, 0)].join(' ')} fill={side} />
      <polygon points={[p(0, 0, d), a, b, c].join(' ')} fill={top} />
      {sequence(w - 1).map((i) => (
        <polyline
          fill="none"
          key={i}
          points={[p(i + 1, 0, d), p(i + 1, h, d), p(i + 1, h, 0)].join(' ')}
        />
      ))}
      {sequence(h - 1).map((i) => (
        <polyline
          fill="none"
          key={i}
          points={[p(0, i + 1, d), p(w, i + 1, d), p(w, i + 1, 0)].join(' ')}
        />
      ))}
      {sequence(d - 1).map((i) => (
        <polyline
          fill="none"
          key={i}
          points={[p(0, h, i + 1), p(w, h, i + 1), p(w, 0, i + 1)].join(' ')}
        />
      ))}
    </g>
  )
}
function Arrow() {
  return <path d="M276 120h50m-9-9 9 9-9 9" fill="none" stroke="currentColor" strokeWidth="2" />
}
export function TensorPlot({ shape, target }: { shape: number[]; target: number[] | null }) {
  const label = (s: number[]) => '[ ' + s.join(', ') + ' ]'
  return (
    <>
      <Volume shape={shape} x={136} right={false} />
      <Arrow />
      {target ? (
        target.length === 1 ? (
          <g>
            {sequence(target[0]).map((i) => (
              <rect
                key={i}
                x={354 + (i * 220) / target[0]}
                y={105}
                width={220 / target[0]}
                height={30}
                fill="#999bff"
                stroke="#393686"
                strokeWidth={Math.min(1, 64 / target[0])}
              />
            ))}
          </g>
        ) : (
          <Volume shape={target} x={464} right />
        )
      ) : (
        <text x="464" y="122" className="error-text">
          ?
        </text>
      )}
      <text x={136} y={251}>
        {label(shape)}
      </text>
      <text x={464} y={251}>
        {target ? label(target) : '形状无效'}
      </text>
    </>
  )
}
export function ParamPlot({ widths }: { widths: number[] }) {
  const layers = widths.map((w, i) =>
    sequence(w).map((j) => [
      94 + i * 206,
      118 + (j - (w - 1) / 2) * Math.min(60, 188 / Math.max(1, w - 1)),
    ]),
  )
  return (
    <>
      {layers
        .slice(1)
        .map((list, i) =>
          list.map(([x, y], j) =>
            layers[i].map(([a, b], k) => (
              <line
                key={[i, j, k].join()}
                x1={x}
                y1={y}
                x2={a}
                y2={b}
                stroke="var(--border)"
                strokeWidth="1.4"
              />
            )),
          ),
        )}
      {layers.map((list, i) => (
        <g key={i}>
          {list.map(([x, y], j) => (
            <circle
              key={j}
              cx={x}
              cy={y}
              r={11}
              stroke="var(--ink)"
              fill={['#ffb76b', '#a5a4ff', '#76d5bf'][i]}
            />
          ))}
          <text x={94 + i * 206} y={254}>
            {['输入', '隐藏', '输出'][i]} × {list.length}
          </text>
        </g>
      ))}
    </>
  )
}
export function ActivationPlot({ x, active }: { x: number; active: Activation }) {
  const py = (y: number) => 219 - y * 37
  const px = (x: number) => 300 + x * 50
  return (
    <>
      {sequence(11).map((i) => (
        <path key={i} d={'M' + px(i - 5) + ' 22v234'} stroke="var(--line)" />
      ))}
      <path d="M50 219h500M300 22v234" stroke="var(--muted)" />
      {[-5, 0, 5].map((v) => (
        <text key={v} x={px(v) - 12} y={241}>
          {v}
        </text>
      ))}
      <text x="568" y="222">
        x
      </text>
      <path
        d={'M' + px(x) + ' 21v235'}
        stroke="var(--result)"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      {names.map((name, i) => {
        const stroke = ['var(--accent)', 'var(--negative)', 'var(--bias)'][i]
        return (
          <g key={name}>
            <polyline
              points={sequence(201)
                .map((j) => [px(j / 20 - 5), py(functions[name](j / 20 - 5))].join())
                .join(' ')}
              fill="none"
              stroke={stroke}
              strokeWidth={active === name ? 3.8 : 1.8}
            />
            <circle
              cx={px(x)}
              cy={py(functions[name](x))}
              r={active === name ? 7 : 4}
              stroke="var(--paper)"
              strokeWidth={2}
              fill={stroke}
            />
            <text
              x="142"
              y={40 + i * 29}
              style={{ fill: stroke, fontWeight: active === name ? 700 : 400 }}
            >
              {name} {fixed(functions[name](x), 3)}
            </text>
          </g>
        )
      })}
    </>
  )
}
export function ConvPlot({
  edge,
  kernel,
  stride,
  pad,
  out,
}: {
  edge: number
  kernel: number
  stride: number
  pad: number
  out: number
}) {
  const n = edge + 2 * pad
  const grid = (count: number, x: number, source: boolean) => {
    const size = 196 / count,
      offset = source ? pad : 0
    return (
      <g transform={'translate(' + (x - 98) + ' 18)'}>
        {sequence(count ** 2).map((i) => {
          const a = i % count,
            b = Math.floor(i / count)
          const blank = a < offset || b < offset || a >= count - offset || b >= count - offset
          return (
            <rect
              key={i}
              x={a * size}
              y={b * size}
              width={size}
              height={size}
              stroke="var(--paper)"
              fill={blank ? 'var(--line)' : source ? '#a3acff' : i === 0 ? '#f9944f' : '#73c9b8'}
            />
          )
        })}
        {source && out > 0 && (
          <>
            <rect
              width={kernel * size}
              height={kernel * size}
              stroke="var(--negative)"
              fill="#ff914f"
              fillOpacity=".7"
              strokeWidth={2}
            />
            {out > 1 && (
              <rect
                x={stride * size}
                width={kernel * size}
                height={kernel * size}
                stroke="var(--ink)"
                strokeDasharray="4 3"
                fill="none"
                strokeWidth={2}
              />
            )}
          </>
        )}
      </g>
    )
  }
  return (
    <>
      {grid(n, 145, true)}
      <Arrow />
      {out > 0 && grid(out, 455, false)}
      <text x="145" y="250">
        输入 {edge} × {edge} · 填充 {pad}
      </text>
      <text x="455" y="250">
        {out > 0 ? '输出 ' + out + ' × ' + out : '窗口超出输入'}
      </text>
    </>
  )
}
