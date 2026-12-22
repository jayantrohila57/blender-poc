import { ABILITY_DEFINITION_BY_ID } from "@modules/abilities"
import {
  GAMEPLAY_ELEMENT_BY_ID,
  GAMEPLAY_REGEN_DEFAULT,
  GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT,
} from "@modules/gameplay"
import { worldValidateSessionDocument } from "@modules/world"
import { GAME_SAVE_VERSION, type GameSaveSnapshot } from "./game-save.types"

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function numeric(value: unknown, min = 0, max = 1e9): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  )
}
function integer(value: unknown, min = 0, max = 1e9): value is number {
  return numeric(value, min, max) && Number.isInteger(value)
}
function tile(value: unknown): boolean {
  return (
    record(value) &&
    integer(value.tileX, -32767, 32767) &&
    integer(value.tileZ, -32767, 32767)
  )
}
function numbers(
  value: unknown,
  keys: readonly string[],
  min = 0,
  max = 1e9
): boolean {
  return record(value) && keys.every((k) => numeric(value[k], min, max))
}
function pool(value: unknown): boolean {
  return (
    record(value) &&
    numeric(value.max, 1) &&
    numeric(value.current, 0, value.max)
  )
}
function validPlayer(value: unknown): boolean {
  if (
    !record(value) ||
    value.version !== 1 ||
    !record(value.progression) ||
    !record(value.session)
  )
    return false
  const p = value.progression,
    s = value.session
  return (
    numeric(p.xpTotal) &&
    integer(p.level, 1) &&
    integer(p.soulPoints) &&
    record(p.elements) &&
    Object.keys(GAMEPLAY_ELEMENT_BY_ID).every((id) =>
      numbers((p.elements as Record<string, unknown>)[id], [
        "points",
        "affinity",
        "mastery",
        "resistance",
        "weakness",
      ])
    ) &&
    record(p.grantedRewardIds) &&
    Object.values(p.grantedRewardIds).every((v) => v === true) &&
    numbers(
      p.propertiesBase,
      Object.keys(GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT),
      -1e4,
      1e4
    ) &&
    pool(s.hp) &&
    pool(s.ep) &&
    pool(s.mp) &&
    numbers(s.regen, Object.keys(GAMEPLAY_REGEN_DEFAULT)) &&
    Array.isArray(s.modifiers) &&
    s.modifiers.length === 0 &&
    Array.isArray(s.statusEffects) &&
    s.statusEffects.length === 0 &&
    s.lifecycle === "alive" &&
    s.lastDamageAtMs === null &&
    integer(s.nextStatusInstanceId, 1)
  )
}
function ids(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (id) =>
        typeof id === "string" && Object.hasOwn(ABILITY_DEFINITION_BY_ID, id)
    ) &&
    new Set(value).size === value.length
  )
}
function validAbilities(value: unknown): boolean {
  return (
    record(value) &&
    value.version === 1 &&
    ids(value.unlockedIds) &&
    ids(value.equippedIds) &&
    value.equippedIds.every((id) =>
      (value.unlockedIds as string[]).includes(id)
    ) &&
    record(value.charges) &&
    Object.entries(value.charges).every(
      ([id, n]) => Object.hasOwn(ABILITY_DEFINITION_BY_ID, id) && integer(n)
    )
  )
}
function validObjective(value: unknown): boolean {
  if (
    !record(value) ||
    typeof value.completed !== "boolean" ||
    !record(value.definition)
  )
    return false
  const d = value.definition
  if (typeof d.id !== "string" || typeof d.title !== "string") return false
  return d.kind === "collect_resources"
    ? integer(d.collectTarget, 1)
    : (d.kind === "reach_tile" || d.kind === "visit_checkpoint") && tile(d.tile)
}
function validFlights(value: unknown): boolean {
  return (
    value === undefined ||
    (Array.isArray(value) &&
      value.length <= 1_000_000 &&
      value.every(
        (flight) =>
          Array.isArray(flight) &&
          flight.length >= 1 &&
          flight.length <= 256 &&
          flight.every(tile)
      ))
  )
}
function validTrail(value: unknown): boolean {
  return (
    value === undefined ||
    (record(value) &&
      numeric(value.distanceMeters, 0, Number.MAX_SAFE_INTEGER) &&
      Array.isArray(value.visited) &&
      value.visited.length <= 4_000_000 &&
      value.visited.every(tile) &&
      validFlights(value.jumps))
  )
}
function validZones(value: unknown): boolean {
  return (
    value === undefined ||
    (record(value) &&
      Array.isArray(value.discoveredIds) &&
      value.discoveredIds.length <= 10000 &&
      value.discoveredIds.every(
        (id) => typeof id === "string" && id.length <= 128
      ) &&
      new Set(value.discoveredIds).size === value.discoveredIds.length)
  )
}
function validPickups(value: unknown): boolean {
  return (
    value === undefined ||
    (record(value) &&
      Array.isArray(value.collectedIds) &&
      value.collectedIds.length <= 100000 &&
      value.collectedIds.every(
        (id) => typeof id === "string" && id.length <= 128
      ) &&
      new Set(value.collectedIds).size === value.collectedIds.length)
  )
}
function validCompletedRegions(value: unknown): boolean {
  return (
    value === undefined ||
    (Array.isArray(value) &&
      value.length <= 128 &&
      value.every(
        (entry) =>
          record(entry) &&
          typeof entry.levelId === "string" &&
          validTrail(entry.trail) &&
          validZones(entry.zones) &&
          validPickups(entry.pickups)
      ))
  )
}
function validPose(value: unknown): boolean {
  return (
    record(value) &&
    tile(value.tile) &&
    numeric(value.centerY, -32768, 32768) &&
    numbers(value.orientation, ["x", "y", "z", "w"], -1, 1)
  )
}
/** Validate untrusted persistent data before handing it to any live game store. */
export function gameValidateSnapshot(
  raw: unknown,
  levelId: string
): GameSaveSnapshot {
  if (
    !record(raw) ||
    raw.version !== GAME_SAVE_VERSION ||
    raw.levelId !== levelId
  )
    throw new Error("Unsupported save format or region.")
  const world = worldValidateSessionDocument(raw.world)
  if (
    !world.valid ||
    !validPlayer(raw.player) ||
    !validAbilities(raw.abilities) ||
    !validPose(raw.pose) ||
    !validTrail(raw.trail) ||
    !validZones(raw.zones) ||
    !validPickups(raw.pickups) ||
    !validCompletedRegions(raw.completedRegions) ||
    (raw.checkpoint !== null && !tile(raw.checkpoint)) ||
    !Array.isArray(raw.objectives) ||
    !raw.objectives.every(validObjective) ||
    !record(raw.resources) ||
    !integer(raw.resources.blocks) ||
    !integer(raw.resources.collectibles)
  )
    throw new Error("Save data is invalid.")
  return { ...raw, world: world.document } as unknown as GameSaveSnapshot
}
