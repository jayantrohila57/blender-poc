/**
 * `@workspace/three` — Three.js, R3F, and Drei adapters (no app or game logic).
 */
export const WORKSPACE_THREE_PACKAGE = "@workspace/three" as const

export type { OrbitControlsProps } from "@react-three/drei"
export { Grid, OrbitControls } from "@react-three/drei"
export type { ThreeElements } from "@react-three/fiber"
export {
  Canvas,
  useFrame,
  useThree,
} from "@react-three/fiber"
export type {
  CuboidColliderProps,
  PhysicsProps,
  RapierRigidBody,
  RigidBodyProps,
} from "@workspace/three/rapier"
export {
  CuboidCollider,
  Physics,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  useRapier,
} from "@workspace/three/rapier"
export {
  webglGpuTimerBegin,
  webglGpuTimerConsume,
  webglGpuTimerEnd,
  webglGpuTimerIsSupported,
} from "@workspace/three/webgl-gpu-timer"
export type {
  Camera,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
} from "three"
export {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  GridHelper,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  MOUSE,
  NoToneMapping,
  OrthographicCamera,
  Quaternion,
  RGBAFormat,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three"
