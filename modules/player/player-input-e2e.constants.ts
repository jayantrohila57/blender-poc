/** Set only for local/Playwright builds (`NEXT_PUBLIC_PLAYER_INPUT_E2E=1`). Never in production. */
export const PLAYER_INPUT_E2E_ENABLED =
  process.env.NEXT_PUBLIC_PLAYER_INPUT_E2E === "1"