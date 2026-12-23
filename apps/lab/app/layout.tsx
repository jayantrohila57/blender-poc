import type { Metadata } from "next"
import { Geist_Mono, Instrument_Sans } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@modules/theme"
import { cn } from "@workspace/ui/lib/utils"

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: "Cube Lab",
    template: "%s · Cube Lab",
  },
  description:
    "Developer Lab for the Cube engine: scenario playground, system workspaces, map tooling, and live diagnostics.",
  applicationName: "Cube Lab",
  keywords: [
    "Cube",
    "developer lab",
    "engine scenarios",
    "voxel engine",
    "playground",
    "WebGL",
  ],
  openGraph: {
    title: "Cube Lab",
    description:
      "Run and verify Cube engine scenarios across movement, physics, interaction, and presentation systems.",
    type: "website",
    siteName: "Cube Lab",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        instrumentSans.variable
      )}
    >
      <body className="relative">
        <ThemeProvider>
          <div className="relative isolate flex h-svh min-h-0 w-full flex-col">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
