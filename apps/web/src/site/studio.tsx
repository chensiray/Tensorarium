import { useState, useEffect, useRef } from 'react'
import {
  type Model,
  type Change,
  type Activation,
  names,
  sequence,
  initial,
  reshape,
  forward,
  updateUnit,
  fixed,
  signed,
  color,
} from './network'
import { Counter, Slider, Icon } from './ui'
import { freeBuild } from './catalog'
import './studio.css'

type Selection = [number, number, number]
type Props = {
  model: Model
  change: Change
  selected: Selection
  select: (value: Selection) => void
  canUndo: boolean
  undo: () => void
}
type Board = {
  model: Model
  selected: Selection
  select: Props['select']
  step: number
  calculation: ReturnType<typeof forward>
}
const caption = (i: number, count: number) =>
  i + 1 === count ? '输出层' : i === -1 ? '输入层' : '隐藏层 ' + (i + 1)
const yAt = (j: number, n: number) => 50 + (j - (n - 1) / 2) * Math.min(22, 84 / Math.max(n - 1, 1))

function Network({ model, selected, select, step, calculation }: Board) {
  const [l, r, k] = selected
  const values = [model.input, ...calculation.map((c) => c.rows.map((row) => row.y))]
  const xAt = (i: number) => 8 + (84 * i) / (values.length - 1)
  return (
    <div
      className="graph"
      style={{
        minWidth: Math.max(300, values.length * 83),
        height: Math.max(330, ...values.map((v) => v.length * 62)),
      }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="wires" aria-hidden="true">
        {model.layers.map((layer, i) =>
          layer.map((unit, j) =>
            unit.w.map((w, t) => {
              const a = xAt(i),
                b = xAt(i + 1),
                m = (a + b) / 2,
                x = yAt(t, unit.w.length),
                y = yAt(j, layer.length)
              const active = i === l && j === r
              return (
                <path
                  key={[i, j, t].join('-')}
                  d={`M${a} ${x} C${m} ${x},${m} ${y},${b} ${y}`}
                  vectorEffect="non-scaling-stroke"
                  stroke={'var(--' + color(w) + ')'}
                  fill="none"
                  strokeWidth={w === 0 ? 1 : 1 + Math.abs(w) * 2.2}
                  strokeDasharray={w === 0 ? '4 4' : undefined}
                  opacity={active ? (t === k ? 1 : 0.75) : step === i + 1 ? 0.52 : 0.26}
                />
              )
            }),
          ),
        )}
      </svg>
      {values.map((layer, i) => (
        <div
          key={i}
          className={'graph-layer' + (step === i && i ? ' running' : '')}
          style={{ left: xAt(i) + '%' }}
        >
          <b>{caption(i - 1, model.layers.length)}</b>
          {layer.map((value, j) => {
            const active = i === l + 1 && j === r,
              source = i === l && j === k
            return (
              <button
                key={j}
                className={
                  'node' +
                  (source ? ' source' : '') +
                  (i === values.length - 1 ? ' output-node' : '')
                }
                aria-label={
                  caption(i - 1, model.layers.length) +
                  ' 神经元 ' +
                  (j + 1) +
                  '，值 ' +
                  fixed(value)
                }
                style={{ top: yAt(j, layer.length) + '%' }}
                aria-pressed={active}
                onClick={() => select(i === 0 ? [0, l === 0 ? r : 0, j] : [i - 1, j, 0])}
              >
                {fixed(value)}
              </button>
            )
          })}
        </div>
      ))}
      {model.layers[l][r].w.map((w, i, list) => (
        <button
          key={i}
          className={'edge-label ' + color(w)}
          style={{ left: xAt(l) + '%', top: yAt(i, list.length) + '%' }}
          aria-label={'选择权重 ' + (i + 1) + '，' + signed(w)}
          aria-pressed={i === k}
          onClick={() => select([l, r, i])}
        >
          {signed(w)}
        </button>
      ))}
    </div>
  )
}

function Blocks({ model, selected, select, step, calculation }: Board) {
  const [l, r, k] = selected
  return (
    <div className="block-flow">
      <span>
        输入
        <br />
        [2]
      </span>
      {model.layers.map((layer, i) => (
        <div
          key={i}
          className={'block' + (i === l ? ' active' : '') + (step === i + 1 ? ' running' : '')}
        >
          <strong>{caption(i, model.layers.length)}</strong>
          <button onClick={() => select([i, 0, 0])}>
            W{i + 1} · {layer.length} × {layer[0].w.length}
          </button>
          <div
            className="matrix"
            style={{ gridTemplateColumns: 'repeat(' + layer[0].w.length + ', 1fr)' }}
          >
            {layer.map((unit, j) =>
              unit.w.map((w, t) => (
                <button
                  key={j + '-' + t}
                  className={color(w) + (i === l && j === r ? ' selected-row' : '')}
                  aria-pressed={i === l && j === r && k === t}
                  aria-label={`第 ${i + 1} 层第 ${j + 1} 行第 ${t + 1} 列权重 ${signed(w)}`}
                  onClick={() => select([i, j, t])}
                >
                  {signed(w)}
                </button>
              )),
            )}
          </div>
          <span className="bias">+ b [{layer.length}]</span>
          <span>
            {calculation[i].act} → [{layer.length}]
          </span>
        </div>
      ))}
    </div>
  )
}
export function Studio({ model, change, selected, select, canUndo, undo }: Props) {
  const [blocks, setBlocks] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0),
    [running, run] = useState(false)
  const { layers, input } = model
  const widths = layers.slice(0, -1).map((layer) => layer.length)
  const l = Math.min(selected[0], layers.length - 1),
    r = Math.min(selected[1], layers[l].length - 1)
  const unit = layers[l][r],
    k = Math.min(selected[2], unit.w.length - 1)
  const calculation = forward(model),
    current = calculation[l],
    row = current.rows[r]
  const params = layers.reduce((total, layer) => total + layer.length * (layer[0].w.length + 1), 0)
  const stop = () => {
    setStep(0)
    run(false)
  }
  const edit: Change = (m, key) => {
    stop()
    change(m, key)
  }
  const resize = (widths: number[]) => {
    edit(reshape(model, widths))
    const output = l === layers.length - 1
    const nextLayer = output ? widths.length : Math.min(l, widths.length - 1)
    select([
      nextLayer,
      Math.min(r, (widths[nextLayer] ?? 2) - 1),
      Math.min(k, (widths[nextLayer - 1] ?? 2) - 1),
    ])
  }
  useEffect(() => {
    const panel = viewport.current
    const active = panel?.querySelector(
      blocks ? '.matrix [aria-pressed=true]' : '.node[aria-pressed=true]',
    )
    if (!panel || !active) return
    const box = panel.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.left < box.left || item.right > box.right)
      panel.scrollLeft += item.left - box.left + (item.width - box.width) / 2
  }, [blocks, l, r, k])
  const advance = () => {
    const next = step >= layers.length ? 1 : step + 1
    setStep(next)
    select([next - 1, 0, 0])
    if (next === layers.length) run(false)
  }
  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => {
      const next = step + 1
      setStep(next)
      select([next - 1, 0, 0])
      if (next >= layers.length) run(false)
    }, 950)
    return () => window.clearTimeout(id)
  }, [running, step, layers.length, select])
  const pick = (s: Selection) => {
    stop()
    select(s)
  }
  const board = { model, selected: [l, r, k] as Selection, select: pick, step, calculation }
  const title = caption(l, layers.length) + ' · 神经元 ' + (r + 1)
  return (
    <div className="studio">
      <div className="studio-top">
        <div>
          <h1>网络工作室</h1>
          <p>
            多层感知机 <code>{[2, ...widths, 2].join(' → ')}</code>
          </p>
        </div>
        <a className="secondary" href={freeBuild.url} title={freeBuild.description}>
          <Icon name="layers" />
          {freeBuild.title} <Icon name="up" size={15} />
        </a>
      </div>
      <section className="bench" aria-label="多层感知机">
        <div className="toolbar">
          <button
            className="primary"
            onClick={() => {
              if (!running && (step === 0 || step === layers.length)) advance()
              run(!running)
            }}
          >
            <Icon name={running ? 'pause' : 'play'} size={16} />
            {running ? '暂停' : step === layers.length ? '重放' : step ? '继续' : '运行样本'}
          </button>
          <button
            onClick={() => {
              run(false)
              advance()
            }}
          >
            <Icon name="step" size={16} />
            单步
          </button>
          <button
            disabled={!canUndo}
            onClick={() => {
              stop()
              undo()
            }}
          >
            <Icon name="undo" size={16} />
            撤销
          </button>
          <button
            onClick={() => {
              edit(initial())
              select([0, 0, 0])
            }}
          >
            <Icon name="reset" size={16} />
            重置
          </button>
          <div className="segmented" role="group" aria-label="视图">
            <button aria-pressed={!blocks} onClick={() => setBlocks(false)}>
              <Icon name="network" />
              神经元
            </button>
            <button aria-pressed={blocks} onClick={() => setBlocks(true)}>
              <Icon name="matrix" />
              矩阵
            </button>
          </div>
        </div>
        <div className="studio-grid">
          <aside className="structure">
            <h2>
              <Icon name="layers" />
              网络结构
            </h2>
            <div className="structure-fields">
              <div>
                隐藏层数
                <Counter
                  name="隐藏层数"
                  min={1}
                  max={4}
                  value={widths.length}
                  onChange={(n) => resize(sequence(n).map((i) => widths[i] ?? 4))}
                />
              </div>
              {widths.map((width, i) => (
                <div key={i}>
                  第 {i + 1} 层神经元
                  <Counter
                    name={'第 ' + (i + 1) + ' 层神经元'}
                    min={1}
                    max={7}
                    value={width}
                    onChange={(n) => resize(widths.map((w, j) => (i === j ? n : w)))}
                  />
                </div>
              ))}
              <label>
                隐藏层激活函数
                <select
                  value={model.act}
                  onChange={(e) => edit({ ...model, act: e.target.value as Activation })}
                >
                  {names.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
            </div>
            <p>
              参数量 <strong>{params}</strong>
            </p>
          </aside>
          <div className="graph-panel">
            <div className="status">
              <span className="result" role="status">
                <span className="sample-dot" />
                {step
                  ? '第 ' +
                    step +
                    ' / ' +
                    layers.length +
                    ' 层' +
                    (running ? ' · 运行中' : step === layers.length ? ' · 完成' : ' · 暂停')
                  : '实时计算'}
              </span>
              <span>{blocks ? '点击矩阵元素定位连线' : '点击神经元查看计算'}</span>
            </div>
            <div
              className="scroll-graph"
              ref={viewport}
              tabIndex={0}
              aria-label={blocks ? '权重矩阵' : '神经网络图'}
            >
              {blocks ? <Blocks {...board} /> : <Network {...board} />}
            </div>
            <div className="legend">
              <span className="positive">＋ 正权重</span>
              <span className="negative">− 负权重</span>
              <span>{blocks ? '行对应神经元' : '权重绝对值越大，线越粗 · 虚线为 0'}</span>
            </div>
          </div>
          <aside className="inspector">
            <h2>
              <Icon name="sliders" />
              神经元属性
            </h2>
            <strong>{title}</strong>
            <p>
              权重矩阵 W{l + 1} · 第 {r + 1} 行
            </p>
            <div className="weights">
              {unit.w.map((w, j) => (
                <button
                  key={j}
                  aria-pressed={j === k}
                  className={color(w)}
                  onClick={() => pick([l, r, j])}
                >
                  {signed(w)}
                </button>
              ))}
            </div>
            <Slider
              title={'w' + (k + 1)}
              name="权重"
              step={0.01}
              min={-2}
              max={2}
              value={unit.w[k]}
              onChange={(v) =>
                edit(
                  updateUnit(model, l, r, { w: unit.w.map((w, i) => (i === k ? v : w)) }),
                  'w' + [l, r, k].join(','),
                )
              }
            />
            <Slider
              title={<i className="bias">b</i>}
              name="偏置 b"
              min={-2}
              max={2}
              value={unit.b}
              onChange={(b) => edit(updateUnit(model, l, r, { b }), 'b' + l + ',' + r)}
            />
            <div className="unit-result">
              当前输出 <output>{fixed(row.y, 4)}</output>
            </div>
          </aside>
        </div>
        <div className="measurements">
          <section>
            <h2>输入样本</h2>
            {input.map((value, i) => (
              <Slider
                key={i}
                title={i ? 'x₂' : 'x₁'}
                name={'输入 ' + (i + 1)}
                min={-2}
                max={2}
                value={value}
                onChange={(v) =>
                  edit({ ...model, input: input.map((x, j) => (i === j ? v : x)) }, 'input' + i)
                }
              />
            ))}
          </section>
          <section className="formula">
            <h2>{title}</h2>
            <div className="sum">
              <code>z = </code>
              {row.terms.map((term, i) => (
                <span key={i}>
                  {i > 0 ? ' + ' : ''}
                  <button
                    title={'乘积 ≈ ' + fixed(term, 4)}
                    aria-pressed={k === i}
                    onClick={() => pick([l, r, i])}
                  >
                    <span className={color(unit.w[i])}>{fixed(unit.w[i])}</span> ×{' '}
                    {fixed(current.input[i])}
                  </button>
                </span>
              ))}{' '}
              <code className="bias">
                {unit.b < 0 ? ' − ' : ' + '}
                {fixed(Math.abs(unit.b))}
              </code>
            </div>
            <code>z ≈ {fixed(row.z, 4)}</code>
            <code>
              {current.act}(z) ≈ <strong className="result">{fixed(row.y, 4)}</strong>
            </code>
          </section>
          <section>
            <h2>输出 · Sigmoid</h2>
            {calculation.at(-1)!.rows.map(({ y }, i) => (
              <button className="readout" key={i} onClick={() => pick([layers.length - 1, i, 0])}>
                <span>{i ? 'y₂' : 'y₁'}</span>
                <meter min={0} max={1} value={y} />
                <code>{fixed(y, 4)}</code>
              </button>
            ))}
            <small>每个输出的范围为 0 至 1</small>
          </section>
        </div>
      </section>
    </div>
  )
}
