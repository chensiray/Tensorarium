export const functions = {
  Tanh: Math.tanh,
  ReLU: (x: number) => Math.max(0, x),
  Sigmoid: (x: number) => 1 / (1 + Math.exp(-x)),
}
export type Activation = keyof typeof functions
export const names = Object.keys(functions) as Activation[]
export const sequence = (n: number) => Array.from({ length: n }, (_, i) => i)
export const fixed = (value: number, digits = 2) =>
  (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−')
export const signed = (v: number) => (v >= 0.005 ? '+' : '') + fixed(v)
export const color = (v: number) => (v > 0 ? 'positive' : v < 0 ? 'negative' : 'muted')
export const round = (v: number) => Math.round(v * 100) / 100
export type Unit = { w: number[]; b: number }
export type Model = { layers: Unit[][]; input: number[]; act: Activation }
export type Change = (model: Model, group?: string) => void
export function layer(size: number, inputs: number, index: number, existing: Unit[] = []) {
  return sequence(size).map((i) => ({
    w: sequence(inputs).map(
      (j) =>
        existing[i]?.w[j] ??
        (index === 0 && i === 0
          ? [1.2, 0.8][j]
          : round(Math.sin((index + 1) * 17 + i * 7 + j * 3.8) * 1.1)),
    ),
    b:
      existing[i]?.b ??
      (index === 0 && i === 0 ? 0 : Math.round(6 * Math.cos(index + i * 1.7)) / 20),
  }))
}
export function initial(): Model {
  return {
    input: [0.5, -0.5],
    act: 'Tanh',
    layers: [layer(4, 2, 0), layer(5, 4, 1), layer(2, 5, 2)],
  }
}
// A neuron on the welcome page is the very same unit as row 1 of W₁.
export function evaluate(unit: Unit, input: number[], act: Activation) {
  const terms = unit.w.map((v, i) => v * input[i])
  const z = terms.reduce((s, a) => s + a, unit.b)
  return { terms, z, y: functions[act](z) }
}
export function forward(model: Model) {
  let input = model.input
  return model.layers.map((units, i) => {
    const act = i === model.layers.length - 1 ? 'Sigmoid' : model.act
    const rows = units.map((unit) => evaluate(unit, input, act))
    const result = { input, rows, act }
    input = rows.map((row) => row.y)
    return result
  })
}
export function updateUnit(model: Model, l: number, r: number, part: Partial<Unit>): Model {
  return {
    ...model,
    layers: model.layers.map((units, i) =>
      i === l ? units.map((unit, j) => (j === r ? { ...unit, ...part } : unit)) : units,
    ),
  }
}
export function reshape(model: Model, widths: number[]): Model {
  const hidden = widths.map((width, i) =>
    layer(width, widths[i - 1] ?? 2, i, i < model.layers.length - 1 ? model.layers[i] : []),
  )
  return {
    ...model,
    layers: [...hidden, layer(2, widths.at(-1)!, widths.length, model.layers.at(-1))],
  }
}
