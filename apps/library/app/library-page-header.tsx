import type { ReactNode } from "react"

export function LibraryPageHeader({
  label,
  title,
  description,
  actions,
}: {
  label?: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-2xl flex-col gap-2">
        {label && <p className="text-muted-foreground text-sm">{label}</p>}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>
      {actions}
    </header>
  )
}
