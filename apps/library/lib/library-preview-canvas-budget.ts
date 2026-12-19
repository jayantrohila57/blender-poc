const MAX_ACTIVE_LIBRARY_CANVASES = 4

let activeCount = 0
const waitQueue: Array<() => void> = []

export function libraryPreviewCanvasTryAcquire(): boolean {
  if (activeCount < MAX_ACTIVE_LIBRARY_CANVASES) {
    activeCount += 1
    return true
  }
  return false
}

export function libraryPreviewCanvasRelease(): void {
  activeCount = Math.max(0, activeCount - 1)
  const next = waitQueue.shift()
  next?.()
}

export function libraryPreviewCanvasWaitForSlot(): Promise<void> {
  if (libraryPreviewCanvasTryAcquire()) return Promise.resolve()
  return new Promise((resolve) => {
    waitQueue.push(() => {
      activeCount += 1
      resolve()
    })
  })
}
