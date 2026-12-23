import type { ReactNode } from "react"
import { LibraryShellClient } from "@/components/library-shell-client"

export default function LibraryCatalogLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <LibraryShellClient>{children}</LibraryShellClient>
}
