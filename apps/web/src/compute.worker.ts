import { teachingEngine } from '@tensorarium/engine'
import type { RunRequest, RunResponse } from '@tensorarium/core'
self.onmessage = ({ data: { id, input, op } }: MessageEvent<RunRequest>) => {
  let response: RunResponse
  try {
    response = { id, output: teachingEngine.forward(input, op) }
  } catch {
    response = { id, error: 'invalid-input' }
  }
  self.postMessage(response)
}
