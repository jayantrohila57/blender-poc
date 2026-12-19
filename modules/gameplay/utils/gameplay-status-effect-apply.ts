import type { GameplayStatusEffectInstance } from "@modules/gameplay/gameplay-player-attributes.types"
import { GAMEPLAY_STATUS_EFFECT_BY_ID } from "@modules/gameplay/gameplay-status-effect-registry"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"

type StatusEffectInput = Readonly<{
  effectId: string
  label?: string
  polarity?: GameplayStatusEffectInstance["polarity"]
  stacks?: number
  durationSeconds?: number | null
}>

function statusEffectImmunities(
  effects: readonly GameplayStatusEffectInstance[]
): Set<string> {
  const immuneTo = new Set<string>()
  for (const instance of effects) {
    const active = GAMEPLAY_STATUS_EFFECT_BY_ID[instance.effectId]
    for (const id of active?.grantsImmunityTo ?? []) immuneTo.add(id)
  }
  return immuneTo
}

function refreshExistingStatusEffect(
  state: ReturnType<typeof useGameplayPlayerAttributes.getState>,
  input: StatusEffectInput,
  existing: GameplayStatusEffectInstance,
  existingIndex: number
): void {
  const definition = GAMEPLAY_STATUS_EFFECT_BY_ID[input.effectId]
  const durationSeconds =
    input.durationSeconds === undefined ? 8 : input.durationSeconds
  const expiresAtMs =
    durationSeconds === null ? null : Date.now() + durationSeconds * 1000
  const requestedStacks = Math.max(1, input.stacks ?? 1)
  const label = input.label ?? definition?.label ?? input.effectId
  const polarity = input.polarity ?? definition?.polarity ?? "negative"
  const stackLimit = definition?.stackLimit ?? 1
  const refreshPolicy = definition?.refreshPolicy ?? "refresh_duration"

  let stacks = existing.stacks
  if (refreshPolicy === "add_stack") {
    stacks = Math.min(stackLimit, stacks + requestedStacks)
  }
  const nextInstance: GameplayStatusEffectInstance = {
    ...existing,
    label,
    polarity,
    stacks,
    expiresAtMs:
      refreshPolicy === "ignore" ? existing.expiresAtMs : expiresAtMs,
  }
  const statusEffects = state.statusEffects.slice()
  statusEffects[existingIndex] = nextInstance
  useGameplayPlayerAttributes.setState({ statusEffects })
  gameplayPublish({ kind: "status_effect.applied", detail: input.effectId })
}

function appendStatusEffect(
  state: ReturnType<typeof useGameplayPlayerAttributes.getState>,
  input: StatusEffectInput
): void {
  const definition = GAMEPLAY_STATUS_EFFECT_BY_ID[input.effectId]
  const durationSeconds =
    input.durationSeconds === undefined ? 8 : input.durationSeconds
  const expiresAtMs =
    durationSeconds === null ? null : Date.now() + durationSeconds * 1000
  const requestedStacks = Math.max(1, input.stacks ?? 1)
  const label = input.label ?? definition?.label ?? input.effectId
  const polarity = input.polarity ?? definition?.polarity ?? "negative"
  const stackLimit = definition?.stackLimit ?? 1

  const instance: GameplayStatusEffectInstance = {
    instanceId: `fx-${state.nextStatusInstanceId}`,
    effectId: input.effectId,
    label,
    polarity,
    stacks: Math.min(stackLimit, requestedStacks),
    expiresAtMs,
  }
  useGameplayPlayerAttributes.setState({
    statusEffects: [...state.statusEffects, instance],
    nextStatusInstanceId: state.nextStatusInstanceId + 1,
  })
  gameplayPublish({ kind: "status_effect.applied", detail: input.effectId })
}

export function gameplayApplyStatusEffect(input: StatusEffectInput): void {
  const state = useGameplayPlayerAttributes.getState()
  if (statusEffectImmunities(state.statusEffects).has(input.effectId)) return

  const existingIndex = state.statusEffects.findIndex(
    (entry) => entry.effectId === input.effectId
  )
  if (existingIndex >= 0) {
    const existing = state.statusEffects[existingIndex]
    if (!existing) return
    refreshExistingStatusEffect(state, input, existing, existingIndex)
    return
  }
  appendStatusEffect(state, input)
}
