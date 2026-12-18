/** Fixed chrome heights — include border (border-box). */
const SHELL_CHROME_HEADER_SIZE_CLASS =
  "box-border h-12 max-h-12 min-h-12 shrink-0"
const SHELL_CHROME_FOOTER_SIZE_CLASS =
  "box-border h-10 max-h-10 min-h-10 shrink-0"

const SHELL_CHROME_HEADER_BASE =
  "bg-sidebar text-sidebar-foreground border-sidebar-border flex flex-row items-center overflow-hidden border-b " +
  SHELL_CHROME_HEADER_SIZE_CLASS

const SHELL_CHROME_FOOTER_BASE =
  "bg-sidebar text-sidebar-foreground border-sidebar-border text-muted-foreground flex flex-row items-center overflow-hidden border-t text-xs " +
  SHELL_CHROME_FOOTER_SIZE_CLASS

/** Shared by center column and both sidebar headers. */
export const SHELL_CHROME_HEADER_CLASS = SHELL_CHROME_HEADER_BASE

/** Shared by center column and both sidebar footers. */
export const SHELL_CHROME_FOOTER_CLASS = SHELL_CHROME_FOOTER_BASE

/** @deprecated Use `SHELL_CHROME_HEADER_CLASS` */
export const SHELL_SIDEBAR_HEADER_CLASS = SHELL_CHROME_HEADER_CLASS

/** @deprecated Use `SHELL_CHROME_FOOTER_CLASS` */
export const SHELL_SIDEBAR_FOOTER_CLASS = SHELL_CHROME_FOOTER_CLASS

/** Center header — same row height, roomier horizontal padding. */
export const SHELL_INSET_HEADER_CLASS = `${SHELL_CHROME_HEADER_BASE} gap-2 px-4`

/** Center footer — same row height as sidebar footers. */
export const SHELL_INSET_FOOTER_CLASS = `${SHELL_CHROME_FOOTER_BASE} gap-2 px-4`

/** Sidebar chrome overrides default `SidebarHeader` / `SidebarFooter` flex-col + padding. */
export const SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS =
  "flex-row! gap-0 p-0! px-2 [&_[data-slot=sidebar-menu]]:gap-0 [&_[data-slot=sidebar-menu-button]]:h-8 [&_[data-slot=sidebar-menu-button]]:max-h-8"

/** Canvas and other main content — flexes between center header and footer. */
export const SHELL_INSET_BODY_CLASS = "relative min-h-0 flex-1 overflow-hidden"

/** `SidebarInset` wrapper: header, body, footer stack (default sidebar variant, square edges). */
export const SHELL_INSET_MAIN_CLASS =
  "flex min-h-0 flex-1 flex-col overflow-hidden p-0"
