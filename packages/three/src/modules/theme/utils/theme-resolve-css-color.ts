import { Color } from "three"

function normalizeVariableName(variable: string): string {
  return variable.startsWith("--") ? variable : `--${variable}`
}

export function themeResolveCssColorVariable(variable: string): string {
  if (typeof document === "undefined") {
    return "transparent"
  }

  const name = normalizeVariableName(variable)
  const probe = document.createElement("div")
  probe.style.display = "none"
  probe.style.backgroundColor = `var(${name})`
  document.documentElement.appendChild(probe)
  const resolved = getComputedStyle(probe).backgroundColor
  probe.remove()

  return resolved
}

export function themeResolveThreeColorFromCssVariable(variable: string): Color {
  const color = new Color()
  color.setStyle(themeResolveCssColorVariable(variable))
  return color
}
