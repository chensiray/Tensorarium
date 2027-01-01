import { useState, type ReactNode } from 'react'
import { matches, tools, toolEntries, type ToolId } from './catalog'
import { ActSwitch, Counter, Icon, Slider, Pin, type Bookmarks } from './ui'
import { functions, fixed, type Activation } from './network'
import { ActivationPlot, ConvPlot, ParamPlot, TensorPlot } from './plots'
import './tools.css'

function Tool({
  plot,
  children,
  result,
  expression,
  error,
  note,
}: {
  plot: ReactNode
  children: ReactNode
  result: string
  expression: string
  error?: string
  note: string
}) {
  const [copied, setCopied] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(expression)
      setCopied('已复制')
    } catch {
      setCopied('请选中表达式复制')
    }
    window.setTimeout(() => setCopied(''), 2200)
  }
  return (
    <>
      <div className="tool-plot">
        <svg viewBox="0 0 600 272" role="img" aria-label={result + '。' + (error ?? note)}>
          {plot}
        </svg>
      </div>
      <div className="fields">{children}</div>
      <div className="answer">
        <output>{result}</output>
        {error ? (
          <p role="alert">⚠ {error}</p>
        ) : (
          <>
            <p>{note}</p>
            <div className="snippet">
              <code>{expression}</code>
              <button onClick={copy}>
                <Icon name={copied === '已复制' ? 'check' : 'copy'} size={16} />
                {copied || '复制'}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
function Dimensions({
  labels,
  values,
  change,
  limits,
}: {
  labels: string[]
  values: number[]
  change: (n: number[]) => void
  limits?: number[][]
}) {
  return (
    <>
      {values.map((value, i) => (
        <div key={i}>
          {labels[i]}
          <Counter
            name={labels[i]}
            min={limits?.[i][0] ?? 1}
            max={limits?.[i][1] ?? 8}
            value={value}
            onChange={(v) => change(values.map((n, j) => (i === j ? v : n)))}
          />
        </div>
      ))}
    </>
  )
}
const defaults = {
  shape: { shape: [2, 3, 4], op: 'merge', rows: 4 },
  params: { values: [3, 4, 2], bias: true },
  activation: { x: 0.8, act: 'ReLU' as Activation },
  size: { values: [8, 3, 2, 1] },
}
type Settings = typeof defaults
type Props = { settings: Settings; change: (update: Partial<Settings>) => void }
function Shape({ settings, change }: Props) {
  const { shape, op, rows } = settings.shape
  const update = (part: Partial<Settings['shape']>) =>
    change({ shape: { ...settings.shape, ...part } })
  const [d, h, w] = shape,
    total = d * h * w
  const custom = op === 'reshape'
  const target = custom
    ? total % rows
      ? null
      : [rows, total / rows]
    : op === 'merge'
      ? [d * h, w]
      : op === 'swap'
        ? [d, w, h]
        : [total]
  const expression = custom
    ? 'x.reshape(' + rows + ', -1)'
    : op === 'merge'
      ? 'x.flatten(0, 1)'
      : op === 'swap'
        ? 'x.transpose(1, 2)'
        : 'x.flatten()'
  return (
    <Tool
      plot={<TensorPlot shape={shape} target={target} />}
      result={shape.join(' × ') + ' = ' + total + ' 个元素'}
      note={'输出形状为 [' + target?.join(', ') + ']，元素总数保持不变。'}
      error={
        target
          ? undefined
          : total + ' 个元素无法平均分成 ' + rows + ' 行。把目标行数改为 ' + d + ' 即可。'
      }
      expression={expression}
    >
      <Dimensions
        labels={['深度 d', '行 h', '列 w']}
        values={shape}
        change={(shape) => update({ shape })}
      />
      <label>
        变换
        <select value={op} onChange={(e) => update({ op: e.target.value })}>
          <option value="merge">合并前两维</option>
          <option value="swap">交换行列</option>
          <option value="vector">展平为向量</option>
          <option value="reshape">指定行数</option>
        </select>
      </label>
      {custom && (
        <div>
          目标行数
          <Counter
            name="目标行数"
            min={1}
            max={32}
            value={rows}
            onChange={(rows) => update({ rows })}
          />
        </div>
      )}
    </Tool>
  )
}
function Params({ settings, change }: Props) {
  const { values, bias } = settings.params
  const [a, b, c] = values
  const first = (a + Number(bias)) * b,
    second = (b + Number(bias)) * c
  return (
    <Tool
      plot={<ParamPlot widths={values} />}
      result={first + ' + ' + second + ' = ' + (first + second) + ' 个参数'}
      note={
        '权重 W₁ [' +
        b +
        ', ' +
        a +
        ']、W₂ [' +
        c +
        ', ' +
        b +
        ']，共 ' +
        (a + c) * b +
        ' 个权重和 ' +
        (bias ? b + c : 0) +
        ' 个偏置。'
      }
      expression={`(${a} + ${Number(bias)}) * ${b} + (${b} + ${Number(bias)}) * ${c}`}
    >
      <Dimensions
        labels={['输入层', '隐藏层', '输出层']}
        values={values}
        change={(values) => change({ params: { values, bias } })}
      />
      <label>
        偏置
        <select
          value={bias ? 'yes' : 'no'}
          onChange={(e) => change({ params: { values, bias: e.target.value === 'yes' } })}
        >
          <option value="yes">包含偏置</option>
          <option value="no">无偏置</option>
        </select>
      </label>
    </Tool>
  )
}
function ActivationTool({ settings, change }: Props) {
  const { x, act } = settings.activation
  return (
    <Tool
      plot={<ActivationPlot x={x} active={act} />}
      result={act + '(' + fixed(x) + ') ≈ ' + fixed(functions[act](x), 4)}
      note="竖虚线标出当前输入，粗线对应选中的激活函数。"
      expression={'torch.' + act.toLowerCase() + '(torch.tensor(' + x.toFixed(2) + '))'}
    >
      <ActSwitch value={act} onChange={(act) => change({ activation: { act, x } })} />
      <Slider
        name="输入 x"
        min={-5}
        max={5}
        step={0.1}
        value={x}
        onChange={(x) => change({ activation: { act, x } })}
      />
    </Tool>
  )
}
function Size({ settings, change }: Props) {
  const { values } = settings.size
  const [edge, kernel, stride, pad] = values
  const n = edge + 2 * pad,
    out = Math.floor((n - kernel) / stride) + 1
  return (
    <Tool
      plot={<ConvPlot edge={edge} kernel={kernel} stride={stride} pad={pad} out={out} />}
      result={out > 0 ? '输出尺寸为 ' + out + ' × ' + out : '无法放入卷积核'}
      error={
        out <= 0
          ? '填充后边长只有 ' + n + '，小于卷积核边长 ' + kernel + '。请将卷积核减小到 ' + n + '。'
          : undefined
      }
      note={`方形卷积，膨胀率为 1。边长 = ⌊(${edge} + 2 × ${pad} − ${kernel}) / ${stride}⌋ + 1 = ${out}。`}
      expression={`(${edge} + 2 * ${pad} - ${kernel}) // ${stride} + 1`}
    >
      <Dimensions
        labels={['输入边长', '卷积核', '步幅', '填充']}
        values={values}
        change={(values) => change({ size: { values } })}
        limits={[
          [1, 18],
          [1, 7],
          [1, 5],
          [0, 3],
        ]}
      />
    </Tool>
  )
}
const components = { shape: Shape, params: Params, activation: ActivationTool, size: Size }
const tabs = ['全部工具', '收藏']
export function Toolbox({ id, bookmarks }: { id: ToolId | null; bookmarks: Bookmarks }) {
  const [expanded, setExpanded] = useState(false)
  const [filter, setFilter] = useState('全部工具')
  const [query, setQuery] = useState('')
  const { pins } = bookmarks
  const [settings, setSettings] = useState(defaults)
  if (!id) return null
  const Component = components[id]
  const item = tools.find((t) => t.id === id)!
  const entries = toolEntries.filter(
    (entry) => matches(entry, query) && (filter !== '收藏' || pins.includes(entry.id)),
  )
  return (
    <div className="wrap toolbox">
      <aside className={expanded ? 'expanded' : ''}>
        <div className="tools-title">
          <h1>
            工具箱 <Icon name="tools" size={28} />
          </h1>
          <button
            aria-controls="directory"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name={expanded ? 'close' : 'search'} />
            {expanded ? '收起目录' : '选择工具'}
          </button>
        </div>
        <div id="directory">
          <div className="tool-search">
            <Icon name="search" />
            <input
              type="search"
              aria-label="搜索工具"
              placeholder="搜索工具或算子"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="filters" role="group" aria-label="分类">
            {tabs.map((t) => (
              <button key={t} aria-pressed={t === filter} onClick={() => setFilter(t)}>
                {t}
              </button>
            ))}
          </div>
          <div className="tools-index">
            {entries.map((entry) => (
              <div key={entry.id} className={entry.id === id ? 'current' : ''}>
                <a
                  href={entry.url}
                  onClick={() => setExpanded(false)}
                  aria-current={entry.id === id ? 'page' : undefined}
                >
                  <Icon name={entry.icon} />
                  {entry.title}
                </a>
                <Pin entry={entry} bookmarks={bookmarks} />
              </div>
            ))}
            {!entries.length && (
              <p>
                {filter === '收藏' && !toolEntries.some((t) => pins.includes(t.id))
                  ? '点击书签，收藏常用工具。'
                  : '未找到匹配项。'}
                <button
                  onClick={() => {
                    setFilter('全部工具')
                    setQuery('')
                  }}
                >
                  查看全部
                </button>
              </p>
            )}
          </div>
        </div>
      </aside>
      <section className="tool">
        <div className="tool-heading">
          <h2>{item.title}</h2>
          <button
            className="icon-button"
            aria-label="重置工具"
            title="重置工具"
            onClick={() => setSettings({ ...settings, [id]: defaults[id] })}
          >
            <Icon name="reset" />
          </button>
          <Pin entry={item} bookmarks={bookmarks} />
        </div>
        <Component
          settings={settings}
          change={(update) => setSettings({ ...settings, ...update })}
        />
      </section>
    </div>
  )
}
