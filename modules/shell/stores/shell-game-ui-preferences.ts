import { create } from "zustand"

/** Presentation-only preferences. Persistence is handled by the game's IndexedDB bridge. */
type GameUiPreferences = {
  showResourceHud: boolean
  showControlHints: boolean
  setShowResourceHud: (show: boolean) => void
  setShowControlHints: (show: boolean) => void
  reset: () => void
}
const defaults = { showResourceHud: true, showControlHints: true }
export const useGameUiPreferences = create<GameUiPreferences>((set) => ({
  ...defaults,
  setShowResourceHud: (showResourceHud) => set({ showResourceHud }),
  setShowControlHints: (showControlHints) => set({ showControlHints }),
  reset: () => set(defaults),
}))
