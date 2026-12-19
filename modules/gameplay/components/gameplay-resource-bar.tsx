import { cn } from "@workspace/ui/lib/utils"

type GameplayResourceBarProps = Readonly<{
  label: string
  current: number
  max: number
  fillClassName: string
  className?: string
}>

export function GameplayResourceBar({
  label,
  current,
  max,
  fillClassName,
  className,
}: GameplayResourceBarProps) {
  const safeMax = Math.max(1, max)
  const displayCurrent = Math.round(current * 10) / 10
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <div className="flex items-baseline justify-between gap-2 text-[10px] leading-none">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className="tabular-nums">
          {displayCurrent}/{max}
        </span>
      </div>
      <meter
        className={cn("bg-muted/60 h-1.5 w-full rounded-full", fillClassName)}
        min={0}
        max={safeMax}
        value={current}
        aria-label={`${label} ${displayCurrent} of ${max}`}
      />
    </div>
  )
}
