"use client"

import type { ShowcaseSceneStatistics } from "@assets/showcase"

type ShowcaseStatisticsProps = Readonly<{
  statistics: ShowcaseSceneStatistics
}>

export function ShowcaseStatistics({ statistics }: ShowcaseStatisticsProps) {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h2 className="text-sm font-medium">Scene statistics</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
        {statistics.rows.map((row) => (
          <span key={row.id} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium sm:col-span-1">{row.value}</dd>
          </span>
        ))}
      </dl>
      {statistics.diagnostics && statistics.diagnostics.length > 0 ? (
        <ShowcaseDiagnosticsSection diagnostics={statistics.diagnostics} />
      ) : null}
    </div>
  )
}

function ShowcaseDiagnosticsSection({
  diagnostics,
}: Readonly<{
  diagnostics: NonNullable<ShowcaseSceneStatistics["diagnostics"]>
}>) {
  return (
    <div className="border-t pt-4">
      <h3 className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
        Rendering diagnostics
      </h3>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
        {diagnostics.map((row) => (
          <span key={row.id} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd>{row.value}</dd>
          </span>
        ))}
      </dl>
    </div>
  )
}
