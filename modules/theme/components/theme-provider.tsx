"use client"

import { ThemeProviderMount } from "@modules/theme/components/theme-provider-mount"
import { ToastProvider } from "@workspace/ui/components/toast"
import dynamic from "next/dynamic"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type * as React from "react"

const EnvironmentGameTokensProvider = dynamic(
  () =>
    import("@modules/environment").then((module) => ({
      default: module.EnvironmentGameTokensProvider,
    })),
  { ssr: false }
)

function ThemeProvider({
  children,
  ...props
}: Readonly<React.ComponentProps<typeof NextThemesProvider>>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <ToastProvider>
        <ThemeProviderMount>
          <EnvironmentGameTokensProvider />
          {children}
        </ThemeProviderMount>
      </ToastProvider>
    </NextThemesProvider>
  )
}

export { ThemeProvider }
