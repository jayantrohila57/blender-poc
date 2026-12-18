"use client"

import type { ResolvedEnvironmentLighting } from "@modules/environment/environment-lighting.types"

type SceneEnvironmentLightingProps = Readonly<{
  lighting: ResolvedEnvironmentLighting
}>

export function SceneEnvironmentLighting({
  lighting,
}: SceneEnvironmentLightingProps) {
  const { ambient, directional, fog } = lighting

  return (
    <>
      {ambient.enabled ? (
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
      ) : null}
      {directional.enabled ? (
        <directionalLight
          castShadow={directional.castShadow}
          color={directional.color}
          intensity={directional.intensity}
          position={directional.position}
          shadow-mapSize={[
            directional.shadowMapSize,
            directional.shadowMapSize,
          ]}
          shadow-camera-far={directional.shadowCameraSize * 4}
          shadow-camera-left={-directional.shadowCameraSize}
          shadow-camera-right={directional.shadowCameraSize}
          shadow-camera-top={directional.shadowCameraSize}
          shadow-camera-bottom={-directional.shadowCameraSize}
          shadow-camera-near={0.5}
        />
      ) : null}
      {fog.enabled ? (
        <fogExp2 attach="fog" args={[fog.color, fog.density]} />
      ) : null}
    </>
  )
}
