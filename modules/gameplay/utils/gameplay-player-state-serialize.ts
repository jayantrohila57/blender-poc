import type {
  GameplayPlayerAttributesState,
  GameplayResourcePool,
} from "@modules/gameplay/gameplay-player-attributes.types"
import {
  gameplayGetLevelResourceDefaults,
  gameplayPlayerAttributesInitialState,
  gameplayResolveResourceCapacity,
  useGameplayPlayerAttributes,
} from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayLevelFromXp } from "@modules/gameplay/utils/gameplay-player-attributes-resolve"
import {
  GAMEPLAY_PLAYER_STATE_DOCUMENT_VERSION,
  type GameplayPlayerStateDocumentV1,
} from "@modules/gameplay/utils/gameplay-player-state-document.types"

export function gameplaySerializePlayerStateDocument(): GameplayPlayerStateDocumentV1 {
  const state = useGameplayPlayerAttributes.getState()
  return {
    version: GAMEPLAY_PLAYER_STATE_DOCUMENT_VERSION,
    progression: {
      xpTotal: state.xpTotal,
      level: state.level,
      soulPoints: state.soulPoints,
      elements: state.elements,
      grantedRewardIds: state.grantedRewardIds,
      propertiesBase: state.propertiesBase,
    },
    session: {
      hp: state.hp,
      ep: state.ep,
      mp: state.mp,
      regen: state.regen,
      modifiers: state.modifiers,
      statusEffects: state.statusEffects,
      lastDamageAtMs: state.lastDamageAtMs,
      lifecycle: state.lifecycle,
      nextStatusInstanceId: state.nextStatusInstanceId,
    },
  }
}

type DeserializeFailure = {
  ok: false
  issues: readonly { path: string; message: string }[]
}

type DeserializeResult =
  { ok: true; state: GameplayPlayerAttributesState } | DeserializeFailure

type ParsedPlayerStateDocument =
  { ok: true; doc: GameplayPlayerStateDocumentV1 } | DeserializeFailure

function parsePlayerStateDocument(raw: unknown): ParsedPlayerStateDocument {
  if (!raw || typeof raw !== "object") {
    return { ok: false, issues: [{ path: "", message: "expected object" }] }
  }
  const doc = raw as Partial<GameplayPlayerStateDocumentV1>
  if (doc.version !== GAMEPLAY_PLAYER_STATE_DOCUMENT_VERSION) {
    return {
      ok: false,
      issues: [{ path: "version", message: "unsupported document version" }],
    }
  }
  if (!doc.progression || !doc.session) {
    return {
      ok: false,
      issues: [{ path: "", message: "missing progression or session" }],
    }
  }
  return { ok: true, doc: doc as GameplayPlayerStateDocumentV1 }
}

function mergePlayerStateDocument(
  doc: GameplayPlayerStateDocumentV1,
  sessionGeneration: number | null
): GameplayPlayerAttributesState {
  const base = gameplayPlayerAttributesInitialState(sessionGeneration)
  const xpTotal = doc.progression.xpTotal ?? base.xpTotal
  const merged: GameplayPlayerAttributesState = {
    ...base,
    sessionGeneration,
    xpTotal,
    level: gameplayLevelFromXp(xpTotal),
    soulPoints: doc.progression.soulPoints ?? base.soulPoints,
    elements: doc.progression.elements ?? base.elements,
    grantedRewardIds: doc.progression.grantedRewardIds ?? {},
    propertiesBase: {
      ...base.propertiesBase,
      ...doc.progression.propertiesBase,
    },
    hp: doc.session.hp ?? base.hp,
    ep: doc.session.ep ?? base.ep,
    mp: doc.session.mp ?? base.mp,
    regen: { ...base.regen, ...doc.session.regen },
    modifiers: doc.session.modifiers ?? [],
    statusEffects: doc.session.statusEffects ?? [],
    lastDamageAtMs: doc.session.lastDamageAtMs ?? null,
    lifecycle: doc.session.lifecycle ?? "alive",
    nextStatusInstanceId:
      doc.session.nextStatusInstanceId ?? base.nextStatusInstanceId,
  }
  const rebased = rebaseLevelOneResources(merged)
  return {
    ...rebased,
    ...gameplayResolveResourceCapacity(rebased, rebased.level),
  }
}

function rebaseLevelOneResources(
  state: GameplayPlayerAttributesState
): GameplayPlayerAttributesState {
  const policy = gameplayGetLevelResourceDefaults()
  if (state.level !== 1 || !policy?.initial) return state
  const rebase = (pool: GameplayResourcePool, max: number) => ({
    max,
    current:
      pool.max === max
        ? Math.min(max, pool.current)
        : Math.min(
            max,
            Math.max(0, (pool.current / Math.max(1, pool.max)) * max)
          ),
  })
  return {
    ...state,
    hp: rebase(state.hp, policy.hp),
    ep: rebase(state.ep, policy.ep),
    mp: rebase(state.mp, policy.mp),
    regen: { ...state.regen, ...policy.regen },
  }
}

export function gameplayDeserializePlayerStateDocument(
  raw: unknown,
  sessionGeneration: number | null
): DeserializeResult {
  const parsed = parsePlayerStateDocument(raw)
  if (!parsed.ok) return parsed
  return {
    ok: true,
    state: mergePlayerStateDocument(parsed.doc, sessionGeneration),
  }
}

export function gameplayRestorePlayerStateDocument(
  raw: unknown,
  sessionGeneration: number | null
): DeserializeResult {
  const parsed = gameplayDeserializePlayerStateDocument(raw, sessionGeneration)
  if (!parsed.ok) return parsed
  useGameplayPlayerAttributes.setState(parsed.state, true)
  return parsed
}
