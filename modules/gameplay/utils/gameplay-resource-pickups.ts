import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import {
  gameplayAttributesGrantXp,
  gameplayAttributesHeal,
  gameplayAttributesRestoreEnergy,
  gameplayAttributesRestoreMana,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import type { PlayerFrame } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type GameplayPickupPool = "hp" | "ep" | "mp" | "xp"
export type GameplayPickupDefinition = Readonly<{
  id: string
  label: string
  pool: GameplayPickupPool
  amount: number
  color: string
  shape: "cross" | "bolt" | "gem" | "soul"
}>
export type GameplayPickupPlacement = Readonly<{
  id: string
  tile: VoxelTileCoord
  item: GameplayPickupDefinition
  floorTopMeters?: number
}>
export type GameplayPickupDocument = Readonly<{
  collectedIds: readonly string[]
}>
type PickupNotice = Readonly<{
  sequence: number
  placementId: string
  item: GameplayPickupDefinition
  amount: number
  levelIncreased?: number
}>
type PickupState = Readonly<{
  placements: readonly GameplayPickupPlacement[]
  collectedIds: readonly string[]
  latest: PickupNotice | null
}>

const empty: PickupState = { placements: [], collectedIds: [], latest: null }
export const useGameplayPickups = create<PickupState>(() => empty)
let sequence = 0
let byTile = new Map<string, GameplayPickupPlacement[]>()
let consumed = new Set<string>()

function tileKey(tile: VoxelTileCoord) {
  return `${tile.tileX},${tile.tileZ}`
}

export function gameplayPickupsReset(
  placements: readonly GameplayPickupPlacement[] = [],
  saved?: GameplayPickupDocument
) {
  byTile = new Map()
  for (const placement of placements) {
    const key = tileKey(placement.tile)
    const existing = byTile.get(key) ?? []
    existing.push(placement)
    byTile.set(key, existing)
  }
  consumed = new Set(
    saved?.collectedIds.filter((id) => placements.some((p) => p.id === id))
  )
  useGameplayPickups.setState(
    { placements, collectedIds: [...consumed], latest: null },
    true
  )
}

const restorePool = {
  hp: gameplayAttributesHeal,
  ep: gameplayAttributesRestoreEnergy,
  mp: gameplayAttributesRestoreMana,
} as const

function tryCollect(placement: GameplayPickupPlacement) {
  if (consumed.has(placement.id)) return
  const state = useGameplayPlayerAttributes.getState()
  // Instant use, including an overflow that restores zero when already full.
  if (state.lifecycle !== "alive") return
  consumed.add(placement.id)
  const { pool, id } = placement.item
  const reason = `pickup:${id}`
  let amount: number
  if (pool === "xp") {
    amount = gameplayAttributesGrantXp(
      placement.item.amount,
      `pickup:${placement.id}`,
      reason
    )
      ? placement.item.amount
      : 0
  } else {
    const resource = state[pool]
    amount = Math.max(
      0,
      Math.min(placement.item.amount, resource.max - resource.current)
    )
    restorePool[pool](amount, reason)
  }
  const level = useGameplayPlayerAttributes.getState().level
  useGameplayPickups.setState({
    collectedIds: [...consumed],
    latest: {
      sequence: ++sequence,
      placementId: placement.id,
      item: placement.item,
      amount,
      levelIncreased: level > state.level ? level : undefined,
    },
  })
  gameplayPublish({
    kind: "pickup.collected",
    tile: placement.tile,
    detail: placement.id,
    amount,
  })
}

/** Collect only when the player touches the pickup's floor, not when flying overhead. */
export function gameplayPickupObserve(frame: PlayerFrame) {
  const motion = frame.motion.phase
  if (motion !== "idle" && motion !== "landing" && motion !== "blocked") return
  if (frame.supportTopYMeters === null) return
  for (const placement of byTile.get(tileKey(frame.tilePosition)) ?? []) {
    if (
      Math.abs(frame.supportTopYMeters - (placement.floorTopMeters ?? 0)) < 0.01
    )
      tryCollect(placement)
  }
}

export function gameplayPickupSnapshot(): GameplayPickupDocument | undefined {
  const state = useGameplayPickups.getState()
  return state.placements.length
    ? { collectedIds: state.collectedIds }
    : undefined
}
