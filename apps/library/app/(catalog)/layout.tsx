import type { ReactNode } from "react"
import { LibraryShellClientLazy } from "@/components/library-shell-client"

export default function LibraryCatalogLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <LibraryShellClientLazy>{children}</LibraryShellClientLazy>
}
