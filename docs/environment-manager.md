# Environment Manager

Reusable procedural environment generation in `@modules/environment`, extending `modules/terrain` noise and `WorldVoxelVolume` — not a parallel world engine.

**Lab route:** [`/lab/environment`](../apps/web/app/lab/environment/page.tsx)

## Scope

| Area | Module location | Notes |
| ---- | --------------- | ----- |
| Biome registry (9 biomes) | `environment-biome-registry.ts` | Terrain, surfaces, vegetation, water, structures, exposure contracts |
| Seed terrain | `utils/environment-terrain-column.ts`, `environment-generate-tile.ts` | FBM height, cliffs, ravines, caves, rivers, lakes |
| Structures | `environment-structure-registry.ts`, `environment-place-structure.ts` | Voxel templates + placement rules |
| Water | Biome `water` + column filler | `water` blocks; currents via `VoxelBlockGameplayProperties.current` when biome sets `currentStrength` (placement hook for future flow tiles) |
| Environmental properties | `environment-properties.types.ts` | Temperature, humidity, wind, precipitation; day/night and weather **profile ids** only |
| Composition | `environment-sample-biome.ts`, `ENVIRONMENT_MIXED_BIOME_DEMO_CONFIG` | Regions with soft transitions |
| Metadata | `environment-serialize-metadata.ts` | Schema v1 JSON |
| Spawn validation | `environment-validate-spawn.ts` | Uses existing `worldValidateSpawnTile` |

Sky, fog, and lighting remain in `environment-compose-profile` / `--game-*` tokens ([`docs/environment.md`](./environment.md)).

## Biomes

`forest`, `jungle`, `mountains`, `valleys`, `desert`, `snowlands`, `swamps`, `caves`, `dungeons`.

Representative single-biome configs: `environmentCreateBiomeDemoConfig(biomeId)`.

## Generation API

```ts
import {
  environmentGenerateVolumeSync,
  environmentGenerateVolumeIncremental,
  environmentLoadSessionAsync,
} from "@modules/environment"

const { volume, result } = environmentGenerateVolumeSync(config)
await environmentLoadSessionAsync(config, { onProgress })
```

`EnvironmentWorldGenerationConfig` fields: `seed`, `widthTiles`, `depthTiles`, `terrainRoughness`, `generationDensity`, `composition`.

Size presets: `ENVIRONMENT_WORLD_SIZE_PRESETS` — 48 m, 128 m, 500 m, 1000 m per side.

## Algorithms (summary)

1. **Biome pick** — primary biome or weighted regions + low-frequency FBM jitter (`environmentSampleBiomeId`).
2. **Height** — `terrainFbm` with biome amplitude/frequency; valleys invert noise; mountains/cliffs steepen high samples; ravine mask along pseudo-river lines.
3. **Columns** — bedrock → subsurface → surface; cave carve by 3D noise threshold; dungeon grid carves interior rooms.
4. **Surface** — biome material table + vegetation noise (grass/dirt/stone/sand/ice/mud/leaves).
5. **Structures** — independent deterministic rolls per template id; cells stamped relative to surface.
6. **Water** — optional `waterLevelCells` fill plus river/lake height modifiers.

All sampling uses `modules/terrain` value noise / FBM (`terrainHash`, `terrainValueNoise`, `terrainFbm`).

## Performance limitations

| World size | Tiles | Typical strategy |
| ---------- | ----- | ---------------- |
| 48 × 48 | 2,304 | Sync batch in one `volume.batch` |
| 128 × 128 | 16,384 | Incremental default (512-tile batches, `setTimeout(0)` yield) |
| 500 × 500 | 250,000 | Incremental; expect multi-second main-thread cost — use lab diagnostics |
| 1000 × 1000 | 1,000,000 | Incremental; browser may hit memory/time limits; not recommended on low-end devices |

Chunk keys are marked loaded after generation so rendering matches `terrainGenerateVolume` behaviour.

## Integration contracts

- **Voxel** — blocks/materials from `@modules/voxel` registries only; 1 m cells unchanged.
- **World** — output is a `WorldVoxelVolume`; load via `worldAttemptAtomicSessionReplacement` (`environmentLoadSessionAsync`).
- **Player** — movement/friction/swim from existing block gameplay fields; no new physics engine.
- **Map** — compatible with `modules/map` sampling when session is bound (same as terrain lab).
- **Rendering** — `modules/scene` mesh pipeline unchanged.

## Terrain module bridge

`modules/terrain` remains the legacy **profile** API (`TerrainProfile`, `terrainGenerateVolume`). New worlds should prefer `EnvironmentWorldGenerationConfig`. Noise utilities are re-exported from `@modules/terrain` for shared deterministic sampling.