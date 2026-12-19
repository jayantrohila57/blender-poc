"use client"

import {
  worldLoadSessionDocument,
  worldPeekSessionLifecycle,
  worldResetSessionToSeededFixture,
  worldSerializeActiveSessionDocument,
  worldStringifySessionDocument,
} from "@modules/world"
import { worldSubscribeSessionLifecycle } from "@modules/world/utils/world-session-lifecycle"
import { WORLD_SESSION_LIMITS } from "@modules/world/world.constants"
import { Button } from "@workspace/ui/components/button"
import { useState, useSyncExternalStore } from "react"

export function WorldSessionControls() {
  const lifecycle = useSyncExternalStore(
    worldSubscribeSessionLifecycle,
    worldPeekSessionLifecycle,
    worldPeekSessionLifecycle
  )
  const [payload, setPayload] = useState("")
  const [message, setMessage] = useState<string | null>(null)

  const busy =
    lifecycle.phase === "loading" ||
    lifecycle.phase === "resetting" ||
    lifecycle.phase === "initializing"

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-2"
      data-slot="world-session-controls"
    >
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={busy}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => {
            const result = worldResetSessionToSeededFixture()
            setMessage(
              result.ok
                ? `Reset OK (gen ${result.sessionGeneration})`
                : `Reset blocked: ${result.reason}`
            )
          }}
        >
          Reset playfield
        </Button>
        <Button
          disabled={busy}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => {
            const document = worldSerializeActiveSessionDocument()
            if (!document) {
              setMessage("No active session to export")
              return
            }
            setPayload(worldStringifySessionDocument(document))
            setMessage("Exported active session JSON")
          }}
        >
          Export JSON
        </Button>
        <Button
          disabled={busy || payload.trim().length === 0}
          size="sm"
          type="button"
          onClick={() => {
            if (payload.length > WORLD_SESSION_LIMITS.maxJsonCharacters) {
              setMessage("Session JSON exceeds the import size limit")
              return
            }
            try {
              const parsed: unknown = JSON.parse(payload)
              const result = worldLoadSessionDocument(parsed)
              if (!result.ok) {
                setMessage(
                  result.reason === "invalid-document"
                    ? `Invalid: ${result.issues?.map((i) => i.message).join(", ")}`
                    : `Load blocked: ${result.reason}`
                )
                return
              }
              setMessage(`Loaded session (gen ${result.sessionGeneration})`)
            } catch {
              setMessage("Clipboard JSON is not valid JSON")
            }
          }}
        >
          Load JSON
        </Button>
      </div>
      <textarea
        aria-label="World session JSON"
        className="border-input bg-background text-foreground min-h-24 w-full rounded-md border p-2 font-mono text-xs"
        placeholder="Session document JSON…"
        value={payload}
        onChange={(event) => {
          setPayload(event.target.value)
        }}
      />
      {message ? (
        <p className="text-muted-foreground text-xs" role="status">
          {message}
        </p>
      ) : null}
      <p className="text-muted-foreground text-xs">
        Lifecycle: {lifecycle.phase}
        {lifecycle.blockedReason ? ` — ${lifecycle.blockedReason}` : ""}
      </p>
    </div>
  )
}
