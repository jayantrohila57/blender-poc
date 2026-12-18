import type {
  PlayerTouchPadPosition,
  PlayerTouchPadSize,
} from "@modules/player/player-input-preferences.types"
import { PLAYER_TOUCH_PAD } from "@modules/player/player-touch.constants"

export function playerTouchPadControlSizeClassName(
  size: PlayerTouchPadSize
): string {
  switch (size) {
    case "small":
      return "size-12 sm:size-14"
    case "large":
      return "size-16 sm:size-[4.5rem]"
    case "medium":
      return PLAYER_TOUCH_PAD.controlSizeClassName
  }
}

export function playerTouchPadPositionClassName(
  position: PlayerTouchPadPosition
): string {
  return position === "left"
    ? "justify-start pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]"
    : "justify-end pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]"
}
