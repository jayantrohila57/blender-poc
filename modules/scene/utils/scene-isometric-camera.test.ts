import {
  sceneComputeIsometricCameraPosition,
  sceneFitOrthographicFrustum,
  sceneIsometricFrustumHeightMeters,
} from "@modules/scene/utils/scene-isometric-camera"
import type { OrthographicCamera } from "@workspace/three"
import { describe, expect, it, vi } from "vitest"

describe("scene isometric camera helpers", () => {
  it("scales frustum height with ground size", () => {
    expect(sceneIsometricFrustumHeightMeters(10)).toBeCloseTo(10 * Math.SQRT2 * 1.28)
  })

  it("computes camera position from spherical coordinates", () => {
    const [x, y, z] = sceneComputeIsometricCameraPosition(10, 0, Math.PI / 4)
    expect(y).toBeCloseTo(10 * Math.sin(Math.PI / 4))
    expect(Math.hypot(x, z)).toBeCloseTo(10 * Math.cos(Math.PI / 4))
  })

  it("fits orthographic frustum to aspect ratio", () => {
    const camera = {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      updateProjectionMatrix: vi.fn(),
    } as OrthographicCamera
    sceneFitOrthographicFrustum(camera, 16 / 9, 36)
    expect(camera.top).toBe(18)
    expect(camera.right).toBeCloseTo((36 * (16 / 9)) / 2)
    expect(camera.updateProjectionMatrix).toHaveBeenCalled()
  })
})