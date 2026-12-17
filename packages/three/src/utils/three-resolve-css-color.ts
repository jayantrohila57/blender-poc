import { Color } from "three"

function normalizeVariableName(variable: string): string {
  return variable.startsWith("--") ? variable : `--${variable}`
}

export type ThreeRgbaPixel = {
  r: number
  g: number
  b: number
  a: number
}

function threeReadCssColorStringPixel(cssColor: string): ThreeRgbaPixel | null {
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

function threeReadCssVariablePixel(variable: string): ThreeRgbaPixel | null {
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

  return threeReadCssColorStringPixel(cssColor)
}

function threePixelToHex(pixel: ThreeRgbaPixel): string {
  return `#${[pixel.r, pixel.g, pixel.b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`
}

function threeCompositePixels(
  foreground: ThreeRgbaPixel,
  backdrop: ThreeRgbaPixel
): ThreeRgbaPixel {
  const alpha = foreground.a / 255
  const inverseAlpha = 1 - alpha

  return {
    r: Math.round(foreground.r * alpha + backdrop.r * inverseAlpha),
    g: Math.round(foreground.g * alpha + backdrop.g * inverseAlpha),
    b: Math.round(foreground.b * alpha + backdrop.b * inverseAlpha),
    a: 255,
  }
}

export function threeResolveCssColorVariableOnBackdrop(
  variable: string,
  backdrop: ThreeRgbaPixel
): string {
  const pixel = threeReadCssVariablePixel(variable)
  if (!pixel) {
    return "transparent"
  }

  if (pixel.a === 0) {
    return "transparent"
  }

  if (pixel.a === 255) {
    return threePixelToHex(pixel)
  }

  return threePixelToHex(threeCompositePixels(pixel, backdrop))
}

export function threeResolveCssColorVariable(variable: string): string {
  const pixel = threeReadCssVariablePixel(variable)
  if (!pixel || pixel.a === 0) {
    return "transparent"
  }

  return threePixelToHex(pixel)
}

export function threeResolveThreeColorFromCssVariable(variable: string): Color {
  const color = new Color()
  const hex = threeResolveCssColorVariable(variable)
  if (hex === "transparent") {
    return color
  }

  color.setStyle(hex)
  return color
}
