"use client"

import { usePlayerInputPreferences } from "@modules/player/hooks/player-use-input-preferences"
import { usePlayerTouchPadVisible } from "@modules/player/hooks/player-use-touch-pad-visible"
import {
  PLAYER_TOUCH_DIRECTION_LABELS,
  PLAYER_TOUCH_DIRECTION_SLOTS,
  PLAYER_TOUCH_PAD,
} from "@modules/player/player-touch.constants"
import type { PlayerAction } from "@modules/player/utils/player-directional-input"
import {
  playerTouchInputClear,
  playerTouchInputHandlePointerCancel,
  playerTouchInputHandlePointerDown,
  playerTouchInputHandlePointerUp,
} from "@modules/player/utils/player-touch-input"
import {
  playerTouchPadControlSizeClassName,
  playerTouchPadPositionClassName,
} from "@modules/player/utils/player-touch-pad-layout"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
  ArrowBigUpDash,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react"
import { type PointerEvent, useEffect } from "react"

const DIRECTION_ICONS = {
  jump: ArrowBigUpDash,
  up: ChevronUp,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
} as const satisfies Record<PlayerAction, typeof ChevronUp>

function PlayerTouchDirectionButton({
  controlSizeClassName,
  direction,
  gameAppearance = false,
}: Readonly<{
  controlSizeClassName: string
  direction: PlayerAction
  gameAppearance?: boolean
}>) {
  const Icon = DIRECTION_ICONS[direction]

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.buttons !== 1) {
      return
    }

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    playerTouchInputHandlePointerDown(direction, event.pointerId)
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault()
    playerTouchInputHandlePointerUp(event.pointerId)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function onPointerCancel(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault()
    playerTouchInputHandlePointerCancel(event.pointerId)
  }

  function onLostPointerCapture(event: PointerEvent<HTMLButtonElement>) {
    playerTouchInputHandlePointerCancel(event.pointerId)
  }

  return (
    <Button
      aria-label={PLAYER_TOUCH_DIRECTION_LABELS[direction]}
      className={cn(
        controlSizeClassName,
        gameAppearance
          ? "touch-manipulation border-white/20 bg-[var(--cube-panel,#111913)]/85 text-[var(--cube-text,#eef0e7)] shadow-sm backdrop-blur-sm select-none hover:bg-[var(--cube-hover,#273329)]"
          : "bg-sidebar/90 text-sidebar-foreground border-sidebar-border touch-manipulation shadow-sm backdrop-blur-sm select-none"
      )}
      data-slot={PLAYER_TOUCH_DIRECTION_SLOTS[direction]}
      onLostPointerCapture={onLostPointerCapture}
      onPointerCancel={onPointerCancel}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      size="icon-xl"
      type="button"
      variant="outline"
    >
      <Icon aria-hidden />
    </Button>
  )
}

export function PlayerTouchDirectionalPad({
  gameAppearance = false,
  showJump = true,
  forceVisible = false,
}: Readonly<{
  gameAppearance?: boolean
  showJump?: boolean
  forceVisible?: boolean
}> = {}) {
  const preferredVisible = usePlayerTouchPadVisible()
  const visible = forceVisible || preferredVisible
  const preferences = usePlayerInputPreferences()
  const controlSizeClassName = playerTouchPadControlSizeClassName(
    preferences.touchPad.size
  )
  const positionClassName = playerTouchPadPositionClassName(
    preferences.touchPad.position
  )

  useEffect(() => {
    if (!visible) return
    return () => {
      playerTouchInputClear()
    }
  }, [visible])

  if (!visible) {
    return null
  }

  return (
    <fieldset
      aria-label="Movement and jump"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 flex items-end p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        positionClassName
      )}
      data-slot="player-touch-pad"
    >
      {showJump && (
        <PlayerTouchDirectionButton
          gameAppearance={gameAppearance}
          direction="jump"
          controlSizeClassName={cn(
            controlSizeClassName,
            "pointer-events-auto absolute touch-none rounded-full",
            gameAppearance
              ? "bottom-[max(4.5rem,env(safe-area-inset-bottom))]"
              : "bottom-[max(1rem,env(safe-area-inset-bottom))]",
            preferences.touchPad.position === "right" ? "left-4" : "right-4"
          )}
        />
      )}
      <div
        className={cn(
          "pointer-events-auto grid touch-none grid-cols-3 grid-rows-3 place-items-center select-none",
          PLAYER_TOUCH_PAD.gridGapClassName
        )}
        style={{ touchAction: "none" }}
      >
        <span />
        <PlayerTouchDirectionButton
          gameAppearance={gameAppearance}
          controlSizeClassName={controlSizeClassName}
          direction="up"
        />
        <span />
        <PlayerTouchDirectionButton
          gameAppearance={gameAppearance}
          controlSizeClassName={controlSizeClassName}
          direction="left"
        />
        <span />
        <PlayerTouchDirectionButton
          gameAppearance={gameAppearance}
          controlSizeClassName={controlSizeClassName}
          direction="right"
        />
        <span />
        <PlayerTouchDirectionButton
          gameAppearance={gameAppearance}
          controlSizeClassName={controlSizeClassName}
          direction="down"
        />
        <span />
      </div>
    </fieldset>
  )
}
