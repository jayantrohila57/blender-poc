"use client"

import { useEffect } from "react"
import { useShellSidebarStore } from "./shell-sidebar-store"

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

export function ShellSidebarHotkeys() {
  const toggleRight = useShellSidebarStore((state) => state.toggleRight)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.key.toLowerCase() !== "b" ||
        !event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        isTypingTarget(event.target)
      ) {
        return
      }

      event.preventDefault()
      toggleRight()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [toggleRight])

  return null
}
