import { entitiesRuntimeReset } from "@modules/entities"
import { gameplayInstallObjectives } from "@modules/gameplay"
import {
  type GameplayEntityDefinition,
  gameplayInstallEntities,
  gameplayResetEntities,
} from "@modules/gameplay/utils/gameplay-entity-session"
import type { LabVolumeLayout } from "@modules/lab/utils/lab-scenario-helpers"
import {
  labBoundsFromTiles,
  labEmptyVolume,
  labFillRect,
  labFloorCell,
  labLoadChunksNearSpawn,
  labPlaceColumn,
  labTileOffset,
  labWallPerimeter,
} from "@modules/lab/utils/lab-scenario-helpers"
import { resourcesRuntimeReset } from "@modules/resources"
import { VOXEL_BLOCK } from "@modules/voxel"
import { worldPeekGameSession } from "@modules/world"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
} from "@modules/world/world.constants"
import { worldEditClearHistory } from "@modules/world-editor"

const SPAWN = WORLD_DEFAULT_SPAWN_TILE

function sessionGenerationFromLayout(_layout: LabVolumeLayout): number {
  return worldPeekGameSession()?.getSessionGeneration() ?? 0
}

function lifecycleSessionReplace(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-6, 6, -6, 6)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.STONE)
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      if (tileX % 3 === 0) {
        volume.placeBlock(labFloorCell({ tileX, tileZ: 0 }), VOXEL_BLOCK.WOOD)
      }
    }
    volume.placeBlock(labFloorCell(spawn), VOXEL_BLOCK.GRASS)
    volume.placeBlock(
      labFloorCell({ tileX: 0, tileZ: -5 }),
      VOXEL_BLOCK.CHECKPOINT
    )
  })
  return { volume, spawn, bounds }
}

function interactionPlacePlatform(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 10, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    for (let tileX = 0; tileX <= 3; tileX++) {
      labPlaceColumn(volume, { tileX, tileZ: 0 }, 1, VOXEL_BLOCK.STONE)
    }
    for (let tileX = 7; tileX <= 10; tileX++) {
      labPlaceColumn(volume, { tileX, tileZ: 0 }, 1, VOXEL_BLOCK.STONE)
    }
    const piles: Array<[number, number]> = [
      [1, -1],
      [2, 1],
      [5, 0],
    ]
    for (const [dx, dz] of piles) {
      const tile = labTileOffset(spawn, dx, dz)
      labPlaceColumn(volume, tile, 2, VOXEL_BLOCK.WOOD, VOXEL_BLOCK.WOOD)
    }
  })
  return { volume, spawn, bounds }
}

function interactionExcavation(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-1, 2, -2, 2), VOXEL_BLOCK.STONE)
    labFillRect(volume, labBoundsFromTiles(6, 8, -2, 2), VOXEL_BLOCK.STONE)
    for (let tileZ = -2; tileZ <= 2; tileZ++) {
      labPlaceColumn(
        volume,
        { tileX: 5, tileZ },
        3,
        VOXEL_BLOCK.DIRT,
        VOXEL_BLOCK.DIRT
      )
    }
    labWallPerimeter(volume, labBoundsFromTiles(3, 5, -2, 2), 4)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 7, 0)),
      VOXEL_BLOCK.GRASS
    )
  })
  return { volume, spawn, bounds }
}

function interactionPushPull(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.STONE)
    labPlaceColumn(volume, labTileOffset(spawn, 0, -1), 2, VOXEL_BLOCK.STONE)
    labPlaceColumn(volume, labTileOffset(spawn, 0, 1), 2, VOXEL_BLOCK.STONE)
    const crates: Array<[number, number]> = [
      [2, 0],
      [4, 0],
      [5, 0],
    ]
    for (const [dx, dz] of crates) {
      volume.placeBlock(
        labFloorCell(labTileOffset(spawn, dx, dz)),
        VOXEL_BLOCK.CRATE
      )
    }
  })
  return { volume, spawn, bounds }
}

function interactionBridgeBuild(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 12, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-1, 2, -1, 1), VOXEL_BLOCK.GRASS)
    labFillRect(volume, labBoundsFromTiles(10, 12, -1, 1), VOXEL_BLOCK.GRASS)
    labFillRect(volume, labBoundsFromTiles(4, 6, -1, 1), VOXEL_BLOCK.WOOD)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 5, 0)),
      VOXEL_BLOCK.WOOD
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 12, 0)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

function interactionTrailClear(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 10, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.GRASS)
    for (let tileX = 1; tileX <= 9; tileX++) {
      if (tileX % 2 === 0) {
        volume.placeBlock(
          labFloorCell({ tileX, tileZ: -1 }),
          VOXEL_BLOCK.FLOWER
        )
        volume.placeBlock(labFloorCell({ tileX, tileZ: 1 }), VOXEL_BLOCK.TORCH)
      }
    }
    volume.replaceBlock(
      labFloorCell(labTileOffset(spawn, 9, 0)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

function objectsSwitchesDoors(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 6, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.STONE)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 2, 0)),
      VOXEL_BLOCK.SWITCH
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 4, 0)),
      VOXEL_BLOCK.DOOR
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 4, 1)),
      VOXEL_BLOCK.DOOR
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 5, 0)),
      VOXEL_BLOCK.GRASS
    )
  })
  return { volume, spawn, bounds }
}

function objectsPressurePlates(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.STONE)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 2, -1)),
      VOXEL_BLOCK.PLATE
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 2, 1)),
      VOXEL_BLOCK.PLATE
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 5, 0)),
      VOXEL_BLOCK.DOOR
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 6, 0)),
      VOXEL_BLOCK.DOOR
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 7, 0)),
      VOXEL_BLOCK.GRASS
    )
  })
  return { volume, spawn, bounds }
}

function objectsMovingPlatforms(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 10, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-1, 0, -1, 1), VOXEL_BLOCK.STONE)
    labFillRect(volume, labBoundsFromTiles(8, 10, -1, 1), VOXEL_BLOCK.STONE)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 3, 0)),
      VOXEL_BLOCK.PLATFORM
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 10, 0)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

function objectsElevator(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-2, 2, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    for (let tileX = -2; tileX <= 2; tileX++) {
      for (let tileZ = -2; tileZ <= 2; tileZ++) {
        if (Math.abs(tileX) === 2 || Math.abs(tileZ) === 2) {
          labPlaceColumn(
            volume,
            { tileX, tileZ },
            6,
            VOXEL_BLOCK.STONE,
            VOXEL_BLOCK.STONE
          )
        }
      }
    }
    const shaft = spawn
    volume.placeBlock(labFloorCell(shaft), VOXEL_BLOCK.PLATFORM)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 1, 0)),
      VOXEL_BLOCK.SWITCH
    )
    for (let rise = 2; rise <= 4; rise += 2) {
      volume.placeBlock(labFloorCell(shaft, rise), VOXEL_BLOCK.WOOD)
    }
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, -1, 0)),
      VOXEL_BLOCK.GRASS
    )
  })
  return { volume, spawn, bounds }
}

function objectsCollectibles(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-4, 4, -4, 4)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.GRASS)
    const spots: Array<[number, number]> = [
      [2, 1],
      [-2, 2],
      [3, -3],
      [-3, -1],
      [0, 4],
    ]
    for (const [dx, dz] of spots) {
      volume.placeBlock(
        labFloorCell(labTileOffset(spawn, dx, dz)),
        VOXEL_BLOCK.COLLECTIBLE
      )
    }
  })
  return { volume, spawn, bounds }
}

function physicsSurfaceFriction(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 14, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  const strips: Array<{
    from: number
    to: number
    id: (typeof VOXEL_BLOCK)[keyof typeof VOXEL_BLOCK]
  }> = [
    { from: 0, to: 2, id: VOXEL_BLOCK.GRASS },
    { from: 3, to: 5, id: VOXEL_BLOCK.STONE },
    { from: 6, to: 8, id: VOXEL_BLOCK.ICE },
    { from: 9, to: 11, id: VOXEL_BLOCK.SAND },
    { from: 12, to: 14, id: VOXEL_BLOCK.MUD },
  ]
  volume.batch(() => {
    for (const strip of strips) {
      for (let tileX = strip.from; tileX <= strip.to; tileX++) {
        labPlaceColumn(volume, { tileX, tileZ: 0 }, 1, strip.id)
      }
    }
    volume.placeBlock(labFloorCell(spawn), VOXEL_BLOCK.WOOD)
  })
  return { volume, spawn, bounds }
}

function physicsGravityZones(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-6, 6, -3, 3)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-6, -1, -3, 3), VOXEL_BLOCK.SAND)
    labFillRect(volume, labBoundsFromTiles(1, 6, -3, 3), VOXEL_BLOCK.STONE)
    volume.placeBlock(labFloorCell(spawn), VOXEL_BLOCK.GRASS)
    for (let tileX = 2; tileX <= 5; tileX++) {
      volume.removeBlock(labFloorCell({ tileX, tileZ: 0 }))
    }
    volume.placeBlock(
      labFloorCell({ tileX: 0, tileZ: -3 }),
      VOXEL_BLOCK.CHECKPOINT
    )
    volume.placeBlock(
      labFloorCell({ tileX: 0, tileZ: 3 }),
      VOXEL_BLOCK.CHECKPOINT
    )
    labPlaceColumn(volume, labTileOffset(spawn, 5, 0), 2, VOXEL_BLOCK.STONE)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 5, 0), 1),
      VOXEL_BLOCK.WOOD
    )
  })
  return { volume, spawn, bounds }
}

function physicsWaterCurrents(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 10, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-1, 0, -2, 2), VOXEL_BLOCK.SAND)
    labFillRect(volume, labBoundsFromTiles(9, 10, -2, 2), VOXEL_BLOCK.GRASS)
    for (let tileX = 1; tileX <= 8; tileX++) {
      for (let tileZ = -1; tileZ <= 1; tileZ++) {
        volume.placeBlock(
          { cellX: tileX, cellY: WORLD_FLOOR_CELL_Y, cellZ: tileZ },
          tileZ === 0 ? VOXEL_BLOCK.CURRENT : VOXEL_BLOCK.WATER
        )
      }
    }
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 10, 0)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

function physicsDestructibleSupport(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-3, 3, -3, 3)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-3, 3, -3, 3), VOXEL_BLOCK.STONE)
    const supports: Array<[number, number]> = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]
    for (const [dx, dz] of supports) {
      labPlaceColumn(
        volume,
        { tileX: dx, tileZ: dz },
        3,
        VOXEL_BLOCK.WOOD,
        VOXEL_BLOCK.WOOD
      )
    }
    for (let tileX = -2; tileX <= 2; tileX++) {
      for (let tileZ = -2; tileZ <= 2; tileZ++) {
        volume.placeBlock(
          { cellX: tileX, cellY: WORLD_FLOOR_CELL_Y + 3, cellZ: tileZ },
          VOXEL_BLOCK.STONE
        )
      }
    }
    volume.placeBlock(labFloorCell(spawn, 3), VOXEL_BLOCK.GRASS)
  })
  return { volume, spawn, bounds }
}

function physicsFallingHazards(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 8, -1, 1)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds)
    for (const dx of [2, 4, 6]) {
      volume.replaceBlock(
        labFloorCell(labTileOffset(spawn, dx, 0)),
        VOXEL_BLOCK.HAZARD
      )
      volume.placeBlock(
        {
          cellX: spawn.tileX + dx,
          cellY: WORLD_FLOOR_CELL_Y + 3,
          cellZ: spawn.tileZ,
        },
        VOXEL_BLOCK.HAZARD
      )
    }
  })
  return { volume, spawn, bounds }
}

function terrainCaveTraverse(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 10, -3, 3)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-1, 0, -3, 3), VOXEL_BLOCK.GRASS)
    for (let tileX = 2; tileX <= 9; tileX++) {
      const height = 1 + ((tileX * 3) % 4)
      labPlaceColumn(
        volume,
        { tileX, tileZ: 0 },
        height,
        VOXEL_BLOCK.STONE,
        VOXEL_BLOCK.DIRT
      )
      labPlaceColumn(volume, { tileX, tileZ: -2 }, height - 1, VOXEL_BLOCK.DIRT)
      labPlaceColumn(volume, { tileX, tileZ: 2 }, height - 1, VOXEL_BLOCK.DIRT)
    }
    volume.removeBlock(labFloorCell({ tileX: 5, tileZ: -2 }))
    volume.removeBlock(labFloorCell({ tileX: 6, tileZ: -2 }))
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 9, 0)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

function entitiesPathfinding(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-1, 11, -1, 11)
  const { volume, spawn } = labEmptyVolume(bounds, { tileX: 0, tileZ: 0 })
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.GRASS)
    for (let tileX = 0; tileX <= 10; tileX += 2) {
      for (let tileZ = 0; tileZ <= 10; tileZ += 2) {
        if (tileX === 0 && tileZ === 0) continue
        labPlaceColumn(
          volume,
          { tileX, tileZ },
          2,
          VOXEL_BLOCK.STONE,
          VOXEL_BLOCK.STONE
        )
      }
    }
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 10, 10)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

function worldChunkStreaming(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-80, 80, -80, 80)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX += 4) {
      for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ += 4) {
        labPlaceColumn(volume, { tileX, tileZ }, 1, VOXEL_BLOCK.GRASS)
      }
    }
    labPlaceColumn(volume, spawn, 1, VOXEL_BLOCK.STONE)
    labLoadChunksNearSpawn(volume, spawn, 2)
  })
  return { volume, spawn, bounds }
}

function worldEditPersistence(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-8, 8, -8, 8)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, bounds, VOXEL_BLOCK.GRASS)
    labWallPerimeter(volume, bounds, 2)
    for (let tileX = -3; tileX <= 3; tileX++) {
      for (let tileZ = -3; tileZ <= 3; tileZ++) {
        if ((tileX + tileZ) % 2 === 0) {
          volume.placeBlock(labFloorCell({ tileX, tileZ }), VOXEL_BLOCK.DIRT)
        }
      }
    }
  })
  return { volume, spawn, bounds }
}

function challengeEnvironmentalIntegration(): LabVolumeLayout {
  const bounds = labBoundsFromTiles(-2, 14, -2, 2)
  const { volume, spawn } = labEmptyVolume(bounds, SPAWN)
  volume.batch(() => {
    labFillRect(volume, labBoundsFromTiles(-2, 3, -2, 2), VOXEL_BLOCK.GRASS)
    for (let tileX = 4; tileX <= 8; tileX++) {
      if (tileX % 2 === 0) {
        volume.placeBlock(
          labFloorCell({ tileX, tileZ: -1 }),
          VOXEL_BLOCK.FLOWER
        )
      }
      labPlaceColumn(volume, { tileX, tileZ: 0 }, 1, VOXEL_BLOCK.GRASS)
    }
    labFillRect(volume, labBoundsFromTiles(10, 11, -1, 1), VOXEL_BLOCK.GRASS)
    labFillRect(volume, labBoundsFromTiles(13, 14, -1, 1), VOXEL_BLOCK.GRASS)
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 6, 0)),
      VOXEL_BLOCK.SWITCH
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 11, 0)),
      VOXEL_BLOCK.DOOR
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 5, 1)),
      VOXEL_BLOCK.COLLECTIBLE
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 7, 0)),
      VOXEL_BLOCK.CHECKPOINT
    )
    volume.placeBlock(
      labFloorCell(labTileOffset(spawn, 14, 0)),
      VOXEL_BLOCK.DESTINATION
    )
  })
  return { volume, spawn, bounds }
}

export const EXT_SCENARIO_BUILDERS = {
  "lifecycle-session-replace": lifecycleSessionReplace,
  "interaction-place-platform": interactionPlacePlatform,
  "interaction-excavation": interactionExcavation,
  "interaction-push-pull": interactionPushPull,
  "interaction-bridge-build": interactionBridgeBuild,
  "interaction-trail-clear": interactionTrailClear,
  "objects-switches-doors": objectsSwitchesDoors,
  "objects-pressure-plates": objectsPressurePlates,
  "objects-moving-platforms": objectsMovingPlatforms,
  "objects-elevator": objectsElevator,
  "objects-collectibles": objectsCollectibles,
  "physics-surface-friction": physicsSurfaceFriction,
  "physics-gravity-zones": physicsGravityZones,
  "physics-water-currents": physicsWaterCurrents,
  "physics-destructible-support": physicsDestructibleSupport,
  "physics-falling-hazards": physicsFallingHazards,
  "terrain-cave-traverse": terrainCaveTraverse,
  "entities-pathfinding": entitiesPathfinding,
  "world-chunk-streaming": worldChunkStreaming,
  "world-edit-persistence": worldEditPersistence,
  "challenge-environmental-integration": challengeEnvironmentalIntegration,
} as const satisfies Record<string, () => LabVolumeLayout>

export type LabExtScenarioVolumeId = keyof typeof EXT_SCENARIO_BUILDERS

export function labBuildExtScenarioVolume(
  id: LabExtScenarioVolumeId
): LabVolumeLayout {
  return EXT_SCENARIO_BUILDERS[id]()
}

function entityInstall(
  generation: number,
  entities: readonly GameplayEntityDefinition[]
): void {
  gameplayInstallEntities(generation, entities)
  entitiesRuntimeReset(generation, entities)
}

export function labInstallExtScenarioGameplay(
  id: LabExtScenarioVolumeId,
  layout: LabVolumeLayout
): void {
  const generation = sessionGenerationFromLayout(layout)
  const { spawn } = layout
  resourcesRuntimeReset(generation)
  gameplayResetEntities()
  entitiesRuntimeReset(generation, [])
  worldEditClearHistory()
  gameplayInstallObjectives([])

  switch (id) {
    case "lifecycle-session-replace":
      break
    case "interaction-place-platform":
    case "interaction-excavation":
    case "interaction-push-pull":
    case "world-edit-persistence":
    case "world-chunk-streaming":
    case "physics-surface-friction":
    case "physics-gravity-zones":
    case "physics-destructible-support":
    case "interaction-bridge-build":
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(
            spawn,
            {
              "interaction-place-platform": 10,
              "interaction-excavation": 7,
              "interaction-push-pull": 8,
              "world-edit-persistence": 7,
              "world-chunk-streaming": 12,
              "physics-surface-friction": 12,
              "physics-gravity-zones": 6,
              "physics-destructible-support": 2,
              "interaction-bridge-build": 12,
            }[id],
            0
          ),
        },
      ])
      break
    case "interaction-trail-clear":
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 9, 0),
        },
      ])
      break
    case "physics-water-currents":
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 10, 0),
        },
      ])
      break
    case "entities-pathfinding":
      entityInstall(generation, [
        {
          id: "lab-wanderer",
          kind: "wanderer",
          tiles: [labTileOffset(spawn, 1, 1)],
          goal: labTileOffset(spawn, 10, 10),
        },
      ])
      layout.volume.placeBlock(
        labFloorCell(labTileOffset(spawn, 1, 1)),
        VOXEL_BLOCK.COLLECTIBLE
      )
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 10, 10),
        },
      ])
      break
    case "terrain-cave-traverse":
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 9, 0),
        },
      ])
      break
    case "objects-switches-doors":
      entityInstall(generation, [
        {
          id: "lab-switch-a",
          kind: "switch",
          tiles: [labTileOffset(spawn, 2, 0)],
          targets: [labTileOffset(spawn, 4, 0), labTileOffset(spawn, 4, 1)],
        },
      ])
      break
    case "objects-pressure-plates":
      entityInstall(generation, [
        {
          id: "lab-plate-a",
          kind: "pressure_plate",
          tiles: [labTileOffset(spawn, 2, -1)],
          targets: [labTileOffset(spawn, 5, 0), labTileOffset(spawn, 6, 0)],
        },
        {
          id: "lab-plate-b",
          kind: "pressure_plate",
          tiles: [labTileOffset(spawn, 2, 1)],
          targets: [labTileOffset(spawn, 5, 0), labTileOffset(spawn, 6, 0)],
        },
      ])
      break
    case "physics-falling-hazards":
      entityInstall(generation, [
        {
          id: "lab-hazard-spawner",
          kind: "hazard_spawner",
          tiles: [
            labTileOffset(spawn, 2, 0),
            labTileOffset(spawn, 4, 0),
            labTileOffset(spawn, 6, 0),
          ],
          periodMs: 2_200,
        },
      ])
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 8, 0),
        },
      ])
      break
    case "objects-moving-platforms":
      entityInstall(generation, [
        {
          id: "lab-platform-a",
          kind: "moving_platform",
          tiles: [labTileOffset(spawn, 3, 0)],
          waypoints: [
            labTileOffset(spawn, 3, 0),
            labTileOffset(spawn, 5, 0),
            labTileOffset(spawn, 7, 0),
          ],
        },
      ])
      gameplayInstallObjectives([
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 10, 0),
        },
      ])
      break
    case "objects-elevator":
      entityInstall(generation, [
        {
          id: "lab-elevator-a",
          kind: "elevator",
          tiles: [{ ...spawn }],
          targets: [labTileOffset(spawn, 1, 0)],
          floorCellY: [0, 2, 4],
        },
      ])
      break
    case "objects-collectibles":
      gameplayInstallObjectives([
        {
          id: "collect-all",
          kind: "collect_resources",
          title: "Collect every pickup",
          collectTarget: 5,
        },
      ])
      break
    case "challenge-environmental-integration":
      entityInstall(generation, [
        {
          id: "lab-switch-challenge",
          kind: "switch",
          tiles: [labTileOffset(spawn, 6, 0)],
          targets: [labTileOffset(spawn, 11, 0)],
        },
      ])
      gameplayInstallObjectives([
        {
          id: "visit-checkpoint",
          kind: "visit_checkpoint",
          title: "Activate checkpoint",
          tile: labTileOffset(spawn, 7, 0),
        },
        {
          id: "reach-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: labTileOffset(spawn, 14, 0),
        },
      ])
      break
    default: {
      const _exhaustive: never = id
      void _exhaustive
    }
  }
}
