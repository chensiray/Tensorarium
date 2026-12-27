import type { Tensor2D, InferenceEngine } from '@tensorarium/core'

function validate({ shape: [rows, cols], data }: Tensor2D) {
  if (
    ![rows, cols].every((n) => Number.isSafeInteger(n) && n > 0) ||
    rows * cols !== data.length ||
    !data.every(Number.isFinite)
  ) {
    throw new RangeError('Invalid matrix shape or values')
  }
}

// Valid cross-correlation, row-major layout, unit stride, without bias.
export const teachingEngine: InferenceEngine = {
  forward(input, { kernel }) {
    validate(input)
    validate(kernel)
    const [h, w] = input.shape
    const [kh, kw] = kernel.shape
    const rows = h - kh + 1,
      cols = w - kw + 1
    if (rows < 1 || cols < 1) throw new RangeError('Kernel exceeds input')
    const data = new Float32Array(rows * cols)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let sum = 0
        for (let i = 0; i < kh; i++)
          for (let j = 0; j < kw; j++)
            sum += input.data[(i + r) * w + c + j] * kernel.data[i * kw + j]
        data[r * cols + c] = sum
      }
    }
    return { shape: [rows, cols], data }
  },
}
