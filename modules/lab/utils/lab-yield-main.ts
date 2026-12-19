/** Cooperative yield so long synchronous loops keep the tab responsive. */
export function labYieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    const idle =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback
        : (cb: IdleRequestCallback) =>
            requestAnimationFrame(() =>
              cb({ didTimeout: false, timeRemaining: () => 16 } as IdleDeadline)
            )
    idle(() => {
      requestAnimationFrame(() => resolve())
    })
  })
}
