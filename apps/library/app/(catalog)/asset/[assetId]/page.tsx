import { LibraryAssetDetailPageClient } from "@/app/library-asset-detail-page-client"

type LibraryAssetDetailPageProps = Readonly<{
  params: Promise<{ assetId: string }>
}>

export default async function LibraryAssetDetailPage({
  params,
}: LibraryAssetDetailPageProps) {
  const { assetId } = await params
  return <LibraryAssetDetailPageClient assetId={decodeURIComponent(assetId)} />
}
