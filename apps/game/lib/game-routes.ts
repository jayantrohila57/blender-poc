/** Canonical browser routes for the Game application. */
const GAME_BASE = "/game" as const

export const GAME_ROUTES = {
  landing: "/",
  home: GAME_BASE,
  settings: `${GAME_BASE}/settings`,
  level: (levelId: string) =>
    `${GAME_BASE}/levels/${encodeURIComponent(levelId)}`,
  assetCase: (caseId: string) =>
    `${GAME_BASE}/asset-case/${encodeURIComponent(caseId)}`,
} as const
