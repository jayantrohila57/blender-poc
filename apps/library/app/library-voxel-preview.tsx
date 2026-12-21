"use client"

import {
  SCENE_ISOMETRIC_CAMERA,
  SceneGroundGrid,
  sceneComputeIsometricCameraPosition,
} from "@modules/scene"
import { VOXEL_UNIT } from "@modules/voxel"
import { Canvas, useThree } from "@workspace/three"
import { useEffect } from "react"

const position = sceneComputeIsometricCameraPosition(
  10,
  SCENE_ISOMETRIC_CAMERA.horizontalAngleRadians,
  SCENE_ISOMETRIC_CAMERA.elevationRadians
)

function PreviewCamera() {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    camera.position.set(...position)
    camera.lookAt(0, VOXEL_UNIT.tileSizeMeters / 2, 0)
    camera.updateProjectionMatrix()
  }, [camera])
  return null
}

export function LibraryVoxelPreview({
  color,
  opacity,
}: {
  color: string
  opacity: number
}) {
  return (
    <div className="bg-muted/30 h-96 overflow-hidden rounded-lg border">
      <Canvas
        orthographic
        camera={{ position, zoom: 70, near: 0.1, far: 1000 }}
      >
        <PreviewCamera />
        <ambientLight intensity={1.2} />
        <directionalLight position={[8, 12, 5]} intensity={2} />
        <SceneGroundGrid
          color="#777777"
          sizeMeters={256 * VOXEL_UNIT.tileSizeMeters}
          elevationMeters={0}
        />
        <mesh position={[0, VOXEL_UNIT.tileSizeMeters / 2, 0]}>
          <boxGeometry
            args={[
              VOXEL_UNIT.tileSizeMeters,
              VOXEL_UNIT.tileSizeMeters,
              VOXEL_UNIT.tileSizeMeters,
            ]}
          />
          <meshLambertMaterial
            color={color}
            opacity={opacity}
            transparent={opacity < 1}
          />
        </mesh>
      </Canvas>
    </div>
  )
}
