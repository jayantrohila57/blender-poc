/** Visible shell branding for the Game app (port 3000). */
export const APP_SHELL_IDENTITY = {
  /** Browser tab default (see `app/layout.tsx` metadata). */
  product: "Cube",
  /** Center column header. */
  headerTitle: "Cube · Play",
  /** Left sidebar label when expanded. */
  sidebarTitle: "Play",
  footerCaption: "Playable game (localhost:3000)",
} as const

export const APP_SHELL_CHROME = {
  footerCaption: APP_SHELL_IDENTITY.footerCaption,
  insetTitle: APP_SHELL_IDENTITY.headerTitle,
  sidebarAppLabel: APP_SHELL_IDENTITY.sidebarTitle,
} as const
