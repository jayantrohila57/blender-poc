export type LibraryPreviewSceneOptions = Readonly<{
  showGrid: boolean
  orthographic: boolean
  autoRotate: boolean
  backgroundClass: "transparent" | "muted"
}>

export const LIBRARY_PREVIEW_DEFAULT_SCENE: LibraryPreviewSceneOptions = {
  showGrid: true,
  orthographic: false,
  autoRotate: false,
  backgroundClass: "muted",
}
