"use client"

import { cn } from "@workspace/ui/lib/utils"
import { type ReactNode, useEffect, useRef, useState } from "react"
import {
  libraryPreviewCanvasRelease,
  libraryPreviewCanvasWaitForSlot,
} from "@/lib/library-preview-canvas-budget"

type LibraryPreviewLazyMountProps = Readonly<{
  children: ReactNode
  className?: string
  placeholder?: ReactNode
}>

export function LibraryPreviewLazyMount({
  children,
  className,
  placeholder,
}: LibraryPreviewLazyMountProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [slotReady, setSlotReady] = useState(false)
  const acquiredRef = useRef(false)

  useEffect(() => {
    const element = rootRef.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "120px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    let cancelled = false
    void libraryPreviewCanvasWaitForSlot().then(() => {
      if (cancelled) {
        libraryPreviewCanvasRelease()
        return
      }
      acquiredRef.current = true
      setSlotReady(true)
    })
    return () => {
      cancelled = true
      if (acquiredRef.current) {
        acquiredRef.current = false
        libraryPreviewCanvasRelease()
      }
    }
  }, [visible])

  return (
    <div ref={rootRef} className={cn("size-full", className)}>
      {visible && slotReady
        ? children
        : (placeholder ?? (
            <div className="bg-muted/20 size-full animate-pulse" aria-hidden />
          ))}
    </div>
  )
}
