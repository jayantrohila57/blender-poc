import { create } from "zustand"

/** Presentation-only session preferences. Hook into the future save manager for persistence. */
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
