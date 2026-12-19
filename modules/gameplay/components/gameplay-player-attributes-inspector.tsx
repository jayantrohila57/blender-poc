"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import { InspectorPropertyGrid } from "@modules/_shared/components/inspector-property-row"
import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import { GAMEPLAY_ELEMENT_DEFINITIONS } from "@modules/gameplay/gameplay-element-registry"
import type { GameplayEvent } from "@modules/gameplay/gameplay-event.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayTriggerDeathRespawn } from "@modules/gameplay/utils/gameplay-death"
import {
  gameplayPeekEvents,
  gameplaySubscribeEvents,
} from "@modules/gameplay/utils/gameplay-event-log"
import {
  gameplayAttributesAddModifier,
  gameplayAttributesAddStatusEffect,
  gameplayAttributesApplyDamage,
  gameplayAttributesConsumeEnergy,
  gameplayAttributesConsumeMana,
  gameplayAttributesGrantSoulPoints,
  gameplayAttributesGrantXp,
  gameplayAttributesHeal,
  gameplayAttributesModifyElement,
  gameplayAttributesPeekSnapshot,
  gameplayAttributesRemoveModifier,
  gameplayAttributesRemoveStatusEffect,
  gameplayAttributesResetToDefaults,
  gameplayAttributesRestoreEnergy,
  gameplayAttributesRestoreMana,
  gameplayAttributesReviveAfterRespawn,
  gameplayAttributesSetPoolCurrent,
  gameplayAttributesSetPoolMax,
  gameplayAttributesSetRegen,
  gameplayAttributesSpendSoulPoints,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { Button } from "@workspace/ui/components/button"
import { type ReactNode, useSyncExternalStore } from "react"
import { useShallow } from "zustand/react/shallow"

const ATTRIBUTE_EVENTS = new Set<GameplayEvent["kind"]>([
  "health.changed",
  "energy.changed",
  "mana.changed",
  "experience.gained",
  "soul_points.gained",
  "soul_points.spent",
  "player.damaged",
  "player.healed",
  "player.died",
  "player.respawned",
  "player.exhausted",
  "player.level.increased",
  "status_effect.applied",
  "status_effect.removed",
  "elemental.points.gained",
])

function formatAttributeEvent(event: GameplayEvent): string {
  const amount =
    event.amount === undefined
      ? ""
      : ` (${event.amount > 0 ? "+" : ""}${event.amount})`
  const detail = event.detail ? ` ${event.detail}` : ""
  return `${event.kind}${detail}${amount}`
}

export function GameplayPlayerAttributesInspector() {
  const pools = useGameplayPlayerAttributes(
    useShallow((state) => ({
      hp: state.hp,
      ep: state.ep,
      mp: state.mp,
      level: state.level,
      xpTotal: state.xpTotal,
      soulPoints: state.soulPoints,
      lifecycle: state.lifecycle,
    }))
  )
  const runtime = useGameplayRuntime()
  const resolved = gameplayAttributesPeekSnapshot()
  const events = useSyncExternalStore(
    gameplaySubscribeEvents,
    gameplayPeekEvents,
    gameplayPeekEvents
  )
  const attributeEvents = [...events]
    .reverse()
    .filter((event) => ATTRIBUTE_EVENTS.has(event.kind))
    .slice(0, 10)

  return (
    <InspectorAccordion defaultOpen={["values", "actions"]}>
      <InspectorAccordionSection title="Live values" value="values">
        <InspectorPropertyGrid
          items={[
            {
              label: "HP",
              value: `${Math.round(pools.hp.current * 10) / 10}/${pools.hp.max}`,
            },
            {
              label: "EP",
              value: `${Math.round(pools.ep.current)}/${pools.ep.max}`,
            },
            {
              label: "MP",
              value: `${Math.round(pools.mp.current)}/${pools.mp.max}`,
            },
            { label: "Level", value: String(pools.level) },
            { label: "XP", value: String(pools.xpTotal) },
            { label: "Soul", value: String(pools.soulPoints) },
            { label: "Lifecycle", value: pools.lifecycle },
            {
              label: "HP regen/s",
              value: String(
                Math.round(resolved.regenResolved.hpPerSecond * 10) / 10
              ),
            },
          ]}
        />
      </InspectorAccordionSection>
      <InspectorAccordionSection title="Dev actions" value="actions">
        <div className="flex flex-col gap-2">
          <DevRow label="Damage 2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (gameplayAttributesApplyDamage(2, "dev")) {
                  gameplayTriggerDeathRespawn("dev")
                }
              }}
            >
              Hit
            </Button>
          </DevRow>
          <DevRow label="Heal 3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => gameplayAttributesHeal(3, "dev")}
            >
              Heal
            </Button>
          </DevRow>
          <DevRow label="EP −15 / +20">
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => gameplayAttributesConsumeEnergy(15, "dev")}
              >
                Use
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => gameplayAttributesRestoreEnergy(20, "dev")}
              >
                Restore
              </Button>
            </div>
          </DevRow>
          <DevRow label="MP −10 / +15">
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => gameplayAttributesConsumeMana(10, "dev")}
              >
                Use
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => gameplayAttributesRestoreMana(15, "dev")}
              >
                Restore
              </Button>
            </div>
          </DevRow>
          <DevRow label="XP +50">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                gameplayAttributesGrantXp(50, `dev-xp-${Date.now()}`, "dev")
              }
            >
              Grant
            </Button>
          </DevRow>
          <DevRow label="Soul +1 / spend 1">
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  gameplayAttributesGrantSoulPoints(1, null, "dev")
                }
              >
                +
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => gameplayAttributesSpendSoulPoints(1, "dev")}
              >
                −
              </Button>
            </div>
          </DevRow>
          <DevRow label="Fire +5 pts">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                gameplayAttributesModifyElement(
                  "fire",
                  { points: resolved.elements.fire.points + 5 },
                  "dev"
                )
              }
            >
              Fire
            </Button>
          </DevRow>
          <DevRow label="Regen HP 3/s">
            <Button
              size="sm"
              variant="outline"
              onClick={() => gameplayAttributesSetRegen({ hpPerSecond: 3 })}
            >
              Set
            </Button>
          </DevRow>
          <DevRow label="Haste mod 30s">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                gameplayAttributesAddModifier({
                  label: "Haste",
                  expiresAtMs: Date.now() + 30_000,
                  propertyDeltas: { movementSpeed: 0.25 },
                  hpRegenMultiplier: 1,
                  epRegenMultiplier: 1.2,
                  mpRegenMultiplier: 1,
                })
              }
            >
              Apply
            </Button>
          </DevRow>
          <DevRow label="Shield buff">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                gameplayAttributesAddStatusEffect({
                  effectId: "shielded",
                  label: "Shielded",
                  polarity: "positive",
                  stacks: 1,
                  durationSeconds: 20,
                })
              }
            >
              Apply
            </Button>
          </DevRow>
          <DevRow label="Clear exhausted">
            <Button
              size="sm"
              variant="outline"
              onClick={() => gameplayAttributesRemoveStatusEffect("exhausted")}
            >
              Clear
            </Button>
          </DevRow>
          <DevRow label="Max HP 15">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                gameplayAttributesSetPoolMax("hp", 15)
                gameplayAttributesSetPoolCurrent("hp", 15, "dev-max")
              }}
            >
              Set
            </Button>
          </DevRow>
          <DevRow label="Death / respawn">
            <div className="flex flex-wrap gap-1">
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (
                    gameplayAttributesApplyDamage(
                      resolved.hp.current,
                      "dev-kill"
                    )
                  ) {
                    gameplayTriggerDeathRespawn("dev-kill")
                  }
                }}
              >
                Kill
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const tile = runtime.checkpointTile
                  playerSetInputBlocked(true)
                  if (tile) playerRequestRespawn(tile)
                  else playerRequestRespawn()
                }}
              >
                Respawn
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => gameplayAttributesReviveAfterRespawn()}
              >
                Revive state
              </Button>
            </div>
          </DevRow>
          <DevRow label="Reset attributes">
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              onClick={() => gameplayAttributesResetToDefaults()}
            >
              Reset
            </Button>
          </DevRow>
          <ElementAffinityDev />
          <ModifierList />
        </div>
      </InspectorAccordionSection>
      <InspectorAccordionSection title="Attribute events" value="attr-events">
        <ul className="text-muted-foreground space-y-1 text-xs">
          {attributeEvents.map((event) => (
            <li key={event.id}>{formatAttributeEvent(event)}</li>
          ))}
          {!attributeEvents.length ? <li>—</li> : null}
        </ul>
      </InspectorAccordionSection>
    </InspectorAccordion>
  )
}

function DevRow({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-2">
      <span className="text-muted-foreground text-xs">{label}</span>
      {children}
    </div>
  )
}

function ElementAffinityDev() {
  return (
    <div className="border-border/60 mt-1 space-y-1 border-t pt-2">
      <p className="text-muted-foreground text-xs">Element affinity +0.1</p>
      <div className="flex flex-wrap gap-1">
        {GAMEPLAY_ELEMENT_DEFINITIONS.slice(0, 3).map((element) => (
          <Button
            key={element.id}
            size="sm"
            variant="ghost"
            className="h-7 text-[10px]"
            onClick={() => {
              const state = useGameplayPlayerAttributes.getState()
              const current = state.elements[element.id as GameplayElementId]
              gameplayAttributesModifyElement(
                element.id,
                {
                  affinity: Math.min(2, current.affinity + 0.1),
                },
                "dev-affinity"
              )
            }}
          >
            {element.displayName}
          </Button>
        ))}
      </div>
    </div>
  )
}

function ModifierList() {
  const modifiers = useGameplayPlayerAttributes((state) => state.modifiers)
  if (!modifiers.length) return null
  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs">Active modifiers</p>
      {modifiers.map((mod) => (
        <div
          key={mod.id}
          className="flex items-center justify-between gap-2 text-xs"
        >
          <span>{mod.label}</span>
          <Button
            size="sm"
            variant="ghost"
            className="h-7"
            onClick={() => gameplayAttributesRemoveModifier(mod.id)}
          >
            Remove
          </Button>
        </div>
      ))}
    </div>
  )
}
