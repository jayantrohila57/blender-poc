import type { ShowcaseLightingId } from "../contracts/showcase.types"

export type ShowcaseLightingPreset = Readonly<{
  id: ShowcaseLightingId
  label: string
  ambientColor: string
  ambientIntensity: number
  directionalColor: string
  directionalIntensity: number
  directionalPosition: readonly [number, number, number]
  backgroundColor: string
}>

export const SHOWCASE_LIGHTING_PRESETS: Readonly<
  Record<ShowcaseLightingId, ShowcaseLightingPreset>
> = {
  morning: {
    id: "morning",
    label: "Morning",
    ambientColor: "#e8dcc8",
    ambientIntensity: 0.55,
    directionalColor: "#ffe8c8",
    directionalIntensity: 0.85,
    directionalPosition: [6, 10, 8],
    backgroundColor: "#1a1814",
  },
  daylight: {
    id: "daylight",
    label: "Daylight",
    ambientColor: "#d4d4d8",
    ambientIntensity: 0.45,
    directionalColor: "#ffffff",
    directionalIntensity: 0.95,
    directionalPosition: [8, 12, 5],
    backgroundColor: "#09090b",
  },
  evening: {
    id: "evening",
    label: "Evening",
    ambientColor: "#c4b8a8",
    ambientIntensity: 0.4,
    directionalColor: "#ffb080",
    directionalIntensity: 0.7,
    directionalPosition: [-10, 8, 4],
    backgroundColor: "#120e14",
  },
  night: {
    id: "night",
    label: "Night",
    ambientColor: "#3d4a6a",
    ambientIntensity: 0.28,
    directionalColor: "#a8b8e8",
    directionalIntensity: 0.35,
    directionalPosition: [-4, 14, -6],
    backgroundColor: "#050508",
  },
}
