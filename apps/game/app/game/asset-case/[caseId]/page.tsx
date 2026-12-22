import { notFound } from "next/navigation"
import { AssetCaseClient } from "./asset-case-client"

export default async function AssetCasePage({
  params,
}: Readonly<{ params: Promise<{ caseId: string }> }>) {
  const { caseId } = await params
  try {
    return <AssetCaseClient caseId={decodeURIComponent(caseId)} />
  } catch {
    notFound()
  }
}
