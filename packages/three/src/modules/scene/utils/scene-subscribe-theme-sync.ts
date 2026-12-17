let activeSubscribers = 0
let disposeThemeSync: (() => void) | null = null

function scheduleSync(sync: () => void) {
  requestAnimationFrame(() => {
    sync()
  })
}

export function sceneSubscribeThemeSync(sync: () => void): () => void {
  activeSubscribers += 1

  if (activeSubscribers === 1) {
    const run = () => {
      scheduleSync(sync)
    }

    run()

    const observer = new MutationObserver(run)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })

    const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)")
    colorSchemeQuery.addEventListener("change", run)

    disposeThemeSync = () => {
      observer.disconnect()
      colorSchemeQuery.removeEventListener("change", run)
    }
  } else {
    scheduleSync(sync)
  }

  return () => {
    activeSubscribers -= 1
    if (activeSubscribers === 0) {
      disposeThemeSync?.()
      disposeThemeSync = null
    }
  }
}
