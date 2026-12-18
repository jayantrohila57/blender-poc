"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import {
  InspectorPropertyAxisGroup,
  InspectorPropertyKeyBindingsGrid,
  InspectorPropertySeparator,
} from "@modules/_shared/components/inspector-property-row"
import { usePlayerStore } from "@modules/player/stores/player-store"
import {
  playerFormatAxisMeters,
  playerFormatMovementState,
  playerFormatSpeedMetersPerSecond,
  playerFormatTileCoordinate,
} from "@modules/player/utils/player-format-inspector"
import { playerReadIsometricWasdMapping } from "@modules/player/utils/player-read-isometric-wasd-mapping"

const PLAYER_INSPECTOR_SECTIONS = [
  "tile",
  "position",
  "movement",
  "controls",
] as const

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
      className="w-full min-w-0"
      data-slot="player-inspector"
      data-testid="player-inspector"
      data-test-movement-state={movementState}
      data-test-tile-x={tilePosition.tileX}
      data-test-tile-z={tilePosition.tileZ}
    >
      <InspectorAccordion defaultOpen={[...PLAYER_INSPECTOR_SECTIONS]}>
        <InspectorAccordionSection title="Tile" value="tile">
          <InspectorPropertyAxisGroup
            items={[
              {
                label: "X",
                value: playerFormatTileCoordinate(tilePosition.tileX),
              },
              {
                label: "Z",
                value: playerFormatTileCoordinate(tilePosition.tileZ),
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Position" value="position">
          <InspectorPropertyAxisGroup
            items={[
              {
                label: "X",
                value: playerFormatAxisMeters(position.x),
              },
              {
                label: "Y",
                value: playerFormatAxisMeters(position.y),
              },
              {
                label: "Z",
                value: playerFormatAxisMeters(position.z),
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Movement" value="movement">
          <InspectorPropertyAxisGroup
            items={[
              {
                label: "Speed",
                value: playerFormatSpeedMetersPerSecond(speedMetersPerSecond),
              },
              {
                label: "State",
                value: playerFormatMovementState(movementState),
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Controls (WASD)" value="controls">
          <p className="text-muted-foreground text-xs leading-relaxed">
            One tile per key press. World grid axes (+X / +Z on the ground).
          </p>
          <InspectorPropertySeparator />
          <InspectorPropertyKeyBindingsGrid
            bindings={[
              { keys: wasd.w.keys, value: wasd.w.gridAxis },
              { keys: wasd.a.keys, value: wasd.a.gridAxis },
              { keys: wasd.s.keys, value: wasd.s.gridAxis },
              { keys: wasd.d.keys, value: wasd.d.gridAxis },
            ]}
          />
        </InspectorAccordionSection>
      </InspectorAccordion>
    </div>
  )
}
