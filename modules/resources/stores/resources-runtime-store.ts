import { create } from "zustand"

export type ResourcesRuntimeState = {
  sessionGeneration: number
  blocks: number
  collectibles: number
}

export const useResourcesRuntime = create<ResourcesRuntimeState>(() => ({
  sessionGeneration: 0,
  blocks: 0,
  collectibles: 0,
}))

export function resourcesRuntimeReset(sessionGeneration: number): void {
  useResourcesRuntime.setState({
    sessionGeneration,
    blocks: 0,
    collectibles: 0,
  })
}

export function resourcesAdjust(delta: {
  blocks?: number
  collectibles?: number
}): void {
  useResourcesRuntime.setState((state) => ({
    blocks: Math.max(0, state.blocks + (delta.blocks ?? 0)),
    collectibles: Math.max(0, state.collectibles + (delta.collectibles ?? 0)),
  }))
}
