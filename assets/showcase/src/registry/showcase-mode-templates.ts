import type {
  ShowcaseConditionsDefinition,
  ShowcaseModeDefinition,
} from "../contracts/showcase.types"

const DEFAULT_CONDITIONS: ShowcaseConditionsDefinition = {
  lighting: ["daylight", "night", "morning", "evening"],
  weather: ["clear"],
  cameras: ["isometric", "top", "front", "side"],
  gridSizes: [7, 10, 14, 20],
  showGrid: true,
  previewOpacity: true,
}

export function showcaseDefaultConditions(): ShowcaseConditionsDefinition {
  return DEFAULT_CONDITIONS
}

const TERRAIN_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [
      { id: "single", label: "Single", scenePresetId: "single" },
      { id: "cluster", label: "Cluster", scenePresetId: "cluster" },
    ],
  },
  {
    id: "surface",
    label: "Surface",
    variants: [
      { id: "flat", label: "Flat", scenePresetId: "flat" },
      { id: "patch", label: "Patch", scenePresetId: "patch" },
      { id: "mixed", label: "Mixed", scenePresetId: "mixed" },
    ],
  },
  {
    id: "terrain",
    label: "Terrain",
    variants: [
      { id: "flat", label: "Flat", scenePresetId: "flat" },
      { id: "stepped", label: "Stepped", scenePresetId: "stepped" },
      { id: "hill", label: "Hill", scenePresetId: "hill" },
    ],
  },
  {
    id: "environment",
    label: "Environment",
    variants: [
      { id: "riverbank", label: "Riverbank", scenePresetId: "riverbank" },
      { id: "forest", label: "Forest", scenePresetId: "forest" },
      { id: "rocky", label: "Rocky", scenePresetId: "rocky" },
    ],
  },
]

const STRUCTURAL_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [
      { id: "single", label: "Single", scenePresetId: "single" },
      { id: "cluster", label: "Cluster", scenePresetId: "cluster" },
    ],
  },
  {
    id: "surface",
    label: "Surface",
    variants: [
      { id: "horizontal", label: "Horizontal", scenePresetId: "horizontal" },
      { id: "vertical", label: "Vertical", scenePresetId: "vertical" },
    ],
  },
  {
    id: "structure",
    label: "Structure",
    variants: [
      { id: "wall", label: "Wall", scenePresetId: "wall" },
      { id: "platform", label: "Platform", scenePresetId: "platform" },
      { id: "bridge", label: "Bridge", scenePresetId: "bridge" },
    ],
  },
  {
    id: "environment",
    label: "Environment",
    variants: [
      { id: "indoor", label: "Indoor", scenePresetId: "indoor" },
      { id: "outdoor", label: "Outdoor", scenePresetId: "outdoor" },
      { id: "cave", label: "Cave", scenePresetId: "cave" },
    ],
  },
]

const WATER_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [
      { id: "single", label: "Single", scenePresetId: "single" },
      { id: "cluster", label: "Cluster", scenePresetId: "cluster" },
    ],
  },
  {
    id: "surface",
    label: "Surface",
    variants: [
      { id: "shallow", label: "Shallow", scenePresetId: "shallow" },
      { id: "deep", label: "Deep", scenePresetId: "deep" },
    ],
  },
  {
    id: "water-body",
    label: "Water body",
    variants: [
      { id: "pond", label: "Pond", scenePresetId: "pond" },
      { id: "river", label: "River", scenePresetId: "river" },
      { id: "lake", label: "Lake", scenePresetId: "lake" },
    ],
  },
  {
    id: "flow",
    label: "Flow",
    variants: [
      { id: "current", label: "Current", scenePresetId: "current" },
      { id: "waterfall", label: "Waterfall", scenePresetId: "waterfall" },
    ],
  },
]

const ICE_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [
      { id: "single", label: "Single", scenePresetId: "single" },
      { id: "cluster", label: "Cluster", scenePresetId: "cluster" },
    ],
  },
  {
    id: "surface",
    label: "Surface",
    variants: [
      { id: "flat", label: "Flat", scenePresetId: "flat" },
      { id: "mixed", label: "Mixed", scenePresetId: "mixed" },
    ],
  },
  {
    id: "terrain",
    label: "Terrain",
    variants: [
      { id: "stepped", label: "Stepped", scenePresetId: "stepped" },
      {
        id: "frozen-surface",
        label: "Frozen surface",
        scenePresetId: "frozen-surface",
      },
    ],
  },
  {
    id: "environment",
    label: "Environment",
    variants: [
      {
        id: "frozen-lake",
        label: "Frozen lake",
        scenePresetId: "frozen-lake",
      },
      {
        id: "snow-terrain",
        label: "Snow terrain",
        scenePresetId: "snow-terrain",
      },
    ],
  },
]

const INTERACTIVE_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [{ id: "default", label: "Default", scenePresetId: "default" }],
  },
  {
    id: "usage",
    label: "Usage",
    variants: [
      {
        id: "usage-context",
        label: "Placement context",
        scenePresetId: "usage-context",
      },
    ],
  },
  {
    id: "states",
    label: "States",
    variants: [{ id: "default", label: "Default", scenePresetId: "default" }],
  },
  {
    id: "environment",
    label: "Environment",
    variants: [
      { id: "outdoor", label: "Outdoor", scenePresetId: "outdoor" },
      { id: "indoor", label: "Indoor", scenePresetId: "indoor" },
    ],
  },
]

const VEGETATION_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [{ id: "single", label: "Single", scenePresetId: "single" }],
  },
  {
    id: "cluster",
    label: "Cluster",
    variants: [
      { id: "sparse", label: "Sparse", scenePresetId: "sparse" },
      { id: "dense", label: "Dense", scenePresetId: "dense" },
    ],
  },
  {
    id: "environment",
    label: "Environment",
    variants: [
      { id: "forest", label: "Forest", scenePresetId: "forest" },
      { id: "mixed", label: "Mixed terrain", scenePresetId: "mixed" },
    ],
  },
]

const LIGHTING_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [{ id: "default", label: "Default", scenePresetId: "default" }],
  },
  {
    id: "placement",
    label: "Placement",
    variants: [
      { id: "ground", label: "Ground", scenePresetId: "ground" },
      { id: "wall", label: "Wall", scenePresetId: "wall" },
    ],
  },
  {
    id: "environment",
    label: "Environment",
    variants: [
      { id: "indoor", label: "Indoor", scenePresetId: "indoor" },
      { id: "outdoor", label: "Outdoor", scenePresetId: "outdoor" },
      { id: "cave", label: "Cave", scenePresetId: "cave" },
    ],
  },
  {
    id: "conditions",
    label: "Conditions",
    variants: [
      { id: "outdoor", label: "Daylight context", scenePresetId: "outdoor" },
      { id: "cave", label: "Night context", scenePresetId: "cave" },
    ],
  },
]

const GENERIC_MODES: readonly ShowcaseModeDefinition[] = [
  {
    id: "individual",
    label: "Individual",
    variants: [
      { id: "single", label: "Single", scenePresetId: "single" },
      { id: "cluster", label: "Cluster", scenePresetId: "cluster" },
    ],
  },
  {
    id: "surface",
    label: "Surface",
    variants: [{ id: "flat", label: "Flat", scenePresetId: "flat" }],
  },
]

export type ShowcaseMaterialProfile =
  | "terrain"
  | "structural"
  | "water"
  | "ice"
  | "interactive"
  | "vegetation"
  | "lighting"
  | "generic"

export function showcaseMaterialProfile(
  materialId: string
): ShowcaseMaterialProfile {
  if (
    materialId === "voxel-grass" ||
    materialId === "voxel-dirt" ||
    materialId === "voxel-sand" ||
    materialId === "voxel-stone" ||
    materialId === "voxel-mud" ||
    materialId === "voxel-bedrock"
  ) {
    return "terrain"
  }
  if (
    materialId === "voxel-wood" ||
    materialId === "voxel-glass" ||
    materialId === "voxel-platform" ||
    materialId === "voxel-crate"
  ) {
    return "structural"
  }
  if (
    materialId === "voxel-water" ||
    materialId === "voxel-current" ||
    materialId === "voxel-waterfall"
  ) {
    return "water"
  }
  if (materialId === "voxel-ice") return "ice"
  if (
    materialId === "voxel-switch" ||
    materialId === "voxel-door" ||
    materialId === "voxel-plate" ||
    materialId === "voxel-collectible" ||
    materialId === "voxel-checkpoint" ||
    materialId === "voxel-destination" ||
    materialId === "voxel-hazard"
  ) {
    return "interactive"
  }
  if (materialId === "voxel-foliage" || materialId === "voxel-flower") {
    return "vegetation"
  }
  if (materialId === "voxel-torch") return "lighting"
  return "generic"
}

export function showcaseModesForProfile(
  profile: ShowcaseMaterialProfile
): readonly ShowcaseModeDefinition[] {
  switch (profile) {
    case "terrain":
      return TERRAIN_MODES
    case "structural":
      return STRUCTURAL_MODES
    case "water":
      return WATER_MODES
    case "ice":
      return ICE_MODES
    case "interactive":
      return INTERACTIVE_MODES
    case "vegetation":
      return VEGETATION_MODES
    case "lighting":
      return LIGHTING_MODES
    default:
      return GENERIC_MODES
  }
}
