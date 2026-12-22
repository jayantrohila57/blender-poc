import type { Metadata } from "next"
import { Geist_Mono, Instrument_Sans } from "next/font/google"

import "@workspace/ui/globals.css"
import "./cube.css"
import { ThemeProvider } from "@modules/theme"
import { cn } from "@workspace/ui/lib/utils"
import { GamePreferencesBridge } from "@/components/game-preferences-bridge"

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Cube",
  description:
    "A minimal interactive 3D sandbox to explore, interact, and experiment with a virtual world directly in your browser.",
  applicationName: "Cube",
  keywords: [
    "Cube",
    "3D Sandbox",
    "Browser Game",
    "Interactive 3D",
    "WebGL",
    "Three.js",
  ],
  openGraph: {
    title: "Cube",
    description: "Explore an interactive 3D world directly in your browser.",
    type: "website",
    siteName: "Cube",
  },
  robots: {
    index: true,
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
          <GamePreferencesBridge />
          <div className="relative isolate flex h-svh min-h-0 w-full flex-col">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
