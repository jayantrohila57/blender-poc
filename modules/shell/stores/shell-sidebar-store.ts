import { create } from "zustand"

type ShellSidebarStore = {
  leftOpen: boolean
  rightOpen: boolean
  setLeftOpen: (open: boolean) => void
  setRightOpen: (open: boolean) => void
  toggleLeft: () => void
  toggleRight: () => void
}

export const useShellSidebarStore = create<ShellSidebarStore>((set) => ({
  leftOpen: true,
  rightOpen: true,

  setLeftOpen: (leftOpen) => {
    set({ leftOpen })
  },

  setRightOpen: (rightOpen) => {
    set({ rightOpen })
  },

  toggleLeft: () => {
    set((state) => ({ leftOpen: !state.leftOpen }))
  },

  toggleRight: () => {
    set((state) => ({ rightOpen: !state.rightOpen }))
  },
}))
