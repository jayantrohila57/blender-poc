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
    default: "Cube · Play",
    template: "%s · Cube · Play",
  },
  description:
    "Playable Cube sandbox: roll, jump, and explore a voxel world in the browser with live player and world inspectors.",
  applicationName: "Cube",
  keywords: [
    "Cube",
    "browser game",
    "voxel",
    "3D sandbox",
    "WebGL",
    "interactive 3D",
  ],
  openGraph: {
    title: "Cube",
    description:
      "Playable voxel sandbox with physics, rolling movement, and in-browser 3D viewport.",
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
          <div className="relative isolate flex h-svh min-h-0 w-full flex-col">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
