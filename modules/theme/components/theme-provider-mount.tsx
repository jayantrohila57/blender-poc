"use client"

import { WEB_PAGE_SHELL_STYLE } from "@modules/_shared/constants/web-page-shell.constants"
import type { ThemeProviderBootState } from "@modules/theme/theme.types"
import { useEffect, useState } from "react"

type ThemeProviderMountProps = {
  children: React.ReactNode
}

export function ThemeProviderMount({ children }: ThemeProviderMountProps) {
  const [bootState, setBootState] = useState<ThemeProviderBootState>({
    status: "loading",
  })

  useEffect(() => {
    setBootState({ status: "ready" })
  }, [])

  if (bootState.status === "loading") {
    return (
      <div
        style={{ ...WEB_PAGE_SHELL_STYLE, visibility: "hidden" }}
        aria-busy="true"
      >
        {children}
      </div>
    )
  }

  return children
}
