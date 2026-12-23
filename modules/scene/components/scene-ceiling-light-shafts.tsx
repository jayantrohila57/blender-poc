"use client"

import {
  type EnvironmentLightShaft,
  useEnvironmentLevelBiome,
} from "@modules/environment"
import { usePlayerStore } from "@modules/player"
import { VOXEL_CHUNK_SIZE, voxelTileToWorldPosition } from "@modules/voxel"
import {
  AdditiveBlending,
  Color,
  type Object3D,
  Quaternion,
  type SpotLight,
  Vector3,
} from "@workspace/three"
import { useLayoutEffect, useMemo, useRef } from "react"

const VERTEX = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vUv=uv;
  vec4 pos=modelViewMatrix*vec4(position,1.0);
  vNormal=normalize(normalMatrix*normal);
  vView=normalize(-pos.xyz);
  gl_Position=projectionMatrix*pos;
}`
const BEAM = `
uniform vec3 lightColor;
uniform float strength;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float edge=pow(abs(dot(normalize(vNormal),normalize(vView))),1.4);
  float height=smoothstep(0.0,0.24,vUv.y)*(1.0-smoothstep(0.94,1.0,vUv.y));
  float bands=0.73+0.17*sin(vUv.x*58.0+vUv.y*2.1)+0.10*sin(vUv.x*123.0-vUv.y*1.4);
  gl_FragColor=vec4(lightColor,strength*edge*height*bands);
}`

function LightShaft({ shaft }: Readonly<{ shaft: EnvironmentLightShaft }>) {
  const target = useRef<Object3D>(null)
  const light = useRef<SpotLight>(null)
  const { position, rotation, length, origin, end, filaments } = useMemo(() => {
    const tile = voxelTileToWorldPosition(shaft.tile)
    const end = new Vector3(tile.x, 0.035, tile.z)
    const origin = end
      .clone()
      .add(new Vector3(shaft.offset[0], shaft.height, shaft.offset[1]))
    const axis = origin.clone().sub(end)
    const lateral = new Vector3(-axis.z, 0, axis.x).normalize()
    const position = origin.clone().add(end).multiplyScalar(0.5)
    return {
      filaments: [-0.36, 0.27].map((offset) =>
        position.clone().addScaledVector(lateral, shaft.radius * offset)
      ),
      origin,
      end,
      length: axis.length(),
      position,
      rotation: new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        axis.normalize()
      ),
    }
  }, [shaft])
  const beam = useMemo(
    () => ({
      lightColor: { value: new Color(shaft.color) },
      strength: { value: 0.135 },
    }),
    [shaft.color]
  )
  const core = useMemo(
    () => ({
      lightColor: { value: new Color(shaft.color) },
      strength: { value: 0.105 },
    }),
    [shaft.color]
  )
  const dust = useMemo(() => {
    const values = new Float32Array(96)
    for (let i = 0; i < 32; i++) {
      const t = (i + 0.7) / 32
      const angle = i * 2.399963
      const r = (0.12 + Math.abs(Math.sin(i * 12.72)) * 0.55) * shaft.radius
      values.set(
        [Math.cos(angle) * r, (t - 0.5) * length, Math.sin(angle) * r],
        i * 3
      )
    }
    return values
  }, [length, shaft.radius])
  useLayoutEffect(() => {
    if (light.current && target.current) light.current.target = target.current
  }, [])
  return (
    <group>
      <object3D ref={target} position={end} />
      <spotLight
        ref={light}
        position={origin}
        color={shaft.color}
        intensity={shaft.intensity * 1.65}
        distance={length + 8}
        angle={Math.atan((shaft.radius * 2.3) / length)}
        penumbra={1}
        decay={2}
        castShadow={false}
      />
      <mesh position={position} quaternion={rotation} renderOrder={4}>
        <cylinderGeometry
          args={[shaft.radius * 0.66, shaft.radius * 1.05, length, 24, 1, true]}
        />
        <shaderMaterial
          uniforms={beam}
          vertexShader={VERTEX}
          fragmentShader={BEAM}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      {filaments.map((point, i) => (
        <mesh
          key={i === 0 ? "left" : "right"}
          position={point}
          quaternion={rotation}
          renderOrder={4}
        >
          <cylinderGeometry
            args={[
              shaft.radius * (i === 0 ? 0.13 : 0.2),
              shaft.radius * (i === 0 ? 0.22 : 0.29),
              length,
              16,
              1,
              true,
            ]}
          />
          <shaderMaterial
            uniforms={core}
            vertexShader={VERTEX}
            fragmentShader={BEAM}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}
      <points position={position} quaternion={rotation} renderOrder={4}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.045}
          color={shaft.color}
          transparent
          opacity={0.38}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  )
}

/** Fixed, registry-authored apertures; only the nearest few contribute lights and meshes. */
export function SceneCeilingLightShafts() {
  const shafts = useEnvironmentLevelBiome((s) => s.lightShafts)
  const cx = usePlayerStore((s) =>
    Math.floor(s.tilePosition.tileX / VOXEL_CHUNK_SIZE)
  )
  const cz = usePlayerStore((s) =>
    Math.floor(s.tilePosition.tileZ / VOXEL_CHUNK_SIZE)
  )
  const nearby = useMemo(() => {
    const x = (cx + 0.5) * VOXEL_CHUNK_SIZE,
      z = (cz + 0.5) * VOXEL_CHUNK_SIZE
    return shafts
      .filter(
        (s) =>
          Math.abs(s.tile.tileX - x) < 45 && Math.abs(s.tile.tileZ - z) < 45
      )
      .map((s) => ({
        shaft: s,
        distance: Math.hypot(s.tile.tileX - x, s.tile.tileZ - z),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3)
      .map((s) => s.shaft)
  }, [shafts, cx, cz])
  return (
    <>
      {nearby.map((shaft) => (
        <LightShaft key={shaft.id} shaft={shaft} />
      ))}
    </>
  )
}
