/** Visible shell branding for the Lab app (port 3001). */
export const APP_SHELL_IDENTITY = {
  product: "Cube Lab",
  headerTitle: "Cube Lab",
  sidebarTitle: "Lab",
  footerCaption: "Engine developer lab (localhost:3001)",
} as const

export const APP_SHELL_CHROME = {
  footerCaption: APP_SHELL_IDENTITY.footerCaption,
  insetTitle: APP_SHELL_IDENTITY.headerTitle,
  sidebarAppLabel: APP_SHELL_IDENTITY.sidebarTitle,
} as const
