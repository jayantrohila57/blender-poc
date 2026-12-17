import { Color } from "three"

function normalizeVariableName(variable: string): string {
  return variable.startsWith("--") ? variable : `--${variable}`
}

/**
 * Resolve a shadcn/Tailwind CSS variable (including OKLCH) to `rgb(...)` / `rgba(...)`.
 */
export function resolveCssColorVariable(variable: string): string {
  if (typeof document === "undefined") {
    return "transparent"
  }

  const name = normalizeVariableName(variable)
  const probe = document.createElement("div")
  probe.style.display = "none"
  probe.style.backgroundColor = `var(${name})`
  document.body.appendChild(probe)
  const resolved = getComputedStyle(probe).backgroundColor
  probe.remove()

  return resolved
}

/** Resolve a CSS variable to a mutable Three.js `Color`. */
export function resolveThreeColorFromCssVariable(variable: string): Color {
  const color = new Color()
  color.setStyle(resolveCssColorVariable(variable))
  return color
}
