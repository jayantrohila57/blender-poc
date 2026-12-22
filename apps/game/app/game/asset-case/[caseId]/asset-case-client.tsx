"use client"

import { assetCaseBuildPlayable, assetCaseById } from "@assets/registry"
import dynamic from "next/dynamic"
import { useCallback } from "react"

const ShellPlayableAssetCase = dynamic(
  () =>
    import("@modules/shell").then((module) => module.ShellPlayableAssetCase),
  { ssr: false }
)

export function AssetCaseClient({ caseId }: Readonly<{ caseId: string }>) {
  const entry = assetCaseById(caseId)
  const build = useCallback(() => {
    if (!entry) throw new Error("Unknown asset case")
    return assetCaseBuildPlayable(entry)
  }, [entry])
  if (!entry) return <main className="p-6">Case is not registered.</main>
  return (
    <div className="flex h-svh min-h-0 flex-col">
      <ShellPlayableAssetCase caseId={caseId} build={build} />
    </div>
  )
}
