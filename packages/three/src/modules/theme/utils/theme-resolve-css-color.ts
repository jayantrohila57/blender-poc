import { Color } from "three"

function normalizeVariableName(variable: string): string {
  return variable.startsWith("--") ? variable : `--${variable}`
}

type ThemeRgbaPixel = {
  r: number
  g: number
  b: number
  a: number
}

function themeReadCssColorStringPixel(cssColor: string): ThemeRgbaPixel | null {
  if (!cssColor || cssColor === "transparent") {
    return null
  }

  const canvas = document.createElement("canvas")
  canvas.width = 1
  canvas.height = 1

  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) {
    return null
  }

  context.clearRect(0, 0, 1, 1)
  context.fillStyle = cssColor
  context.fillRect(0, 0, 1, 1)

  const pixels = context.getImageData(0, 0, 1, 1).data

  return {
    a: pixels[3] ?? 0,
    b: pixels[2] ?? 0,
    g: pixels[1] ?? 0,
    r: pixels[0] ?? 0,
  }
}

function themeReadCssVariablePixel(variable: string): ThemeRgbaPixel | null {
  if (typeof document === "undefined") {
    return null
  }

  const name = normalizeVariableName(variable)
  const probe = document.createElement("div")
  probe.style.display = "none"
  probe.style.backgroundColor = `var(${name})`
  document.documentElement.appendChild(probe)

  const cssColor = getComputedStyle(probe).backgroundColor
  probe.remove()

  return themeReadCssColorStringPixel(cssColor)
}

function themePixelToHex(pixel: ThemeRgbaPixel): string {
  return `#${[pixel.r, pixel.g, pixel.b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`
}

function themeCompositePixels(
  foreground: ThemeRgbaPixel,
  backdrop: ThemeRgbaPixel
): ThemeRgbaPixel {
  const alpha = foreground.a / 255
  const inverseAlpha = 1 - alpha

  return {
    r: Math.round(foreground.r * alpha + backdrop.r * inverseAlpha),
    g: Math.round(foreground.g * alpha + backdrop.g * inverseAlpha),
    b: Math.round(foreground.b * alpha + backdrop.b * inverseAlpha),
    a: 255,
  }
}

export function themeResolveCssColorVariableOnBackdrop(
  variable: string,
  backdrop: ThemeRgbaPixel
): string {
  const pixel = themeReadCssVariablePixel(variable)
  if (!pixel) {
    return "transparent"
  }

  if (pixel.a === 0) {
    return "transparent"
  }

  if (pixel.a === 255) {
    return themePixelToHex(pixel)
  }

  return themePixelToHex(themeCompositePixels(pixel, backdrop))
}

export function themeResolveCssColorVariable(variable: string): string {
  const pixel = themeReadCssVariablePixel(variable)
  if (!pixel || pixel.a === 0) {
    return "transparent"
  }

  return themePixelToHex(pixel)
}

export function themeResolveThreeColorFromCssVariable(variable: string): Color {
  const color = new Color()
  const hex = themeResolveCssColorVariable(variable)
  if (hex === "transparent") {
    return color
  }

  color.setStyle(hex)
  return color
}
