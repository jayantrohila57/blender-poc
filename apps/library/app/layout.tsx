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
    default: "Cube Library",
    template: "%s · Cube Library",
  },
  description:
    "Browse Cube production asset definitions, voxel material previews, and shared UI compositions.",
  applicationName: "Cube Library",
  keywords: [
    "Cube",
    "asset library",
    "voxel materials",
    "catalogue",
    "game assets",
  ],
  openGraph: {
    title: "Cube Library",
    description:
      "Catalogue of block and material previews plus Library metadata for shared UI features.",
    type: "website",
    siteName: "Cube Library",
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
