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
import { usePlayerInputDeviceSnapshot } from "@modules/player/hooks/player-use-input-device-snapshot"
import { usePlayerInputPreferences } from "@modules/player/hooks/player-use-input-preferences"
import type { PlayerMotion } from "@modules/player/player.types"
import {
  playerCanJump,
  playerGrounded,
  usePlayerStore,
  usePlayerTuning,
} from "@modules/player/stores/player-store"
import {
  playerPeekInput,
  playerSubscribeInput,
} from "@modules/player/utils/player-directional-input"
import {
  playerFormatAxisMeters,
  playerFormatDurationMs,
  playerFormatFallDistanceMeters,
  playerFormatImmersion,
  playerFormatLandingDiagnostic,
  playerFormatMovementState,
  playerFormatRollValidationAccepted,
  playerFormatRollValidationReason,
  playerFormatSpawnRecoveryStatus,
  playerFormatSpeedMetersPerSecond,
  playerFormatSupportTopYMeters,
  playerFormatTileCoordinate,
  playerFormatVerticalVelocity,
} from "@modules/player/utils/player-format-inspector"
import {
  playerIsGameplayInputBlockedFromDocument,
  playerSubscribeInputGate,
} from "@modules/player/utils/player-is-gameplay-input-blocked"
import {
  playerPeekLandingDiagnostic,
  playerSubscribeLandingDiagnostics,
} from "@modules/player/utils/player-landing-diagnostics"
import { playerReadIsometricWasdMapping } from "@modules/player/utils/player-read-isometric-wasd-mapping"
import {
  playerPeekRollValidationDiagnostic,
  playerSubscribeRollValidationDiagnostics,
} from "@modules/player/utils/player-roll-validation-diagnostics"
import {
  playerPeekSpawnRecoveryDiagnostic,
  playerSubscribeSpawnRecoveryDiagnostics,
} from "@modules/player/utils/player-spawn-recovery-diagnostics"
import { lazy, Suspense, useMemo, useSyncExternalStore } from "react"

const PlayerMotionControls = lazy(() =>
  import("@modules/player/components/player-motion-controls").then(
    (module) => ({ default: module.PlayerMotionControls })
  )
)

const PLAYER_INSPECTOR_SECTIONS = [
  "tile",
  "position",
  "movement",
  "gravity",
  "traversal",
] as const

function describeMotion(motion: PlayerMotion) {
  const roll =
    motion.phase === "rolling" || motion.phase === "climbing" ? motion : null
  const air =
    motion.phase === "jumping" || motion.phase === "falling" ? motion : null
  let lock = "Open"
  if (roll) lock = `${roll.phase} ${roll.tick}/${roll.ticks}`
  if (air) lock = "Airborne"
  if (motion.phase === "respawning") lock = "Spawn"
  if (motion.phase === "swimming") lock = "Swimming"
  if (motion.phase === "sliding") lock = `Slide ${motion.remaining}`
  return { air, roll, lock, targetTile: roll?.target ?? air?.segment?.target }
}

function yesNo(value: boolean) {
  return value ? "Yes" : "No"
}

function useInputProperties(motion: PlayerMotion) {
  const { active } = usePlayerInputDeviceSnapshot()
  const input = useSyncExternalStore(
    playerSubscribeInput,
    playerPeekInput,
    playerPeekInput
  )
  const blocked = useSyncExternalStore(
    playerSubscribeInputGate,
    playerIsGameplayInputBlockedFromDocument,
    () => true
  )
  const canMove =
    !blocked &&
    (playerGrounded(motion) || motion.phase === "swimming") &&
    motion.phase !== "blocked"
  const canJump = !blocked && playerCanJump(motion)
  return useMemo(
    () => [
      {
        label: input.sources.length ? "Input source" : "Last source",
        value: input.sources.join(" + ") || active || "—",
      },
      { label: "Pressed actions", value: input.pressed.join(" + ") || "—" },
      {
        label: "Pending direction",
        value:
          [input.direction, input.directionSource]
            .filter(Boolean)
            .join(" · ") || "—",
      },
      {
        label: "Pending jump",
        value: input.jumpSource ? `jump · ${input.jumpSource}` : "—",
      },
      { label: "Input gate", value: blocked ? "Blocked" : "Open" },
      { label: "Can move", value: yesNo(canMove) },
      { label: "Can jump", value: yesNo(canJump) },
    ],
    [active, input, blocked, canMove, canJump]
  )
}

export function PlayerInspector({ lab = false }: Readonly<{ lab?: boolean }>) {
  const {
    tilePosition,
    position,
    orientationQuaternion: q,
    velocity,
    motion,
    supportTopYMeters,
    collision,
    revision,
    immersion,
  } = usePlayerStore()
  const gravity = usePlayerTuning((state) => state.gravity)
  const inputProperties = useInputProperties(motion)
  const { keyboard } = usePlayerInputPreferences()
  const speedMetersPerSecond = Math.hypot(velocity.x, velocity.y, velocity.z)
  const { air, roll, lock, targetTile } = describeMotion(motion)
  const wasd = useMemo(
    () => playerReadIsometricWasdMapping(keyboard),
    [keyboard]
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
                value: playerFormatMovementState(motion.phase),
              },
            ]}
          />
          <InspectorPropertyGrid
            items={[
              {
                label: "Quaternion XYZW",
                value: [q.x, q.y, q.z, q.w]
                  .map(playerFormatAxisMeters)
                  .join(" "),
              },
              {
                label: "Velocity XYZ",
                value: [velocity.x, velocity.y, velocity.z]
                  .map(playerFormatAxisMeters)
                  .join(" "),
              },
              ...inputProperties,
              {
                label: "Direction",
                value: roll?.direction ?? air?.direction ?? "—",
              },
              {
                label: "Move lock",
                value: lock,
              },
              { label: "Collision", value: collision ?? "—" },
            ]}
          />
        </InspectorAccordionSection>
        <InspectorAccordionSection
          title={lab ? "Physics tuning" : "Physics & terrain"}
          value="tuning"
        >
          <Suspense
            fallback={<p className="h-64 text-xs">Loading controls…</p>}
          >
            <PlayerMotionControls lab={lab} />
          </Suspense>
        </InspectorAccordionSection>
        <InspectorAccordionSection title="Gravity / support" value="gravity">
          <InspectorPropertyGrid
            items={[
              {
                label: "Gravity",
                value: `${air?.tuning.gravity ?? gravity} m/s²`,
              },
              {
                label: "Grounded",
                value: yesNo(playerGrounded(motion)),
              },
              {
                label: "Support top Y",
                value: playerFormatSupportTopYMeters(supportTopYMeters),
              },
              {
                label: "Immersion",
                value: playerFormatImmersion(immersion),
              },
              {
                label: "Vertical velocity",
                value: playerFormatVerticalVelocity(velocity.y),
              },
              {
                label: "Fall distance",
                value: playerFormatFallDistanceMeters(
                  motion.phase === "falling" ? motion.peak : null,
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
              { label: "World revision", value: String(revision) },
              {
                label: "Coyote time",
                value: `${Math.round((air?.coyote ?? 0) * 1000)} ms`,
              },
              { label: "Air tiles left", value: String(air?.remaining ?? 0) },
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
                label: "Rise",
                value: rollDiagnostic ? `${rollDiagnostic.riseMeters} m` : "—",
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

        <InspectorAccordionSection title="Controls" value="controls">
          <p className="text-muted-foreground text-xs leading-relaxed">
            Tap to roll once, hold to continue. Jump:{" "}
            {[keyboard.jump.primary, keyboard.jump.secondary]
              .filter(Boolean)
              .join(" / ")}
            .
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
