import type { PlayerAction } from "@modules/player/utils/player-directional-input"

/** On-screen touch pad layout and chrome (gameplay UI, not app theme). */
export const PLAYER_TOUCH_PAD = {
  /** Tailwind `xl` breakpoint — pad only considered below this width. */
  maxViewportWidthPx: 1279,
  /** Minimum interactive cell size for coarse pointers (WCAG target). */
  controlSizeClassName: "size-14 sm:size-16",
  gridGapClassName: "gap-1.5",
} as const

export const PLAYER_TOUCH_DIRECTION_LABELS: Record<PlayerAction, string> = {
  up: "Move up",
  jump: "Jump",
  down: "Move down",
  left: "Move left",
  right: "Move right",
}

export const PLAYER_TOUCH_DIRECTION_SLOTS: Record<PlayerAction, string> = {
  up: "player-touch-up",
  jump: "player-touch-jump",
  down: "player-touch-down",
  left: "player-touch-left",
  right: "player-touch-right",
}
