/** Settings route and tab ids shared by game, lab, and library shells. */
export const SHELL_SETTINGS_PATH = "/settings" as const

export const SHELL_SETTINGS_DEFAULT_TAB = "appearance" as const

export const SHELL_SETTINGS_TABS = [
  "appearance",
  "viewport",
  "controls",
  "game",
] as const

export type ShellSettingsTab = (typeof SHELL_SETTINGS_TABS)[number]

export const SHELL_SETTINGS_TAB_LABEL: Record<ShellSettingsTab, string> = {
  appearance: "Appearance",
  controls: "Controls",
  game: "Game",
  viewport: "Viewport",
}
