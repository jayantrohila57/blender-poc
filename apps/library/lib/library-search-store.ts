import { create } from "zustand"

type LibrarySearchState = Readonly<{
  query: string
  setQuery: (query: string) => void
}>

export const useLibrarySearchStore = create<LibrarySearchState>((set) => ({
  query: "",
  setQuery: (query) => set({ query }),
}))
