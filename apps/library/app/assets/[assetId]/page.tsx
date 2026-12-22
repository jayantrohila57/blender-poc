import { assetCatalogueEntryById } from "@assets/catalogue"
import { notFound } from "next/navigation"
import { LibraryAssetPageClient } from "@/app/library-asset-page-client"

type LibraryAssetPageProps = Readonly<{
  params: Promise<{ assetId: string }>
  searchParams: Promise<{ from?: string }>
}>

export default async function LibraryAssetPage({
  params,
  searchParams,
}: LibraryAssetPageProps) {
  const { assetId: encodedId } = await params
  let assetId: string
  try {
    assetId = decodeURIComponent(encodedId)
  } catch {
    notFound()
  }
  if (!assetCatalogueEntryById(assetId)) notFound()
  const { from } = await searchParams
  return <LibraryAssetPageClient key={assetId} assetId={assetId} from={from} />
}
