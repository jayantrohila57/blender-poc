"use client"

import { usePlayerStore } from "@modules/player/stores/player-store"
import {
  playerFormatAxisMeters,
  playerFormatMovementState,
  playerFormatSpeedMetersPerSecond,
  playerFormatTileCoordinate,
} from "@modules/player/utils/player-format-inspector"
import { playerReadIsometricWasdMapping } from "@modules/player/utils/player-read-isometric-wasd-mapping"
import { Field, FieldItem, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"

function PlayerInspectorReadOnlyField({
  label,
  value,
}: Readonly<{
  label: string
  value: string
}>) {
  return (
    <Field className="w-full gap-1.5">
      <FieldLabel className="text-muted-foreground text-xs font-normal">
        {label}
      </FieldLabel>
      <FieldItem className="w-full">
        <Input
          aria-readonly
          className="pointer-events-none tabular-nums"
          readOnly
          tabIndex={-1}
          value={value}
        />
      </FieldItem>
    </Field>
  )
}

function PlayerInspectorSection({
  title,
  children,
}: Readonly<{
  title: string
  children: ReactNode
}>) {
  return (
    <section className="flex w-full flex-col gap-3">
      <h3 className="text-foreground text-sm font-medium">{title}</h3>
      <div className="flex flex-col gap-2.5">{children}</div>
    </section>
  )
}

export function PlayerInspector() {
  const tilePosition = usePlayerStore((state) => state.tilePosition)
  const position = usePlayerStore((state) => state.position)
  const speedMetersPerSecond = usePlayerStore(
    (state) => state.speedMetersPerSecond
  )
  const movementState = usePlayerStore((state) => state.movementState)
  const wasd = playerReadIsometricWasdMapping()

  return (
    <div
      className={cn("flex w-full min-w-0 flex-col gap-6")}
      data-slot="player-inspector"
    >
      <h2 className="text-foreground text-base font-semibold">Player</h2>

      <PlayerInspectorSection title="Tile">
        <PlayerInspectorReadOnlyField
          label="X"
          value={playerFormatTileCoordinate(tilePosition.tileX)}
        />
        <PlayerInspectorReadOnlyField
          label="Z"
          value={playerFormatTileCoordinate(tilePosition.tileZ)}
        />
      </PlayerInspectorSection>

      <PlayerInspectorSection title="Position">
        <PlayerInspectorReadOnlyField
          label="X"
          value={playerFormatAxisMeters(position.x)}
        />
        <PlayerInspectorReadOnlyField
          label="Y"
          value={playerFormatAxisMeters(position.y)}
        />
        <PlayerInspectorReadOnlyField
          label="Z"
          value={playerFormatAxisMeters(position.z)}
        />
      </PlayerInspectorSection>

      <PlayerInspectorSection title="Movement">
        <PlayerInspectorReadOnlyField
          label="Speed"
          value={playerFormatSpeedMetersPerSecond(speedMetersPerSecond)}
        />
        <PlayerInspectorReadOnlyField
          label="State"
          value={playerFormatMovementState(movementState)}
        />
      </PlayerInspectorSection>

      <PlayerInspectorSection title="Controls (WASD)">
        <p className="text-muted-foreground text-xs leading-relaxed">
          One tile per key press. World grid axes (+X / +Z on the ground).
        </p>
        <PlayerInspectorReadOnlyField
          label={wasd.w.keys}
          value={wasd.w.gridAxis}
        />
        <PlayerInspectorReadOnlyField
          label={wasd.a.keys}
          value={wasd.a.gridAxis}
        />
        <PlayerInspectorReadOnlyField
          label={wasd.s.keys}
          value={wasd.s.gridAxis}
        />
        <PlayerInspectorReadOnlyField
          label={wasd.d.keys}
          value={wasd.d.gridAxis}
        />
      </PlayerInspectorSection>
    </div>
  )
}
