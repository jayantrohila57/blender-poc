"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import {
  InspectorPropertyAxisGroup,
  InspectorPropertyGrid,
  InspectorPropertyKeyBindingsGrid,
  InspectorPropertySeparator,
} from "@modules/_shared/components/inspector-property-row"
import { usePlayerStore } from "@modules/player/stores/player-store"
import {
  playerFormatAxisMeters,
  playerFormatDurationMs,
  playerFormatFallDistanceMeters,
  playerFormatGravityMetersPerSecondSquared,
  playerFormatGroundSupportState,
  playerFormatLandingDiagnostic,
  playerFormatMovementState,
  playerFormatRollValidationAccepted,
  playerFormatRollValidationReason,
  playerFormatSpawnRecoveryStatus,
  playerFormatSpeedMetersPerSecond,
  playerFormatSupportTopYMeters,
  playerFormatTileCoordinate,
  playerFormatTileRestingSupported,
  playerFormatTraversalEligible,
  playerFormatVerticalVelocity,
} from "@modules/player/utils/player-format-inspector"
import {
  playerPeekLandingDiagnostic,
  playerSubscribeLandingDiagnostics,
} from "@modules/player/utils/player-landing-diagnostics"
import { playerReadIsometricWasdMapping } from "@modules/player/utils/player-read-isometric-wasd-mapping"
import { playerReadTraversalInspectorSnapshot } from "@modules/player/utils/player-read-traversal-inspector-snapshot"
import {
  playerPeekRollValidationDiagnostic,
  playerSubscribeRollValidationDiagnostics,
} from "@modules/player/utils/player-roll-validation-diagnostics"
import {
  playerPeekSpawnRecoveryDiagnostic,
  playerSubscribeSpawnRecoveryDiagnostics,
} from "@modules/player/utils/player-spawn-recovery-diagnostics"
import {
  worldPeekInspectorSnapshotRevision,
  worldSubscribeInspectorSnapshot,
} from "@modules/world/utils/world-inspector-snapshot-subscribe"
import { useSyncExternalStore } from "react"

const PLAYER_INSPECTOR_SECTIONS = [
  "tile",
  "position",
  "movement",
  "gravity",
  "traversal",
  "roll-validation",
  "spawn-recovery",
  "controls",
] as const

export function PlayerInspector() {
  const tilePosition = usePlayerStore((state) => state.tilePosition)
  const position = usePlayerStore((state) => state.position)
  const orientationQuaternion = usePlayerStore(
    (state) => state.orientationQuaternion
  )
  const speedMetersPerSecond = usePlayerStore(
    (state) => state.speedMetersPerSecond
  )
  const movementState = usePlayerStore((state) => state.movementState)
  const groundSupportState = usePlayerStore((state) => state.groundSupportState)
  const supportTopYMeters = usePlayerStore((state) => state.supportTopYMeters)
  const verticalVelocityMetersPerSecond = usePlayerStore(
    (state) => state.verticalVelocityMetersPerSecond
  )
  const fallStartCenterYMeters = usePlayerStore(
    (state) => state.fallStartCenterYMeters
  )
  const wasd = playerReadIsometricWasdMapping()

  useSyncExternalStore(
    worldSubscribeInspectorSnapshot,
    worldPeekInspectorSnapshotRevision,
    worldPeekInspectorSnapshotRevision
  )

  const rollDiagnostic = useSyncExternalStore(
    playerSubscribeRollValidationDiagnostics,
    playerPeekRollValidationDiagnostic,
    playerPeekRollValidationDiagnostic
  )

  const recoveryDiagnostic = useSyncExternalStore(
    playerSubscribeSpawnRecoveryDiagnostics,
    playerPeekSpawnRecoveryDiagnostic,
    playerPeekSpawnRecoveryDiagnostic
  )

  const landingDiagnostic = useSyncExternalStore(
    playerSubscribeLandingDiagnostics,
    playerPeekLandingDiagnostic,
    playerPeekLandingDiagnostic
  )

  const traversal = playerReadTraversalInspectorSnapshot({
    tilePosition,
    position,
    orientationQuaternion,
  })

  const targetTile = traversal.targetTile

  return (
    <div className="w-full min-w-0" data-slot="player-inspector">
      <InspectorAccordion defaultOpen={[...PLAYER_INSPECTOR_SECTIONS]}>
        <InspectorAccordionSection title="Tile" value="tile">
          <InspectorPropertyAxisGroup
            items={[
              {
                label: "Current X",
                value: playerFormatTileCoordinate(tilePosition.tileX),
              },
              {
                label: "Current Z",
                value: playerFormatTileCoordinate(tilePosition.tileZ),
              },
              ...(targetTile
                ? [
                    {
                      label: "Target X",
                      value: playerFormatTileCoordinate(targetTile.tileX),
                    },
                    {
                      label: "Target Z",
                      value: playerFormatTileCoordinate(targetTile.tileZ),
                    },
                  ]
                : []),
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

        <InspectorAccordionSection title="Gravity / support" value="gravity">
          <InspectorPropertyGrid
            items={[
              {
                label: "Gravity",
                value: playerFormatGravityMetersPerSecondSquared(),
              },
              {
                label: "Ground support",
                value: playerFormatGroundSupportState(groundSupportState),
              },
              {
                label: "Support top Y",
                value: playerFormatSupportTopYMeters(supportTopYMeters),
              },
              {
                label: "Vertical velocity",
                value: playerFormatVerticalVelocity(
                  verticalVelocityMetersPerSecond
                ),
              },
              {
                label: "Fall distance",
                value: playerFormatFallDistanceMeters(
                  fallStartCenterYMeters,
                  position.y
                ),
              },
              {
                label: "Last landing",
                value: playerFormatLandingDiagnostic(landingDiagnostic),
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection title="Traversal" value="traversal">
          <InspectorPropertyGrid
            items={[
              {
                label: "Support top Y (cube)",
                value: playerFormatSupportTopYMeters(
                  traversal.supportTopYMeters
                ),
              },
              {
                label: "Tile rest valid",
                value: playerFormatTileRestingSupported(
                  traversal.currentTileRestingSupported
                ),
              },
              {
                label: "Target eligible",
                value: playerFormatTraversalEligible(
                  traversal.targetTraversalEligible
                ),
              },
              {
                label: "World revision",
                value:
                  traversal.worldRevision === null
                    ? "—"
                    : String(traversal.worldRevision),
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection
          title="Roll validation"
          value="roll-validation"
        >
          <InspectorPropertyGrid
            items={[
              {
                label: "Last result",
                value: rollDiagnostic
                  ? playerFormatRollValidationAccepted(rollDiagnostic.accepted)
                  : "—",
              },
              {
                label: "Rejection reason",
                value: playerFormatRollValidationReason(
                  rollDiagnostic?.reason ?? null
                ),
              },
              {
                label: "Validation revision",
                value: rollDiagnostic
                  ? String(rollDiagnostic.worldRevision)
                  : "—",
              },
              {
                label: "Duration",
                value: rollDiagnostic
                  ? playerFormatDurationMs(rollDiagnostic.durationMs)
                  : "—",
              },
              {
                label: "Sampled poses",
                value: rollDiagnostic
                  ? String(rollDiagnostic.stats.sampledPoseCount)
                  : "—",
              },
              {
                label: "Subdivisions",
                value: rollDiagnostic
                  ? String(rollDiagnostic.stats.subdivisionCount)
                  : "—",
              },
            ]}
          />
        </InspectorAccordionSection>

        <InspectorAccordionSection
          title="Spawn recovery"
          value="spawn-recovery"
        >
          <InspectorPropertyGrid
            items={[
              {
                label: "Last status",
                value: playerFormatSpawnRecoveryStatus(
                  recoveryDiagnostic?.status ?? null
                ),
              },
              {
                label: "World revision",
                value: recoveryDiagnostic
                  ? String(recoveryDiagnostic.worldRevision)
                  : "—",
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
