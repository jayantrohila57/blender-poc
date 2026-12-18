import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

/** On-screen touch pad layout and chrome (gameplay UI, not app theme). */
export const PLAYER_TOUCH_PAD = {
  /** Show pad on viewports below `xl` (phones and tablets). */
  visibilityClassName: "max-xl:flex hidden",
  /** Minimum interactive cell size for coarse pointers (WCAG target). */
  controlSizeClassName: "size-14 sm:size-16",
  gridGapClassName: "gap-1.5",
} as const

export const PLAYER_TOUCH_DIRECTION_LABELS: Record<PlayerInputDirection, string> =
  {
    up: "Move up",
    down: "Move down",
    left: "Move left",
    right: "Move right",
  }

export const PLAYER_TOUCH_DIRECTION_TEST_IDS: Record<PlayerInputDirection, string> =
  {
    up: "player-touch-up",
    down: "player-touch-down",
    left: "player-touch-left",
    right: "player-touch-right",
  }