"use client"

import { WEB_PAGE_SHELL_STYLE } from "@modules/_shared/constants/web-page-shell.constants"
import type { ThemeProviderBootState } from "@modules/theme/theme.types"
import { useEffect, useState } from "react"

type ThemeProviderMountProps = Readonly<{
  children: React.ReactNode
}>

export function ThemeProviderMount({ children }: ThemeProviderMountProps) {
  const [bootState, setBootState] = useState<ThemeProviderBootState>({
    status: "loading",
  })

  useEffect(() => {
    setBootState({ status: "ready" })
  }, [])

  const isLoading = bootState.status === "loading"

  return (
    <div
      style={
        isLoading
          ? { ...WEB_PAGE_SHELL_STYLE, visibility: "hidden" }
          : undefined
      }
      aria-busy={isLoading}
    >
      {children}
    </div>
  )
}
