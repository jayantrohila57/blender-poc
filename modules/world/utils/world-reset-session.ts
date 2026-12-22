import { worldDeserializeSessionDocument } from "@modules/world/utils/world-deserialize-session-document"
import {
  worldAttemptAtomicSessionReplacement,
  worldPeekGameSession,
} from "@modules/world/utils/world-game-session"
import { worldSerializeSessionDocument } from "@modules/world/utils/world-serialize-session-document"
import type { WorldSessionDocument } from "@modules/world/world-session-document.types"

export type WorldResetSessionResult =
  | { ok: true; sessionGeneration: number }
  | {
      ok: false
      reason: "no-active-session" | "invalid-spawn" | "level-block-disallowed"
    }

export type WorldLoadSessionResult =
  | { ok: true; sessionGeneration: number }
  | {
      ok: false
      reason:
        | "no-active-session"
        | "invalid-spawn"
        | "invalid-document"
        | "level-block-disallowed"
      issues?: { path: string; message: string }[]
    }

export function worldResetSessionToSeededFixture(): WorldResetSessionResult {
  return worldAttemptAtomicSessionReplacement({ kind: "seeded-reset" })
}

export function worldLoadSessionDocument(raw: unknown): WorldLoadSessionResult {
  const parsed = worldDeserializeSessionDocument(raw)
  if (!parsed.ok) {
    return { ok: false, reason: "invalid-document", issues: parsed.issues }
  }

  const replaced = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume: parsed.volume,
    configuredSpawnTile: parsed.configuredSpawnTile,
    bounds: parsed.document.playableTileBounds,
  })

  if (!replaced.ok) {
    return replaced
  }

  return { ok: true, sessionGeneration: replaced.sessionGeneration }
}

export function worldSerializeActiveSessionDocument(): WorldSessionDocument | null {
  const session = worldPeekGameSession()
  if (!session) {
    return null
  }
  return worldSerializeSessionDocument(session)
}
