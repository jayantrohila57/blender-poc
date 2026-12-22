/** Canonical browser routes for the Game application. */
const GAME_BASE = "/game" as const

export const GAME_ROUTES = {
  landing: "/",
  home: GAME_BASE,
  settings: `${GAME_BASE}/settings`,
  new: `${GAME_BASE}/new`,
  saves: `${GAME_BASE}/saves`,
  play: (saveId: string) => `${GAME_BASE}/play/${encodeURIComponent(saveId)}`,
  level: (levelId: string) =>
    `${GAME_BASE}/levels/${encodeURIComponent(levelId)}`,
  assetCase: (caseId: string) =>
    `${GAME_BASE}/asset-case/${encodeURIComponent(caseId)}`,
} as const
