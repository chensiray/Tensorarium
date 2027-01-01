import { useState } from 'react'
import { lessons } from './catalog'
import { Icon } from './ui'
import { functions } from './network'
import './learn.css'

// The default sample in the first exercise is x = [2, -1].
const z = [2, -4]
const answers = [z, z.map(functions.ReLU), z.map(Math.abs)]
const vector = (values: number[]) => '[' + values.join(', ').replaceAll('-', '−') + ']'

function Prediction() {
  const [choice, setChoice] = useState<number>()
  const correct = choice === 1
  return (
    <aside className="prediction" aria-label="第一关预习">
      <div className="prelude">
        <span>第一关预习</span>
        <button aria-label="重做预习" title="重做预习" onClick={() => setChoice(undefined)}>
          <Icon name="reset" />
        </button>
      </div>
      <h2>负数经过 ReLU 会怎样？</h2>
      <svg
        viewBox="0 0 360 164"
        role="img"
        aria-label="ReLU 函数图，负半轴上输出为零，正半轴上输出等于输入。"
      >
        <path
          d="M22 132H338m-6-4 6 4-6 4M180 150V12m-4 6 4-6 4 6"
          stroke="var(--border)"
          strokeWidth="1.6"
          fill="none"
        />
        <text x="192" y="22">
          y
        </text>
        <text x="338" y="152">
          z
        </text>
        <text x="169" y="151">
          0
        </text>
        <path d="M24 132H180L300 12" stroke="var(--accent)" strokeWidth="3" fill="none" />
        <text x="38" y="44" style={{ fill: 'var(--accent)' }}>
          y = ReLU(z)
        </text>
        {choice !== undefined &&
          z.map((x) => {
            const px = 180 + 30 * x,
              py = 132 - 30 * functions.ReLU(x)
            return (
              <g key={x}>
                <path
                  d={'M' + px + ' 132 V' + py + ' H180'}
                  stroke="var(--result)"
                  strokeDasharray="4 4"
                  fill="none"
                />
                <circle cx={px} cy={py} r={5} fill="var(--result)" />
                <text x={px - 9} y="152">
                  {x.toString().replace('-', '−')}
                </text>
              </g>
            )
          })}
      </svg>
      <p>
        当 <code>z = {vector(z)}</code> 时，ReLU 的输出是多少？
      </p>
      <div className="answers" role="group" aria-label="预测输出">
        {answers.map((values, i) => (
          <button key={i} aria-pressed={choice === i} onClick={() => setChoice(i)}>
            {vector(values)}
          </button>
        ))}
      </div>
      <p className={correct ? 'result' : ''} role="status">
        {choice === undefined
          ? ''
          : correct
            ? '预测正确。2 保持不变，−4 变成 0。'
            : choice === 0
              ? '再试一次。观察横轴左侧，负数的输出是多少？'
              : '再试一次。ReLU 会把负数变成 0。'}
      </p>
      {choice !== undefined && (
        <details>
          <summary>查看推导</summary>
          <p>对向量的每个元素分别取它与 0 中较大的值。</p>
          <code>[max(0, 2), max(0, −4)] = {vector(answers[1])}</code>
        </details>
      )}
    </aside>
  )
}

export function Learn() {
  return (
    <div className="wrap learn-page">
      <section>
        <div className="eyebrow">神经网络入门</div>
        <h1>积木闯关</h1>
        <p>从三个算子出发，搭出一层网络，再把它当作一块积木使用。</p>
        <ol className="lessons">
          {lessons.map((lesson, i) => (
            <li key={lesson.id}>
              <a href={lesson.url}>
                <span className="chapter-number">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2>{lesson.title}</h2>
                  <p>{lesson.description}</p>
                  <span className="start-lesson">
                    {i === 0 ? '开始第一关' : '进入第二关'}
                    <Icon name="arrow" size={17} />
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </section>
      <Prediction />
    </div>
  )
}
