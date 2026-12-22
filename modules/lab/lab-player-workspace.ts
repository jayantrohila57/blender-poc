import { LAB_SCENARIOS } from "@modules/lab/lab-scenario-registry"

export type LabFocusedScenarioGroup = Readonly<{
  label: string
  ids: readonly string[]
}>

function group(label: string, ids: readonly string[]): LabFocusedScenarioGroup {
  for (const id of ids) {
    if (!LAB_SCENARIOS.some((scenario) => scenario.id === id)) {
      throw new Error(`Unknown player lab scenario: ${id}`)
    }
  }
  return { label, ids }
}

export const LAB_PLAYER_MOVEMENT_GROUPS = [
  group("Ground movement", [
    "movement-flat-rolling",
    "movement-rapid-turns",
    "movement-bridge",
  ]),
  group("Vertical movement", [
    "jumping-steps",
    "movement-gap",
    "gravity-ledge",
    "gravity-void-recovery",
    "physics-gravity-zones",
  ]),
  group("Water movement", ["water-swim", "physics-water-currents"]),
  group("Surfaces & terrain", [
    "physics-surface-friction",
    "terrain-hills",
    "terrain-cave-traverse",
  ]),
  group("Moving supports", [
    "objects-moving-platforms",
    "objects-elevator",
    "physics-destructible-support",
  ]),
  group("Input devices", ["input-keyboard", "input-gamepad"]),
] as const

/** The procedural animations are produced by the same motion state machine as gameplay. */
export const LAB_PLAYER_ANIMATION_GROUPS = [
  group("Rolling & turning", ["movement-flat-rolling", "movement-rapid-turns"]),
  group("Climbing & jumping", ["jumping-steps", "movement-gap"]),
  group("Falling & recovery", ["gravity-ledge", "gravity-void-recovery"]),
  group("Swimming & sliding", ["water-swim", "physics-surface-friction"]),
] as const
