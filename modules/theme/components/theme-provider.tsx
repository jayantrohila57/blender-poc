"use client"

import { ThemeProviderMount } from "@modules/theme/components/theme-provider-mount"
import dynamic from "next/dynamic"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type * as React from "react"

const ThemeHotkey = dynamic(
  () =>
    import("@modules/theme/components/theme-hotkey").then((module) => ({
      default: module.ThemeHotkey,
    })),
  { ssr: false }
)

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <ThemeProviderMount>
        <ThemeHotkey />
        {children}
      </ThemeProviderMount>
    </NextThemesProvider>
  )
}

export { ThemeProvider }
