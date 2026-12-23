import type { VoxelTileCoord } from "@modules/voxel"

type Part = Readonly<{
  offset: readonly [number, number, number]
  size: readonly [number, number, number]
  color: string
  glow?: boolean
  shape?: "faceted-rock" | "crystal-prism"
}>
/** Tiny non-blocking surface props, expressed in tile units; large formations remain physical voxels. */
export const ENVIRONMENT_DECORATION_REGISTRY = {
  moss: [
    {
      offset: [-0.2, 0.035, -0.13],
      size: [0.43, 0.07, 0.38],
      color: "#50744a",
    },
    { offset: [0.18, 0.05, 0.13], size: [0.34, 0.1, 0.29], color: "#78945f" },
    { offset: [0.02, 0.07, -0.11], size: [0.24, 0.14, 0.19], color: "#3a593c" },
  ],
  fungus: [
    { offset: [-0.15, 0.16, 0], size: [0.08, 0.32, 0.08], color: "#c5bca5" },
    {
      offset: [-0.15, 0.34, 0],
      size: [0.29, 0.16, 0.29],
      color: "#8dbea6",
      glow: true,
    },
    { offset: [0.19, 0.1, 0.11], size: [0.07, 0.2, 0.07], color: "#c5bca5" },
    {
      offset: [0.19, 0.22, 0.11],
      size: [0.21, 0.12, 0.21],
      color: "#b7dad1",
      glow: true,
    },
  ],
  crystal: [
    {
      offset: [-0.13, 0.27, 0],
      size: [0.21, 0.54, 0.21],
      shape: "crystal-prism",
      color: "#80c7e9",
      glow: true,
    },
    {
      offset: [0.13, 0.18, 0.14],
      size: [0.18, 0.36, 0.18],
      shape: "crystal-prism",
      color: "#b9e8f5",
      glow: true,
    },
    {
      offset: [0.2, 0.09, -0.13],
      size: [0.17, 0.18, 0.17],
      shape: "crystal-prism",
      color: "#4f99c6",
      glow: true,
    },
    {
      offset: [0, 0.035, 0],
      size: [0.5, 0.07, 0.48],
      shape: "faceted-rock",
      color: "#788b9b",
    },
  ],
  gravel: [
    {
      offset: [-0.15, 0.095, -0.08],
      size: [0.28, 0.19, 0.26],
      shape: "faceted-rock",
      color: "#737981",
    },
    {
      offset: [0.2, 0.065, 0.13],
      size: [0.19, 0.13, 0.2],
      shape: "faceted-rock",
      color: "#a0a3a4",
    },
    {
      offset: [0.05, 0.045, -0.24],
      size: [0.14, 0.09, 0.13],
      shape: "faceted-rock",
      color: "#5c656d",
    },
  ],
  fossil: [
    { offset: [0, 0.025, 0], size: [0.49, 0.05, 0.1], color: "#b2a797" },
    { offset: [-0.13, 0.03, 0.13], size: [0.1, 0.06, 0.25], color: "#c3b9a7" },
    { offset: [0.11, 0.03, 0.1], size: [0.09, 0.06, 0.2], color: "#c3b9a7" },
    { offset: [0.24, 0.04, -0.08], size: [0.16, 0.08, 0.16], color: "#cfc5b7" },
  ],
  flowstone: [
    {
      offset: [0, 0.08, 0],
      size: [0.53, 0.16, 0.46],
      shape: "faceted-rock",
      color: "#aba191",
    },
    {
      offset: [-0.04, 0.21, 0.03],
      size: [0.36, 0.16, 0.31],
      shape: "faceted-rock",
      color: "#c6baa4",
    },
    {
      offset: [-0.03, 0.34, 0.02],
      size: [0.2, 0.12, 0.19],
      shape: "faceted-rock",
      color: "#d1c6b5",
    },
  ],
} as const satisfies Record<string, readonly Part[]>
export type EnvironmentDecorationKind =
  keyof typeof ENVIRONMENT_DECORATION_REGISTRY
export type EnvironmentDecorationPlacement = Readonly<{
  id: string
  kind: EnvironmentDecorationKind
  tile: VoxelTileCoord
  scale?: number
}>
