import type {
  AssetCatalogueCategoryId,
  AssetCatalogueEntry,
} from "@assets/catalogue"
import { GAME_CONTENT_REGISTRY } from "./game-content-registry"
import { GAME_LEVEL_REGISTRY } from "./game-level-registry"

const { world, player } = GAME_CONTENT_REGISTRY

function definitionEntry(
  id: string,
  category: AssetCatalogueCategoryId,
  title: string,
  description: string,
  source: string,
  values: object
): AssetCatalogueEntry {
  return {
    id,
    category,
    title,
    description,
    tags: [source],
    definition: { source, values },
  }
}

const previewableAssetIds = new Set(
  [...GAME_CONTENT_REGISTRY.cases.values()].map((entry) => entry.assetId)
)

const cataloguedAssetIds = new Set(
  GAME_CONTENT_REGISTRY.assets.map((entry) => entry.id)
)

/** Library reads production definitions directly, alongside previewable assets. */
export const GAME_LIBRARY_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...GAME_CONTENT_REGISTRY.assets.map((entry) => {
    if (!entry.id.startsWith("material:") || previewableAssetIds.has(entry.id))
      return entry
    const material = Object.entries(world.materials).find(
      ([id]) => `material:${id}` === entry.id
    )?.[1]
    return material
      ? {
          ...entry,
          definition: { source: "Voxel materials", values: material },
        }
      : entry
  }),
  ...Object.values(world.blocks)
    .filter((entry) => !cataloguedAssetIds.has(`block:${entry.id}`))
    .map((entry) =>
      definitionEntry(
        `block:${entry.id}`,
        "blocks",
        entry.displayName,
        "Registered non-renderable voxel block.",
        "Voxel blocks",
        entry
      )
    ),
  ...Object.entries(world.materials)
    .filter(([id]) => !cataloguedAssetIds.has(`material:${id}`))
    .map(([id, entry]) =>
      definitionEntry(
        `material:${id}`,
        "materials",
        id,
        "Registered non-renderable voxel material.",
        "Voxel materials",
        entry
      )
    ),
  ...Object.values(world.biomes).map((entry) =>
    definitionEntry(
      `biome:${entry.id}`,
      "terrain-environments",
      `${entry.label} biome`,
      "Registered biome generation properties.",
      "Environment biome registry",
      entry
    )
  ),
  ...Object.values(world.terrain).map((entry) =>
    definitionEntry(
      `terrain:${entry.id}`,
      "terrain-environments",
      `${entry.label} terrain`,
      "Registered terrain-generation profile.",
      "Terrain profiles",
      entry
    )
  ),
  ...world.structures.map((entry) =>
    definitionEntry(
      `structure:${entry.id}`,
      "vegetation-structures",
      entry.label,
      "Production structure cell layout and placement rules.",
      "Environment structure templates",
      entry
    )
  ),
  ...Object.entries(world.sizePresets).map(([id, entry]) =>
    definitionEntry(
      `world-size:${id}`,
      "world-sizes",
      entry.label,
      "Registered world size preset.",
      "Environment world sizes",
      entry
    )
  ),
  definitionEntry(
    "voxel:units",
    "world-metrics",
    "Voxel units",
    "Shared voxel unit dimensions.",
    "Voxel units",
    world.units
  ),
  ...Object.entries(world.faces).map(([id, entry]) =>
    definitionEntry(
      `face:${id}`,
      "world-metrics",
      `Face ${id}`,
      "Registered voxel lattice face direction.",
      "Voxel faces",
      entry
    )
  ),
  definitionEntry(
    `environment:${world.environment.id}`,
    "lighting-weather",
    world.environment.label,
    "Shared game environment tokens.",
    "Environment profile",
    world.environment
  ),
  ...(
    [
      ["hp", "Health (HP)"],
      ["ep", "Energy (EP)"],
      ["mp", "Mana (MP)"],
      ["regeneration", "Regeneration"],
      ["properties", "Secondary properties"],
    ] as const
  ).map(([id, title]) =>
    definitionEntry(
      `attribute:${id}`,
      "player-attributes",
      title,
      "Registered initial player attribute configuration.",
      "Player attributes",
      player.attributes[id]
    )
  ),
  ...Object.entries(player.movements).map(([id, entry]) =>
    definitionEntry(
      `movement:${id}`,
      "player-movement",
      entry.label,
      entry.description,
      "Player movement registry",
      {
        ...entry,
        defaults: Object.fromEntries(
          entry.tuning.map((key) => [key, player.movementDefaults[key]])
        ),
      }
    )
  ),
  ...Object.values(player.abilities).map((entry) =>
    definitionEntry(
      `ability:${entry.id}`,
      "abilities-elemental",
      entry.label,
      entry.description,
      "Ability registry",
      entry
    )
  ),
  ...Object.values(player.elements).map((entry) =>
    definitionEntry(
      `element:${entry.id}`,
      "elements",
      entry.displayName,
      entry.description,
      "Element registry",
      entry
    )
  ),
  ...Object.values(player.statusEffects).map((entry) =>
    definitionEntry(
      `status-effect:${entry.id}`,
      "status-effects",
      entry.label,
      `${entry.polarity} gameplay status effect.`,
      "Status effect registry",
      entry
    )
  ),
  ...player.compositions.map((entry) =>
    definitionEntry(
      `composition:${entry.recipeId}`,
      "ability-compositions",
      entry.recipeId.replace(/^composed:/, "").replaceAll("-", " "),
      "Future composition contract (not executable).",
      "Ability composition contracts",
      entry
    )
  ),
  ...Object.values(GAME_LEVEL_REGISTRY).map((entry) =>
    definitionEntry(
      `level:${entry.id}`,
      "levels",
      entry.label,
      "Registered level configuration and selected capabilities.",
      "Game level registry",
      entry
    )
  ),
]

const byId = new Map(GAME_LIBRARY_ENTRIES.map((entry) => [entry.id, entry]))

export function gameLibraryEntryById(
  id: string
): AssetCatalogueEntry | undefined {
  return byId.get(id)
}
