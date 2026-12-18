"use client"

import { usePlayerTouchPadVisible } from "@modules/player/hooks/player-use-touch-pad-visible"
import {
  PLAYER_TOUCH_DIRECTION_LABELS,
  PLAYER_TOUCH_DIRECTION_TEST_IDS,
  PLAYER_TOUCH_PAD,
} from "@modules/player/player-touch.constants"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  playerTouchInputClear,
  playerTouchInputHandlePointerCancel,
  playerTouchInputHandlePointerDown,
  playerTouchInputHandlePointerUp,
} from "@modules/player/utils/player-touch-input"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react"
import { useEffect, type PointerEvent } from "react"

const DIRECTION_ICONS = {
  up: ChevronUp,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
} as const satisfies Record<PlayerInputDirection, typeof ChevronUp>

function PlayerTouchDirectionButton({
  direction,
}: Readonly<{ direction: PlayerInputDirection }>) {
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
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    playerTouchInputHandlePointerUp(event.pointerId)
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
        PLAYER_TOUCH_PAD.controlSizeClassName,
        "touch-manipulation select-none bg-sidebar/90 text-sidebar-foreground border-sidebar-border shadow-sm backdrop-blur-sm"
      )}
      data-testid={PLAYER_TOUCH_DIRECTION_TEST_IDS[direction]}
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

export function PlayerTouchDirectionalPad() {
  const visible = usePlayerTouchPadVisible()

  useEffect(() => {
    return () => {
      playerTouchInputClear()
    }
  }, [])

  if (!visible) {
    return null
  }

  return (
    <div
      aria-label="Directional movement"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 flex items-end justify-end p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]"
      )}
      data-slot="player-touch-pad"
      data-testid="player-touch-pad"
      role="group"
    >
      <div
        className={cn(
          "pointer-events-auto grid grid-cols-3 grid-rows-3 place-items-center touch-none select-none",
          PLAYER_TOUCH_PAD.gridGapClassName
        )}
        style={{ touchAction: "none" }}
      >
        <span />
        <PlayerTouchDirectionButton direction="up" />
        <span />
        <PlayerTouchDirectionButton direction="left" />
        <span />
        <PlayerTouchDirectionButton direction="right" />
        <span />
        <PlayerTouchDirectionButton direction="down" />
        <span />
      </div>
    </div>
  )
}