import type {
  VoxelFaceDefinition,
  VoxelFaceId,
} from "@modules/voxel/voxel-face.types"

const VOXEL_FACE_DEFINITION_LIST = [
  {
    id: "positiveX",
    axis: "x",
    sign: 1,
    neighborDelta: { cellX: 1, cellY: 0, cellZ: 0 },
    oppositeFaceId: "negativeX",
  },
  {
    id: "negativeX",
    axis: "x",
    sign: -1,
    neighborDelta: { cellX: -1, cellY: 0, cellZ: 0 },
    oppositeFaceId: "positiveX",
  },
  {
    id: "positiveY",
    axis: "y",
    sign: 1,
    neighborDelta: { cellX: 0, cellY: 1, cellZ: 0 },
    oppositeFaceId: "negativeY",
  },
  {
    id: "negativeY",
    axis: "y",
    sign: -1,
    neighborDelta: { cellX: 0, cellY: -1, cellZ: 0 },
    oppositeFaceId: "positiveY",
  },
  {
    id: "positiveZ",
    axis: "z",
    sign: 1,
    neighborDelta: { cellX: 0, cellY: 0, cellZ: 1 },
    oppositeFaceId: "negativeZ",
  },
  {
    id: "negativeZ",
    axis: "z",
    sign: -1,
    neighborDelta: { cellX: 0, cellY: 0, cellZ: -1 },
    oppositeFaceId: "positiveZ",
  },
] as const satisfies readonly VoxelFaceDefinition[]

export const VOXEL_FACE_IDS = VOXEL_FACE_DEFINITION_LIST.map(
  (face) => face.id
) as VoxelFaceId[]

export const VOXEL_FACE_BY_ID: Readonly<
  Record<VoxelFaceId, VoxelFaceDefinition>
> = Object.fromEntries(
  VOXEL_FACE_DEFINITION_LIST.map((face) => [face.id, face])
) as Record<VoxelFaceId, VoxelFaceDefinition>

export function voxelGetFaceDefinition(
  faceId: VoxelFaceId
): VoxelFaceDefinition {
  return VOXEL_FACE_BY_ID[faceId]
}

export function voxelGetOppositeFaceId(faceId: VoxelFaceId): VoxelFaceId {
  return VOXEL_FACE_BY_ID[faceId].oppositeFaceId
}

export function voxelValidateFaceRegistry(
  faces: readonly VoxelFaceDefinition[] = VOXEL_FACE_DEFINITION_LIST
): void {
  if (faces.length !== 6) {
    throw new Error("Voxel face registry must define exactly six faces.")
  }

  const ids = new Set<VoxelFaceId>()
  for (const face of faces) {
    if (ids.has(face.id)) {
      throw new Error(`Duplicate voxel face id: ${face.id}`)
    }
    ids.add(face.id)

    const { neighborDelta } = face
    const magnitude =
      Math.abs(neighborDelta.cellX) +
      Math.abs(neighborDelta.cellY) +
      Math.abs(neighborDelta.cellZ)
    if (magnitude !== 1) {
      throw new Error(`Face ${face.id} neighbor delta must be a unit step.`)
    }

    const opposite = VOXEL_FACE_BY_ID[face.oppositeFaceId]
    if (opposite.oppositeFaceId !== face.id) {
      throw new Error(`Face ${face.id} opposite mapping is not reciprocal.`)
    }
  }
}

// Validate at module load.
voxelValidateFaceRegistry()
