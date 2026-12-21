"use client"

import { cn } from "@workspace/ui/lib/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"

const LINKS = [
  { href: "/game-prototype/play", label: "Play" },
  { href: "/game-prototype/configuration", label: "Configuration" },
  { href: "/game-prototype/diagnostics", label: "Diagnostics" },
  { href: "/game-prototype/documentation", label: "Documentation" },
] as const

export function GamePrototypeNav() {
  const pathname = usePathname()
  return (
    <nav
      className="flex flex-wrap gap-2 border-b px-4 py-2 text-sm"
      aria-label="Game prototype"
    >
      <span className="text-muted-foreground pe-2 font-medium">
        Game Prototype
      </span>
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "rounded-md px-2 py-1 transition-colors",
            pathname === link.href || pathname.startsWith(`${link.href}/`)
              ? "bg-muted font-medium"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
