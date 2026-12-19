import { GAMEPLAY_EVENT_LOG_CAPACITY } from "@modules/gameplay/gameplay.constants"
import type { GameplayEvent } from "@modules/gameplay/gameplay-event.types"

type Listener = () => void

let nextId = 1
let generation = 0
const log: GameplayEvent[] = []
const listeners = new Set<Listener>()

function notify() {
  for (const listener of listeners) listener()
}

export function gameplayEventLogReset(sessionGeneration: number): void {
  generation = sessionGeneration
  log.length = 0
  notify()
}

export function gameplayPublish(
  event: Omit<GameplayEvent, "id" | "atMs" | "sessionGeneration">
): GameplayEvent {
  const entry: GameplayEvent = {
    id: nextId++,
    atMs: performance.now(),
    sessionGeneration: generation,
    ...event,
  }
  log.push(entry)
  if (log.length > GAMEPLAY_EVENT_LOG_CAPACITY) log.shift()
  notify()
  return entry
}

export function gameplayPeekEvents(): readonly GameplayEvent[] {
  return log
}

export function gameplaySubscribeEvents(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
