import { useState } from 'react'
import { topics, navigation, href, type Area } from './catalog'
import { brand } from './brand'
import { ActSwitch, Icon, Slider, Pin, type Bookmarks } from './ui'
import { evaluate, fixed, sequence, updateUnit, type Model, type Change } from './network'
import { Surface } from './surface'

import { Volume } from './plots'
const { sin, cos } = Math
function Artwork({ id }: { id: string }) {
  const point = (x: number, y: number) => [
    169 + 14.5 * x - 8.5 * y + 9 * sin(y * 0.43),
    87 + 4.5 * x + 6 * y - 33 * cos(x * 0.49) * cos(y * 0.32),
  ]
  function sheet(n: number) {
    return sequence(n * n).map((i) => {
      const x = i % n,
        y = Math.floor(i / n)
      const fill =
        n === 3
          ? ['#2447de', '#5475ff', '#1337c8'][(x + y) % 3]
          : x >= 3 && x < 6 && y >= 3 && y < 6
            ? '#ffab41'
            : '#809fff'
      return <rect key={i} x={x * 14} y={y * 14} width={14} height={14} stroke="#fff" fill={fill} />
    })
  }
  return (
    <svg className={'art ' + id} viewBox="0 0 336 168" aria-hidden="true">
      {id === 'conv' ? (
        <>
          <g transform="matrix(.88 .43 -.88 .43 168 51)">{sheet(9)}</g>
          {[3, 6].flatMap((x) =>
            [3, 6].map((y) => (
              <path
                key={x + ',' + y}
                d={'M' + (168 + (x - y) * 12.32) + ' ' + (51 + (x + y) * 6.02) + 'v-44'}
                stroke="#1b44b0"
                strokeDasharray="3 3"
              />
            )),
          )}
          <g transform="matrix(.88 .43 -.88 .43 168 43.12)">{sheet(3)}</g>
        </>
      ) : id === 'space' ? (
        <>
          {sequence(100).map((k) => {
            const i = (k % 10) - 5,
              j = Math.floor(k / 10) - 5
            return (
              <polygon
                key={k}
                points={[point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)].join(
                  ' ',
                )}
                fill={(i + j) % 2 ? '#82d7be' : '#a2ead5'}
                stroke="#08725e"
              />
            )
          })}
          <circle cx={point(3, -3)[0]} cy={point(3, -3)[1]} r={5} fill="#fa6b2f" stroke="white" />
          <circle cx={point(-3, 4)[0]} cy={point(-3, 4)[1]} r={5} fill="#015747" />
        </>
      ) : (
        <>
          {sequence(16).map((i) => (
            <polyline
              key={i}
              points={sequence(120)
                .map((j) =>
                  [
                    j * 2.06 + 45,
                    69 +
                      sin(j / 11.3 + i * 0.19) * (41 - 8 * cos(j / 19)) * sin((j / 120) * Math.PI) +
                      i * 2,
                  ].join(','),
                )
                .join(' ')}
              stroke={i < 8 ? '#d75a2d' : '#9044aa'}
              strokeWidth="1.3"
              fill="none"
            />
          ))}
          <path d="M188 19v128" stroke="#662a79" strokeDasharray="4 4" />
          <circle cx="188" cy="70" r="5" stroke="white" fill="#6c3276" />
        </>
      )}
    </svg>
  )
}
function ModuleArt({ id }: { id: Area }) {
  if (id === 'explore') return <Artwork id="conv" />
  if (id === 'learn')
    return (
      <svg className="art learn" viewBox="0 0 336 168" aria-hidden="true">
        <path d="M75 84H254" stroke="#177765" strokeWidth="2.5" strokeDasharray="4 4" />
        {['×', '+', 'ReLU'].map((label, i) => (
          <g key={label} transform={'translate(' + (48 + i * 86) + ' 47)'}>
            <path d="M0 12 19 1H78L59 12Z" fill="#baf6e3" stroke="#176959" strokeWidth="1.5" />
            <path d="M59 12 78 1V58L59 69Z" fill="#40bb99" stroke="#176959" strokeWidth="1.5" />
            <rect
              y="12"
              width="59"
              height="57"
              fill={i === 2 ? '#14735e' : '#83e4c1'}
              stroke="#176959"
              strokeWidth="1.5"
            />
            <text
              x="29"
              y="41"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={i === 2 ? 18 : 34}
              fontWeight="600"
              fill={i === 2 ? '#fff' : '#0e5043'}
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    )
  if (id === 'tools')
    return (
      <svg className="art tools" viewBox="0 0 336 168" aria-hidden="true">
        <g transform="translate(64 8) scale(.63)">
          <Volume x={165} shape={[3, 3, 4]} right={false} />
        </g>
      </svg>
    )
  const layers = [[54, 114], [28, 84, 140], [46, 122], [84]]
  return (
    <svg className="art studio-art" viewBox="0 0 336 168" aria-hidden="true">
      {layers
        .slice(1)
        .map((row, i) =>
          row.map((y) =>
            layers[i].map((previous) => (
              <line
                key={[i, y, previous].join()}
                x1={48 + 80 * i}
                x2={128 + 80 * i}
                y1={previous}
                y2={y}
                stroke={y > previous ? '#8a6ecb' : '#4866ce'}
                strokeWidth={2}
              />
            )),
          ),
        )}
      {layers.map((row, i) =>
        row.map((y) => (
          <circle
            key={i + '-' + y}
            cx={48 + 80 * i}
            cy={y}
            r="13"
            fill={i === 3 ? '#107763' : i === 0 ? '#b8ceff' : '#c8b9fa'}
            stroke={i === 3 ? '#075442' : '#484292'}
            strokeWidth="2"
          />
        )),
      )}
    </svg>
  )
}
function Destinations() {
  return (
    <section className="destinations" aria-label="选择板块">
      {navigation.map((section) => (
        <a key={section.id} href={href(section.id)}>
          <ModuleArt id={section.id} />
          <h2>
            {section.title}
            <Icon name="arrow" />
          </h2>
          <p>{section.description}</p>
        </a>
      ))}
    </section>
  )
}
export function Explore({ bookmarks }: { bookmarks: Bookmarks }) {
  const [saved, setSaved] = useState(false)
  const groups = topics
    .map((t) => ({ ...t, items: t.items.filter((i) => !saved || bookmarks.pins.includes(i.id)) }))
    .filter((t) => t.items.length)
  return (
    <div className="wrap explore">
      <div className="gallery-head">
        <h1>探索馆</h1>
        <button className="secondary" aria-pressed={saved} onClick={() => setSaved(!saved)}>
          <Icon name="bookmark" filled={saved} />
          {saved ? '全部实验' : '我的收藏'}
        </button>
      </div>
      <div className="topics">
        {groups.map((topic) => (
          <section key={topic.id}>
            <Artwork id={topic.id} />
            <h2>{topic.title}</h2>
            {topic.items.map((item) => (
              <div className="experiment" key={item.id}>
                <a href={item.url}>
                  <h3>
                    {item.title}
                    <Icon name="up" size={16} />
                  </h3>
                  <p>{item.description}</p>
                </a>
                <Pin entry={item} bookmarks={bookmarks} />
              </div>
            ))}
          </section>
        ))}
      </div>
      {!groups.length && (
        <p>
          还没有收藏的实验。点击实验旁的书签即可收藏。
          <button onClick={() => setSaved(false)}>浏览实验</button>
        </p>
      )}
    </div>
  )
}
type HomeProps = {
  neuron: boolean
  model: Model
  change: Change
  angle: number
  rotate: (a: number) => void
  dark: boolean
  enter: () => void
}
export function Home({ neuron, model, change, angle, rotate, dark, enter }: HomeProps) {
  const [detail, setDetail] = useState(false)
  const { act, input } = model,
    unit = model.layers[0][0]
  const { z, y } = evaluate(unit, input, act)
  return (
    <div className="wrap welcome">
      <section className="hero">
        <div className="intro">
          {neuron ? (
            <a className="eyebrow" href="#/explore">
              返回探索馆
            </a>
          ) : (
            <div className="eyebrow">{brand.zh.slogan}</div>
          )}
          <h1>
            一个神经元
            <br />
            如何弯曲平面？
          </h1>
          <p>切换激活函数，拖动偏置，看看绿点如何移动。</p>
        </div>
        <div className="hero-controls">
          <div className="act">
            <span>激活函数</span>
            <ActSwitch value={act} onChange={(act) => change({ ...model, act })} />
          </div>
          <Slider
            name="偏置 b"
            title={
              <>
                偏置 <i className="bias">b</i>
              </>
            }
            min={-2}
            max={2}
            value={unit.b}
            onChange={(b) => change(updateUnit(model, 0, 0, { b }), 'b0')}
          />
        </div>
        <Surface model={model} angle={angle} rotate={rotate} dark={dark} />
        <div className="hero-actions">
          <a className="primary" href="#/studio" onClick={enter}>
            进入工作室 <Icon name="arrow" />
          </a>
          <button className="secondary" aria-expanded={detail} onClick={() => setDetail(!detail)}>
            <Icon name="matrix" />
            {detail ? '收起计算' : '查看计算'}
          </button>
        </div>
        {detail && (
          <section className="derivation">
            <h2>第一个神经元的计算</h2>
            <div>
              <p>输入分别乘以对应权重，再加偏置。</p>
              <code>
                z ={' '}
                {unit.w.map((w, i) => (
                  <span key={i}>
                    {i ? ' + ' : ''}({fixed(w)} × {fixed(input[i])})
                  </span>
                ))}{' '}
                <span className="bias">
                  {unit.b < 0 ? '− ' : '+ '}
                  {fixed(Math.abs(unit.b))}
                </span>{' '}
                ≈ {fixed(z, 4)}
              </code>
            </div>
            <div>
              <p>
                {act === 'ReLU'
                  ? 'ReLU 把负值变为零。'
                  : act === 'Sigmoid'
                    ? 'Sigmoid 把输出压到 0 与 1 之间。'
                    : 'Tanh 把输出压到 −1 与 1 之间。'}
              </p>
              <code>
                y = {act}({fixed(z, 4)}) ≈ <strong className="result">{fixed(y, 4)}</strong>
              </code>
            </div>
          </section>
        )}
      </section>
      {!neuron && <Destinations />}
    </div>
  )
}
