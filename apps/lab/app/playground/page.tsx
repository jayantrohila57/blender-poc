import { labScenarioById, labScenarioGroupsForScope } from "@modules/lab"
import { notFound } from "next/navigation"
import { LabPageClient } from "@/app/playground/lab-page-client"

export default async function LabPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{
    system?: string | string[]
    scenario?: string | string[]
  }>
}>) {
  const { system, scenario } = await searchParams
  const scope = typeof system === "string" ? system : undefined
  const selected = typeof scenario === "string" ? scenario : undefined
  const groups = scope ? labScenarioGroupsForScope(scope) : undefined
  if (groups && groups.length === 0) notFound()
  if (
    selected &&
    (!labScenarioById(selected) ||
      (groups && !groups.some((group) => group.ids.includes(selected))))
  )
    notFound()
  return (
    <LabPageClient
      key={`${scope ?? "all"}:${selected ?? ""}`}
      scenarioGroups={groups}
      initialScenarioId={selected}
    />
  )
}
