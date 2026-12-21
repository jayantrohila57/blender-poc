"use client"
import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import { ShellSidebarProviders, useShellSidebarStore } from "@features/sidebar"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogPopup,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { SidebarTrigger } from "@workspace/ui/components/sidebar"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { SearchIcon, SunMoonIcon } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { type ReactNode, useEffect, useState } from "react"
import { assetHref, libraryCategories, libraryMatches } from "./library-data"

const LibrarySidebar = dynamic(
  () => import("./library-sidebar").then((m) => m.LibrarySidebar),
  { ssr: false }
)

function LibraryHeader() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const category = libraryCategories.find(
    (c) =>
      pathname === `/categories/${c.id}` ||
      c.entries.some(
        (entry) =>
          pathname === `/assets/${encodeURIComponent(entry.id)}` ||
          pathname === `/assets/${entry.id}`
      )
  )
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])
  const results = ASSET_CATALOGUE_ENTRIES.filter((entry) =>
    libraryMatches(entry, query)
  )
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <SidebarTrigger />
      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden text-sm"
      >
        <Link href="/" className="shrink-0 font-medium">
          Cube Library
        </Link>
        {category && (
          <>
            <span className="text-muted-foreground">/</span>
            <Link
              className="text-muted-foreground truncate"
              href={`/categories/${category.id}`}
            >
              {category.label}
            </Link>
          </>
        )}
      </nav>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Search library"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <SunMoonIcon />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup>
          <DialogTitle>Search library</DialogTitle>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setOpen(false)
              router.push(`/search?q=${encodeURIComponent(query)}`)
            }}
          >
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search assets, categories, tags…"
              aria-label="Search library"
            />
          </form>
          <div className="max-h-80 overflow-y-auto py-2">
            {results.length ? (
              results.map((entry) => (
                <Link
                  key={entry.id}
                  className="hover:bg-muted focus-visible:ring-ring block rounded-md px-3 py-2 text-sm focus-visible:ring-2"
                  href={assetHref(entry.id)}
                  onClick={() => setOpen(false)}
                >
                  {entry.title}
                  <span className="text-muted-foreground ml-2 text-xs">
                    {
                      libraryCategories.find((c) => c.entries.includes(entry))
                        ?.label
                    }
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-muted-foreground p-3 text-sm">
                No matching assets.
              </p>
            )}
          </div>
        </DialogPopup>
      </Dialog>
    </header>
  )
}

export function LibraryShell({ children }: Readonly<{ children: ReactNode }>) {
  const leftOpen = useShellSidebarStore((state) => state.leftOpen)
  const setLeftOpen = useShellSidebarStore((state) => state.setLeftOpen)
  const [preferencesLoaded, setPreferencesLoaded] = useState(false)
  useEffect(() => {
    const stored = localStorage.getItem("library-sidebar-open")
    if (stored !== null) setLeftOpen(stored === "true")
    setPreferencesLoaded(true)
  }, [setLeftOpen])
  useEffect(() => {
    if (preferencesLoaded)
      localStorage.setItem("library-sidebar-open", String(leftOpen))
  }, [leftOpen, preferencesLoaded])
  return (
    <TooltipProvider>
      <ShellSidebarProviders leftSidebar={<LibrarySidebar />}>
        <LibraryHeader />
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</div>
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
