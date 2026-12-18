"use client"

import type { GameEnvironmentTokens } from "@modules/environment"

type SceneEnvironmentLightingProps = Readonly<{
  environment: GameEnvironmentTokens
}>

/** Scene lighting/fog driven by `--game-*` environment tokens (not app theme). */
export function SceneEnvironmentLighting({
  environment,
}: SceneEnvironmentLightingProps) {
  return (
    <>
      <ambientLight
        color={environment.ambientLight}
        intensity={environment.ambientLightIntensity}
      />
      <directionalLight
        color={environment.directionalLight}
        intensity={environment.directionalLightIntensity}
        position={[12, 18, 8]}
      />
      {environment.fogDensity > 0 ? (
        <fogExp2
          attach="fog"
          args={[environment.fog, environment.fogDensity]}
        />
      ) : null}
    </>
  )
}
