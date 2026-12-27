export interface Tensor2D {
  readonly shape: readonly [rows: number, columns: number]
  readonly data: Float32Array
}

export interface Conv2D {
  type: 'Conv2D'
  kernel: Tensor2D
}

export interface Port {
  nodeId: string
  port: string
}

// Graph topology is independent of editor layout and execution state.
export interface NetworkGraph {
  version: 1
  nodes: { id: string; op: Conv2D | { type: 'Input'; shape: Tensor2D['shape'] } }[]
  edges: { source: Port; target: Port }[]
}

export interface InferenceEngine {
  forward(input: Tensor2D, op: Conv2D): Tensor2D
}

export interface RunRequest {
  id: number
  input: Tensor2D
  op: Conv2D
}

export type RunResponse = { id: number; output: Tensor2D } | { id: number; error: string }
