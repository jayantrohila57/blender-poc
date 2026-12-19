/** Cooperative yield so long synchronous loops keep the tab responsive. */
export function labYieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve())
  })
}
