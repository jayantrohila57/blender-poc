import type { GameplayScenarioAttributeProfile } from "@modules/gameplay/gameplay-scenario-attribute-profile.types"

const DEFAULT: GameplayScenarioAttributeProfile = {}

const BY_SCENARIO_ID: Readonly<
  Record<string, GameplayScenarioAttributeProfile>
> = {
  "movement-flat-rolling": DEFAULT,
  "movement-rapid-turns": DEFAULT,
  "movement-bridge": { hp: { max: 8, current: 8 } },
  "movement-gap": {
    ep: { max: 80, current: 24 },
    energyCosts: { jump: 10 },
    propertiesBase: { jumpHeight: 1.05, jumpDistance: 1.1 },
  },
  "jumping-steps": {
    ep: { max: 90, current: 45 },
    energyCosts: { jump: 6 },
    propertiesBase: { jumpHeight: 1.15, strength: 1.1 },
  },
  "gravity-ledge": {
    hp: { max: 12, current: 12 },
    propertiesBase: { physicalResistance: 0.05 },
    regen: { hpDelayAfterDamageSeconds: 2 },
  },
  "gravity-void-recovery": { hp: { max: 6, current: 6 } },
  "input-keyboard": DEFAULT,
  "input-gamepad": DEFAULT,
  "water-swim": {
    ep: { max: 70, current: 50 },
    energyCosts: { swimBurst: 4 },
    propertiesBase: { movementSpeed: 0.95 },
    regen: { epPerSecond: 10 },
    elementPatches: [{ elementId: "water", points: 6, affinity: 0.12 }],
  },
  "terrain-hills": DEFAULT,
  "performance-metrics-hud": DEFAULT,
  "voxel-million-storage": DEFAULT,
  "objectives-reach-destination": {
    completionRewards: [
      { rewardId: "reach-destination", xp: 40, soulPoints: 1 },
    ],
  },
  "hazards-floor-tile": {
    hp: { max: 8, current: 8 },
    startupStatusEffects: [{ effectId: "slowed", durationSeconds: 6 }],
  },
  "lifecycle-session-replace": DEFAULT,
  "interaction-place-platform": {
    ep: { max: 60, current: 60 },
    propertiesBase: { interactionRange: 1.2 },
    energyCosts: { placeBlock: 3 },
  },
  "interaction-excavation": {
    ep: { max: 55, current: 55 },
    propertiesBase: { strength: 1.15 },
    energyCosts: { breakBlock: 2 },
  },
  "interaction-push-pull": {
    propertiesBase: { pushCapacity: 1.25, pullCapacity: 1.1, strength: 1.2 },
    energyCosts: { jump: 0, pushCrate: 4, pullCrate: 4 },
  },
  "interaction-bridge-build": {
    ep: { max: 65, current: 65 },
    propertiesBase: { carryCapacity: 1.1 },
    energyCosts: { constructBlock: 5 },
  },
  "interaction-trail-clear": DEFAULT,
  "objects-switches-doors": DEFAULT,
  "objects-pressure-plates": DEFAULT,
  "objects-moving-platforms": DEFAULT,
  "objects-elevator": DEFAULT,
  "objects-collectibles": {
    completionRewards: [{ rewardId: "collect-all", xp: 25 }],
    elementPatches: [{ elementId: "fire", points: 2, affinity: 0.08 }],
  },
  "physics-surface-friction": DEFAULT,
  "physics-gravity-zones": {
    propertiesBase: { mass: 1.05 },
    hp: { max: 10, current: 10 },
    elementPatches: [{ elementId: "earth", points: 10, affinity: 0.1 }],
  },
  "physics-water-currents": {
    ep: { max: 75, current: 40 },
    energyCosts: { swimBurst: 5 },
    elementPatches: [{ elementId: "water", points: 4, affinity: 0.15 }],
  },
  "physics-destructible-support": {
    hp: { max: 10, current: 10 },
    propertiesBase: { strength: 1.05 },
  },
  "physics-falling-hazards": {
    hp: { max: 6, current: 6 },
    regen: { hpPerSecond: 2 },
  },
  "terrain-cave-traverse": DEFAULT,
  "entities-pathfinding": DEFAULT,
  "world-chunk-streaming": DEFAULT,
  "world-edit-persistence": DEFAULT,
  "challenge-environmental-integration": {
    hp: { max: 12, current: 12 },
    ep: { max: 85, current: 60 },
    mp: { max: 40, current: 40 },
    energyCosts: { jump: 8, swimBurst: 4 },
    completionRewards: [
      { rewardId: "reach-destination", xp: 60, soulPoints: 1 },
    ],
  },
}

export function labScenarioAttributeProfile(
  scenarioId: string
): GameplayScenarioAttributeProfile {
  return BY_SCENARIO_ID[scenarioId] ?? DEFAULT
}
