import { expect, test } from 'vitest'
import type { Tensor2D } from '@tensorarium/core'
import { teachingEngine } from './index'
const input: Tensor2D = { shape: [2, 3], data: Float32Array.of(1, 2, 3, 4, 5, 6) }
const run = (kernel: Tensor2D) => teachingEngine.forward(input, { type: 'Conv2D', kernel })
test('uses the correct window with no kernel reversal', () => {
  const result = run({ shape: [2, 2], data: Float32Array.of(1, 2, -1, 0) })
  expect(result.shape).toEqual([1, 2])
  expect([...result.data]).toEqual([1, 3])
})
test('non-square kernel slides across both axes', () => {
  expect([...run({ shape: [1, 2], data: Float32Array.of(-1, 0.5) }).data]).toEqual([
    0, -0.5, -1.5, -2,
  ])
})
test('a full size kernel produces a scalar', () => {
  expect([...run(input).data]).toEqual([91])
})
test('rejects invalid shape, values and incompatible sizes', () => {
  for (const kernel of [
    { shape: [3, 2] as const, data: input.data },
    { shape: [2, 2] as const, data: input.data },
    { shape: [0, 1] as const, data: new Float32Array() },
    { shape: [1, 1] as const, data: Float32Array.of(NaN) },
  ]) {
    expect(() => run(kernel)).toThrow(RangeError)
  }
})
