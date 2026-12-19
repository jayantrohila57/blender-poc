import { gameplayInstallObjectives } from "@modules/gameplay/utils/gameplay-objectives"
import { labScenarioById } from "@modules/lab/lab-scenario-registry"
import { labApplyScenarioAttributeProfile } from "@modules/lab/utils/lab-apply-scenario-attributes"
import type { LabVolumeLayout } from "@modules/lab/utils/lab-scenario-helpers"
import {
  labBoundsFromTiles,
  labEmptyVolume,
  labFillRect,
  labFloorCell,
  labPlaceColumn,
  labTileOffset,
  labWallPerimeter,
} from "@modules/lab/utils/lab-scenario-helpers"
import { labSetScenarioCapabilities } from "@modules/lab/utils/lab-scenario-session"
import {
  type LabExtScenarioVolumeId,
  labBuildExtScenarioVolume,
  labInstallExtScenarioGameplay,
} from "@modules/lab/utils/lab-scenario-volumes-ext"
import {
  VOXEL_BLOCK,
  VOXEL_FACE_POSITIVE_X,
  voxelAddTileDelta,
} from "@modules/voxel"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
} from "@modules/world/world.constants"

const SPAWN = WORLD_DEFAULT_SPAWN_TILE

function flatEndurance(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-2, 17, -5, 5)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds)
    labWallPerimeter(volume, bounds, 2)
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      if (tileX % 4 === 0) {
        volume.placeBlock(labFloorCell({ tileX, tileZ: 0 }), VOXEL_BLOCK.WOOD)
      }
    }
  })
  return { volume, spawn, bounds }
}

function rapidTurnObstacle(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 11, -1, 11)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.STONE)
    const pillars: Array<[number, number]> = [
      [2, 2],
      [4, 2],
      [4, 4],
      [6, 4],
      [6, 6],
      [8, 6],
      [8, 8],
    ]
    for (const [dx, dz] of pillars) {
      const tile = labTileOffset(spawn, dx, dz)
      labPlaceColumn(volume, tile, 2, VOXEL_BLOCK.STONE, VOXEL_BLOCK.STONE)
    }
    volume.removeBlock(labFloorCell(labTileOffset(spawn, 3, 2)))
    volume.removeBlock(labFloorCell(labTileOffset(spawn, 5, 4)))
  })
  return { volume, spawn, bounds }
}

function narrowBridge(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 14, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      labPlaceColumn(volume, { tileX, tileZ: 0 }, 1, VOXEL_BLOCK.WOOD)
    }
    labPlaceColumn(volume, spawn, 1, VOXEL_BLOCK.GRASS)
    labPlaceColumn(volume, labTileOffset(spawn, 14, 0), 1, VOXEL_BLOCK.GRASS)
  })
  return { volume, spawn, bounds }
}

function gapProgression(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 14, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    const platforms = [
      { from: 0, to: 2 },
      { from: 4, to: 5 },
      { from: 8, to: 9 },
      { from: 13, to: 14 },
    ]
    for (const tileZ of [bounds.minTileZ, 0, bounds.maxTileZ]) {
      for (const span of platforms) {
        for (let tileX = span.from; tileX <= span.to; tileX++) {
          labPlaceColumn(volume, { tileX, tileZ }, 1, VOXEL_BLOCK.GRASS)
        }
      }
    }
    volume.placeBlock(labFloorCell(spawn), VOXEL_BLOCK.WOOD)
    volume.placeBlock(labFloorCell({ tileX: 4, tileZ: 0 }), VOXEL_BLOCK.SAND)
    volume.placeBlock(labFloorCell({ tileX: 8, tileZ: 0 }), VOXEL_BLOCK.SAND)
    volume.placeBlock(labFloorCell({ tileX: 13, tileZ: 0 }), VOXEL_BLOCK.STONE)
  })
  return { volume, spawn, bounds }
}

function stairAscentVariants(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -1, 3)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-1, 0, -1, 3))
    let tile = { ...spawn }
    const heights = [1, 2, 3, 4]
    for (const height of heights) {
      tile = voxelAddTileDelta(tile, VOXEL_FACE_POSITIVE_X)
      labPlaceColumn(volume, tile, height, VOXEL_BLOCK.GRASS, VOXEL_BLOCK.DIRT)
      labPlaceColumn(
        volume,
        { tileX: tile.tileX, tileZ: 2 },
        height,
        VOXEL_BLOCK.STONE,
        VOXEL_BLOCK.STONE
      )
    }
  })
  return { volume, spawn, bounds }
}

function ledgeMultiDrop(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 12, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      labPlaceColumn(volume, { tileX, tileZ: 0 }, 1, VOXEL_BLOCK.GRASS)
    }
    const addLanding = (landingX: number, dropCells: number) => {
      volume.removeBlock(labFloorCell({ tileX: landingX - 1, tileZ: 0 }))
      volume.removeBlock(labFloorCell({ tileX: landingX, tileZ: 0 }))
      volume.placeBlock(
        {
          cellX: landingX,
          cellY: WORLD_FLOOR_CELL_Y - dropCells,
          cellZ: 0,
        },
        VOXEL_BLOCK.DIRT
      )
    }
    addLanding(4, 1)
    addLanding(8, 2)
    addLanding(12, 3)
  })
  return { volume, spawn, bounds }
}

function voidRecoveryPit(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-6, 6, -6, 6)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    for (let tileX = -2; tileX <= 2; tileX++) {
      for (let tileZ = -2; tileZ <= 2; tileZ++) {
        labPlaceColumn(volume, { tileX, tileZ }, 1, VOXEL_BLOCK.STONE)
      }
    }
    volume.placeBlock(labFloorCell(spawn), VOXEL_BLOCK.GRASS)
  })
  return { volume, spawn, bounds }
}

function inputArena(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-4, 4, -4, 4)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds)
    volume.placeBlock(labFloorCell({ tileX: -4, tileZ: -4 }), VOXEL_BLOCK.ICE)
    volume.placeBlock(labFloorCell({ tileX: 4, tileZ: -4 }), VOXEL_BLOCK.SAND)
    volume.placeBlock(labFloorCell({ tileX: -4, tileZ: 4 }), VOXEL_BLOCK.WOOD)
    volume.placeBlock(labFloorCell({ tileX: 4, tileZ: 4 }), VOXEL_BLOCK.LEAVES)
  })
  return { volume, spawn, bounds }
}

function swimDepthBasin(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-6, 6, -6, 6)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: -5, tileZ: 0 })
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-6, 6, -6, -2), VOXEL_BLOCK.SAND)
    labFillRect(volume, labBoundsFromTiles(-6, -3, -1, 6), VOXEL_BLOCK.GRASS)
    for (let tileX = -2; tileX <= 2; tileX++) {
      for (let tileZ = -1; tileZ <= 2; tileZ++) {
        for (let layer = 0; layer <= 2; layer++) {
          const cell = {
            cellX: tileX,
            cellY: WORLD_FLOOR_CELL_Y + layer,
            cellZ: tileZ,
          }
          volume.placeBlock(cell, VOXEL_BLOCK.WATER)
        }
        volume.removeBlock(labFloorCell({ tileX, tileZ }))
      }
    }
    labPlaceColumn(volume, { tileX: 0, tileZ: 4 }, 1, VOXEL_BLOCK.GRASS)
    labPlaceColumn(volume, spawn, 1, VOXEL_BLOCK.WOOD)
  })
  return { volume, spawn: { tileX: -5, tileZ: 0 }, bounds }
}

function customHills(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-8, 8, -8, 8)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
        const h =
          1 +
          Math.floor((Math.sin(tileX * 0.35) * Math.cos(tileZ * 0.35) + 1) * 2)
        labPlaceColumn(volume, { tileX, tileZ }, h)
      }
    }
  })
  return { volume, spawn, bounds }
}

function metricsStressGarden(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-5, 5, -5, 5)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  const ids = [
    VOXEL_BLOCK.GRASS,
    VOXEL_BLOCK.DIRT,
    VOXEL_BLOCK.STONE,
    VOXEL_BLOCK.WOOD,
    VOXEL_BLOCK.GLASS,
    VOXEL_BLOCK.WATER,
  ] as const
  volume.batch(() => {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
        const id = ids[(Math.abs(tileX) + Math.abs(tileZ)) % ids.length]
        if (id === VOXEL_BLOCK.WATER) {
          labPlaceColumn(volume, { tileX, tileZ }, 1, VOXEL_BLOCK.STONE)
          volume.placeBlock(
            { cellX: tileX, cellY: WORLD_FLOOR_CELL_Y + 1, cellZ: tileZ },
            VOXEL_BLOCK.WATER
          )
        } else {
          labPlaceColumn(volume, { tileX, tileZ }, 1, id)
        }
      }
    }
  })
  return { volume, spawn, bounds }
}

function destinationCorridor(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds)
    const dest = labTileOffset(spawn, 7, 0)
    volume.replaceBlock(labFloorCell(dest), VOXEL_BLOCK.DESTINATION)
  })
  return { volume, spawn, bounds }
}

function hazardCourse(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -1, 3)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds)
    for (const dx of [1, 3, 5]) {
      volume.replaceBlock(
        labFloorCell(labTileOffset(spawn, dx, 0)),
        VOXEL_BLOCK.HAZARD
      )
    }
    volume.replaceBlock(
      labFloorCell(labTileOffset(spawn, 2, 2)),
      VOXEL_BLOCK.HAZARD
    )
  })
  return { volume, spawn, bounds }
}

export type LabScenarioVolumeId =
  | LabExtScenarioVolumeId
  | "movement-flat-rolling"
  | "movement-rapid-turns"
  | "movement-bridge"
  | "movement-gap"
  | "jumping-steps"
  | "gravity-ledge"
  | "gravity-void-recovery"
  | "input-keyboard"
  | "input-gamepad"
  | "water-swim"
  | "terrain-hills"
  | "performance-metrics-hud"
  | "voxel-million-storage"
  | "objectives-reach-destination"
  | "hazards-floor-tile"

type LabCoreScenarioVolumeId = Exclude<
  LabScenarioVolumeId,
  LabExtScenarioVolumeId | "voxel-million-storage"
>

const BUILDERS: Record<LabCoreScenarioVolumeId, () => LabVolumeLayout> = {
  "movement-flat-rolling": flatEndurance,
  "movement-rapid-turns": rapidTurnObstacle,
  "movement-bridge": narrowBridge,
  "movement-gap": gapProgression,
  "jumping-steps": stairAscentVariants,
  "gravity-ledge": ledgeMultiDrop,
  "gravity-void-recovery": voidRecoveryPit,
  "input-keyboard": inputArena,
  "input-gamepad": inputArena,
  "water-swim": swimDepthBasin,
  "terrain-hills": customHills,
  "performance-metrics-hud": metricsStressGarden,
  "objectives-reach-destination": destinationCorridor,
  "hazards-floor-tile": hazardCourse,
}

function isExtScenarioId(id: string): id is LabExtScenarioVolumeId {
  return (
    id.startsWith("lifecycle-") ||
    id.startsWith("interaction-") ||
    id.startsWith("objects-") ||
    id.startsWith("physics-") ||
    id.startsWith("terrain-cave") ||
    id.startsWith("entities-") ||
    id.startsWith("world-") ||
    id.startsWith("challenge-")
  )
}

export function labBuildScenarioVolume(
  id: LabScenarioVolumeId
): LabVolumeLayout | null {
  if (id === "voxel-million-storage") return null
  if (isExtScenarioId(id)) return labBuildExtScenarioVolume(id)
  return BUILDERS[id]()
}

export function labInstallScenarioGameplay(
  id: LabScenarioVolumeId,
  layout: LabVolumeLayout
): void {
  const scenario = labScenarioById(id)
  labSetScenarioCapabilities(scenario?.requiredCapabilities ?? [])
  if (isExtScenarioId(id)) {
    labInstallExtScenarioGameplay(id, layout)
    labApplyScenarioAttributeProfile(id)
    return
  }
  gameplayInstallObjectives([])
  if (id === "objectives-reach-destination") {
    const dest = labTileOffset(SPAWN, 7, 0)
    gameplayInstallObjectives([
      {
        id: "reach-destination",
        kind: "reach_tile",
        title: "Reach destination",
        tile: dest,
      },
    ])
  }
  labApplyScenarioAttributeProfile(id)
}
