/** Workspace packages that Next.js must transpile in Cube apps. */
export const CUBE_NEXT_TRANSPILE_PACKAGES = [
  "@workspace/three",
  "@workspace/indexed-db",
  "@workspace/ui",
  "@cube/modules",
  "@features/app-shell",
  "@features/header",
  "@features/sidebar",
  "@features/workspace-layout",
  "@features/inspector",
  "@features/property-editor",
  "@assets/catalogue",
  "@assets/showcase",
  "@assets/registry",
] as const
