"use client"

import { gameplayPeekEvents, gameplaySubscribeEvents } from "@modules/gameplay"
import { useEffect, useState } from "react"

export function GameCheckpointFeedback() {
  const [event, setEvent] = useState(0)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const unsubscribe = gameplaySubscribeEvents(() => {
      const entry = gameplayPeekEvents().at(-1)
      if (entry?.kind !== "checkpoint.activate") return
      setEvent(entry.id)
      clearTimeout(timer)
      timer = setTimeout(() => setEvent(0), 2200)
    })
    return () => {
      unsubscribe()
      clearTimeout(timer)
    }
  }, [])
  if (!event) return null
  return (
    <output className="cube-overlay pointer-events-none absolute top-28 left-1/2 z-20 -translate-x-1/2 px-4 py-2 text-center text-xs text-[#a7e7f3]">
      Save spring attuned · Respawn point updated
    </output>
  )
}
