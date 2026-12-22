import type { PlayerMovementState } from "@modules/player/player.types"
import type { PlayerTuning } from "@modules/player/player-physics.constants"

type MovementDefinition = Readonly<{
  label: string
  description: string
  tuning: readonly (keyof PlayerTuning)[]
}>

/** Metadata for every production movement/animation phase. The state machine implements these phases. */
export const PLAYER_MOVEMENT_REGISTRY = {
  idle: { label: "Idle", description: "Resting on support.", tuning: [] },
  rolling: {
    label: "Roll",
    description: "Cardinal, pivoted cube rotation.",
    tuning: ["rollSpeed", "allowDrops"],
  },
  climbing: {
    label: "Climb",
    description: "Lift over a supported step before rolling.",
    tuning: ["stepTiles", "climbSpeed"],
  },
  jumping: {
    label: "Jump",
    description: "Buffered vertical launch with optional air steering.",
    tuning: [
      "jumpHeight",
      "jumpVelocity",
      "jumpTiles",
      "airControl",
      "jumpBufferMs",
    ],
  },
  falling: {
    label: "Fall",
    description: "Gravity-driven descent.",
    tuning: ["gravity", "coyoteMs", "airControl"],
  },
  sliding: {
    label: "Slide",
    description: "Surface-dependent continuation of movement.",
    tuning: ["rollSpeed"],
  },
  swimming: {
    label: "Swim",
    description: "Buoyancy, drag and water-dependent locomotion.",
    tuning: ["buoyancy", "waterDrag", "swimSpeed", "swimUpSpeed"],
  },
  landing: {
    label: "Land",
    description: "Acquire support after vertical movement.",
    tuning: [],
  },
  blocked: {
    label: "Blocked",
    description: "Collision prevented the movement.",
    tuning: [],
  },
  respawning: {
    label: "Respawn",
    description: "Recover at a validated world spawn.",
    tuning: ["recoveryY"],
  },
} as const satisfies Record<PlayerMovementState, MovementDefinition>
