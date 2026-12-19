"use client"

import {
  type MapManager,
  mapCreateManager,
} from "@modules/map/utils/map-manager"
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react"

const MapManagerContext = createContext<MapManager | null>(null)

type MapManagerProviderProps = Readonly<{
  children: ReactNode
}>

export function MapManagerProvider({ children }: MapManagerProviderProps) {
  const managerRef = useRef<MapManager | null>(null)
  if (!managerRef.current) {
    managerRef.current = mapCreateManager()
  }
  const manager = managerRef.current

  useEffect(() => {
    return () => {
      manager.dispose()
    }
  }, [manager])

  const value = useMemo(() => manager, [manager])

  return (
    <MapManagerContext.Provider value={value}>
      {children}
    </MapManagerContext.Provider>
  )
}

export function useMapManager(): MapManager {
  const manager = useContext(MapManagerContext)
  if (!manager) {
    throw new Error("useMapManager requires MapManagerProvider")
  }
  return manager
}
