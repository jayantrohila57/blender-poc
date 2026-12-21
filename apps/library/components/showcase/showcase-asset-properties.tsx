"use client"

import { assetCatalogueEntryById } from "@assets/catalogue"
import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_MATERIAL_BY_ID,
  VOXEL_UNIT,
  type VoxelBlockId,
} from "@modules/voxel"
import Link from "next/link"
import { assetHref } from "@/app/library-data"

type ShowcaseAssetPropertiesProps = Readonly<{
  assetId: string
  from?: string
  relatedAssetIds: readonly string[]
}>

export function ShowcaseAssetProperties({
  assetId,
  from,
  relatedAssetIds,
}: ShowcaseAssetPropertiesProps) {
  const entry = assetCatalogueEntryById(assetId)
  if (!entry) return null

  const rows: { label: string; value: string }[] = [
    { label: "ID", value: entry.id },
  ]

  if (entry.id.startsWith("material:")) {
    const materialId = entry.id.slice(9)
    const material =
      VOXEL_MATERIAL_BY_ID[materialId as keyof typeof VOXEL_MATERIAL_BY_ID]
    rows.push(
      { label: "Material ID", value: materialId },
      {
        label: "Colour",
        value: material?.surfaceColor ?? "—",
      },
      {
        label: "Opacity",
        value: material ? String(material.defaultOpacity) : "—",
      }
    )
  }

  if (entry.id.startsWith("block:")) {
    const blockId = entry.id.slice(6) as VoxelBlockId
    const block = VOXEL_BLOCK_BY_ID[blockId]
    rows.push(
      { label: "Block ID", value: blockId },
      {
        label: "Dimensions",
        value: `${VOXEL_UNIT.tileSizeMeters} × ${VOXEL_UNIT.tileSizeMeters} × ${VOXEL_UNIT.tileSizeMeters} m`,
      },
      { label: "Material", value: block.visual.materialId },
      {
        label: "Collision",
        value: block.physical.collision ? "Enabled" : "Disabled",
      },
      {
        label: "Interactive",
        value: block.gameplay.interactive ? "Yes" : "No",
      }
    )
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h2 className="text-sm font-medium">Asset properties</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {rows.map((row) => (
          <span key={row.label} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium">{row.value}</dd>
          </span>
        ))}
      </dl>
      {relatedAssetIds.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Related assets</h3>
          <ul className="flex flex-wrap gap-2 text-sm">
            {relatedAssetIds.map((id) => {
              const related = assetCatalogueEntryById(id)
              if (!related) return null
              return (
                <li key={id}>
                  <Link className="underline" href={assetHref(id, from)}>
                    {related.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
