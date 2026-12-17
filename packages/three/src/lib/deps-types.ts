import type { PerspectiveCameraProps } from "@react-three/drei"
import type { RootState } from "@react-three/fiber"
import type * as THREE from "three"

/** Type-level check that three, R3F, and Drei resolve in this package. */
export type ThreeWorkspaceDeps = {
  three: typeof THREE
  fiberRootState: RootState
  dreiPerspectiveCameraProps: PerspectiveCameraProps
}
