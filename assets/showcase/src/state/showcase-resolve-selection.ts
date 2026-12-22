import type {
  ShowcaseCameraId,
  ShowcaseDefinition,
  ShowcaseGridSize,
  ShowcaseLightingId,
  ShowcaseModeId,
  ShowcasePreviewConfiguration,
  ShowcaseSelection,
  ShowcaseVariantId,
  ShowcaseWeatherId,
} from "../contracts/showcase.types"

export type ShowcaseUrlState = Readonly<{
  mode?: string
  variant?: string
  camera?: string
  lighting?: string
  weather?: string
  gridSize?: string
  grid?: string
  opacity?: string
}>

function isLightingId(value: string): value is ShowcaseLightingId {
  return (
    value === "morning" ||
    value === "daylight" ||
    value === "evening" ||
    value === "night"
  )
}

function isCameraId(value: string): value is ShowcaseCameraId {
  return (
    value === "isometric" ||
    value === "top" ||
    value === "front" ||
    value === "side"
  )
}

function isGridSize(value: number): value is ShowcaseGridSize {
  return value === 7 || value === 10 || value === 14 || value === 20
}

export function showcaseDefaultConfiguration(
  definition: ShowcaseDefinition
): ShowcasePreviewConfiguration {
  return {
    camera: definition.conditions.cameras[0] ?? "isometric",
    lighting: definition.conditions.lighting.includes("daylight")
      ? "daylight"
      : (definition.conditions.lighting[0] ?? "daylight"),
    weather: definition.conditions.weather[0] ?? "clear",
    gridSize: definition.conditions.gridSizes.includes(20)
      ? 20
      : (definition.conditions.gridSizes[0] ?? 20),
    showGrid: definition.conditions.showGrid,
    previewOpacity: definition.conditions.previewOpacity ? 1 : 1,
  }
}

function resolveVariantForMode(
  definition: ShowcaseDefinition,
  mode: ShowcaseModeId,
  preferred?: ShowcaseVariantId
): ShowcaseVariantId {
  const modeDefinition = definition.modes.find((item) => item.id === mode)
  if (!modeDefinition?.variants.length) {
    return "single"
  }
  if (
    preferred &&
    modeDefinition.variants.some((variant) => variant.id === preferred)
  ) {
    return preferred
  }
  return modeDefinition.variants[0]?.id ?? "single"
}

function resolvePreviewConfiguration(
  definition: ShowcaseDefinition,
  url: ShowcaseUrlState
): ShowcasePreviewConfiguration {
  const configurationBase = showcaseDefaultConfiguration(definition)
  const camera =
    url.camera &&
    isCameraId(url.camera) &&
    definition.conditions.cameras.includes(url.camera)
      ? url.camera
      : configurationBase.camera
  const lighting =
    url.lighting &&
    isLightingId(url.lighting) &&
    definition.conditions.lighting.includes(url.lighting)
      ? url.lighting
      : configurationBase.lighting
  const weather: ShowcaseWeatherId =
    url.weather === "clear" && definition.conditions.weather.includes("clear")
      ? "clear"
      : configurationBase.weather
  const parsedGrid = url.gridSize
    ? Number(url.gridSize)
    : configurationBase.gridSize
  const gridSize = isGridSize(parsedGrid)
    ? parsedGrid
    : configurationBase.gridSize
  const showGrid =
    url.grid === "0"
      ? false
      : url.grid === "1"
        ? true
        : configurationBase.showGrid
  const parsedOpacity = url.opacity
    ? Number(url.opacity)
    : configurationBase.previewOpacity
  const previewOpacity =
    parsedOpacity >= 0 && parsedOpacity <= 1
      ? parsedOpacity
      : configurationBase.previewOpacity
  return {
    camera,
    lighting,
    weather,
    gridSize,
    showGrid,
    previewOpacity,
  }
}

export function showcaseResolveSelection(
  definition: ShowcaseDefinition,
  url: ShowcaseUrlState,
  lastVariantsByMode: Readonly<
    Partial<Record<ShowcaseModeId, ShowcaseVariantId>>
  >
): ShowcaseSelection {
  const configuration = resolvePreviewConfiguration(definition, url)

  const modeCandidate = url.mode as ShowcaseModeId | undefined
  const mode = definition.modes.some((item) => item.id === modeCandidate)
    ? (modeCandidate as ShowcaseModeId)
    : definition.defaultMode

  const variant = resolveVariantForMode(
    definition,
    mode,
    url.variant ?? lastVariantsByMode[mode]
  )

  return {
    mode,
    variant,
    configuration,
  }
}

export function showcaseSelectionToSearchParams(
  selection: ShowcaseSelection,
  defaults: ShowcasePreviewConfiguration
): URLSearchParams {
  const params = new URLSearchParams()
  params.set("mode", selection.mode)
  params.set("variant", selection.variant)
  if (selection.configuration.camera !== defaults.camera) {
    params.set("camera", selection.configuration.camera)
  }
  if (selection.configuration.lighting !== defaults.lighting) {
    params.set("lighting", selection.configuration.lighting)
  }
  if (selection.configuration.weather !== defaults.weather) {
    params.set("weather", selection.configuration.weather)
  }
  if (selection.configuration.gridSize !== defaults.gridSize) {
    params.set("gridSize", String(selection.configuration.gridSize))
  }
  if (selection.configuration.showGrid !== defaults.showGrid) {
    params.set("grid", selection.configuration.showGrid ? "1" : "0")
  }
  if (
    selection.configuration.previewOpacity !== defaults.previewOpacity &&
    Math.abs(selection.configuration.previewOpacity - defaults.previewOpacity) >
      0.001
  ) {
    params.set("opacity", String(selection.configuration.previewOpacity))
  }
  return params
}
