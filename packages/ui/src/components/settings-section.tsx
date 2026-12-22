import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"

export function SettingsSection({
  title,
  description,
  action,
  children,
  className,
}: Readonly<{
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}>) {
  return (
    <section
      className={cn(
        "border-border/80 flex min-w-0 flex-col gap-5 border-b pb-7 last:border-b-0 last:pb-0",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          {description && (
            <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  )
}

export function SettingsRow({
  label,
  description,
  children,
  className,
}: Readonly<{
  label: string
  description?: string
  children: ReactNode
  className?: string
}>) {
  return (
    <div
      className={cn(
        "border-border/50 flex min-w-0 flex-col gap-3 border-b py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        {description && (
          <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
            {description}
          </p>
        )}
      </div>
      <div className="flex min-w-0 shrink-0 items-center gap-2 sm:justify-end">
        {children}
      </div>
    </div>
  )
}
