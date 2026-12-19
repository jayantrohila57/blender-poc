import type { WebGLRenderer } from "three"

type TimerQueryExt = {
  TIME_ELAPSED_EXT: number
  GPU_QUERY_RESULT_AVAILABLE_EXT: number
  GPU_disjoint_EXT: number
}

type WebGLTimerContext = WebGLRenderingContext & {
  QUERY_RESULT: number
  createQuery: () => WebGLQuery | null
  deleteQuery: (query: WebGLQuery) => void
  beginQuery: (target: number, query: WebGLQuery) => void
  endQuery: (target: number) => void
  getQueryParameter: (query: WebGLQuery, pname: number) => unknown
}

type GpuTimerState = {
  ext: TimerQueryExt | null
  query: WebGLQuery | null
  pendingMs: number | null
  supported: boolean
}

const stateByCanvas = new WeakMap<HTMLCanvasElement, GpuTimerState>()

function timerContext(renderer: WebGLRenderer): WebGLTimerContext | null {
  try {
    return renderer.getContext() as WebGLTimerContext
  } catch {
    return null
  }
}

function getState(gl: WebGLTimerContext): GpuTimerState | null {
  const canvas = gl.canvas
  if (!(canvas instanceof HTMLCanvasElement)) return null
  let state = stateByCanvas.get(canvas)
  if (!state) {
    const ext = gl.getExtension(
      "EXT_disjoint_timer_query"
    ) as TimerQueryExt | null
    state = {
      ext,
      query: null,
      pendingMs: null,
      supported: Boolean(ext),
    }
    stateByCanvas.set(canvas, state)
  }
  return state
}

/** Begin GPU elapsed timer for the upcoming draw calls (previous frame result if ready). */
export function webglGpuTimerBegin(renderer: WebGLRenderer): void {
  const gl = timerContext(renderer)
  if (!gl) return
  const state = getState(gl)
  if (!state?.ext) return

  if (state.query && state.pendingMs === null) {
    const { ext } = state
    const available = gl.getQueryParameter(
      state.query,
      ext.GPU_QUERY_RESULT_AVAILABLE_EXT
    )
    const disjoint = gl.getParameter(ext.GPU_disjoint_EXT)
    if (available && !disjoint) {
      const nano = gl.getQueryParameter(state.query, gl.QUERY_RESULT)
      if (typeof nano === "number" && Number.isFinite(nano)) {
        state.pendingMs = nano / 1_000_000
      }
    }
    gl.deleteQuery(state.query)
    state.query = null
  }

  const query = gl.createQuery()
  if (!query) return
  gl.beginQuery(state.ext.TIME_ELAPSED_EXT, query)
  state.query = query
}

export function webglGpuTimerEnd(renderer: WebGLRenderer): void {
  const gl = timerContext(renderer)
  if (!gl) return
  const state = getState(gl)
  if (!state?.ext || !state.query) return
  gl.endQuery(state.ext.TIME_ELAPSED_EXT)
}

export function webglGpuTimerConsume(renderer: WebGLRenderer): number | null {
  const gl = timerContext(renderer)
  if (!gl) return null
  const state = getState(gl)
  if (!state) return null
  const ms = state.pendingMs
  state.pendingMs = null
  return ms
}

export function webglGpuTimerIsSupported(renderer: WebGLRenderer): boolean {
  const gl = timerContext(renderer)
  if (!gl) return false
  return getState(gl)?.supported ?? false
}
