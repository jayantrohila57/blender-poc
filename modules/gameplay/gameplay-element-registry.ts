import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"

export type GameplayElementDefinition = Readonly<{
  id: GameplayElementId
  displayName: string
  description: string
  accentColor: string
}>

export const GAMEPLAY_ELEMENT_DEFINITIONS: readonly GameplayElementDefinition[] =
  [
    {
      id: "fire",
      displayName: "Fire",
      description: "Heat and combustion.",
      accentColor: "#e85d4c",
    },
    {
      id: "water",
      displayName: "Water",
      description: "Liquids and flow.",
      accentColor: "#4a9ad4",
    },
    {
      id: "earth",
      displayName: "Earth",
      description: "Terrain and minerals.",
      accentColor: "#9a7b4f",
    },
    {
      id: "air",
      displayName: "Air",
      description: "Wind and movement.",
      accentColor: "#b8d4e8",
    },
    {
      id: "ice",
      displayName: "Ice",
      description: "Freezing and cooling.",
      accentColor: "#9ee8f0",
    },
    {
      id: "lightning",
      displayName: "Lightning",
      description: "Electricity and conduction.",
      accentColor: "#e8d44a",
    },
    {
      id: "nature",
      displayName: "Nature",
      description: "Vegetation and growth.",
      accentColor: "#5cb85c",
    },
    {
      id: "light",
      displayName: "Light",
      description: "Illumination and discovery.",
      accentColor: "#f5f0d8",
    },
    {
      id: "darkness",
      displayName: "Darkness",
      description: "Shadows and concealment.",
      accentColor: "#5a4a6a",
    },
  ]

export const GAMEPLAY_ELEMENT_BY_ID: Readonly<
  Record<GameplayElementId, GameplayElementDefinition>
> = Object.fromEntries(
  GAMEPLAY_ELEMENT_DEFINITIONS.map((entry) => [entry.id, entry])
) as Record<GameplayElementId, GameplayElementDefinition>

export type GameplayElementProgress = Readonly<{
  points: number
  affinity: number
  mastery: number
  resistance: number
  weakness: number
}>

export function gameplayCreateDefaultElementProgress(): GameplayElementProgress {
  return {
    points: 0,
    affinity: 1,
    mastery: 0,
    resistance: 0,
    weakness: 0,
  }
}
