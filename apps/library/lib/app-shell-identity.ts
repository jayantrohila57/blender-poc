/** Visible shell branding for the Library app (port 3002). */
export const APP_SHELL_IDENTITY = {
  product: "Cube Library",
  headerTitle: "Cube Library",
  sidebarTitle: "Library",
  footerCaption: "Asset catalogue (localhost:3002)",
} as const

export const APP_SHELL_CHROME = {
  footerCaption: APP_SHELL_IDENTITY.footerCaption,
  insetTitle: APP_SHELL_IDENTITY.headerTitle,
  sidebarAppLabel: APP_SHELL_IDENTITY.sidebarTitle,
} as const
