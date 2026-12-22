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

type PropertyRow = Readonly<{ label: string; value: string }>
type PropertyGroup = Readonly<{ title: string; rows: readonly PropertyRow[] }>

const yesNo = (value: boolean) => (value ? "Yes" : "No")
const numberOrNone = (value: number | null, unit = "") =>
  value === null ? "Not applicable" : `${value}${unit}`

function blockPropertyGroups(blockId: VoxelBlockId): readonly PropertyGroup[] {
  const { physical, gameplay, behaviour } = VOXEL_BLOCK_BY_ID[blockId]
  return [
    {
      title: "Physics",
      rows: [
        { label: "Solid", value: yesNo(physical.solid) },
        {
          label: "Collision",
          value: physical.collision ? "Enabled" : "Disabled",
        },
        {
          label: "Density",
          value: numberOrNone(physical.densityKgPerCubicMeter, " kg/m³"),
        },
        { label: "Surface friction", value: numberOrNone(physical.friction) },
      ],
    },
    {
      title: "Player movement",
      rows: [
        { label: "Movement speed", value: `${gameplay.speedFactor}×` },
        { label: "Slippery", value: yesNo(gameplay.slippery) },
        { label: "Water", value: yesNo(gameplay.water) },
        { label: "Buoyancy", value: String(gameplay.buoyancy) },
        {
          label: "Horizontal current",
          value: gameplay.current
            ? `X ${gameplay.current.tileX}, Z ${gameplay.current.tileZ}`
            : "None",
        },
      ],
    },
    {
      title: "Interaction & survival",
      rows: [
        { label: "Interactive", value: yesNo(gameplay.interactive) },
        { label: "Breakable", value: yesNo(gameplay.breakable) },
        { label: "Damage", value: String(gameplay.damage) },
        { label: "Durability", value: String(behaviour.durability) },
        {
          label: "Flammability",
          value: `${Math.round(behaviour.flammability * 100)}%`,
        },
      ],
    },
  ]
}

function PropertyGroupView({ title, rows }: PropertyGroup) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border p-4">
      <h3 className="text-sm font-medium">{title}</h3>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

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

  const blockGroups = entry.id.startsWith("block:")
    ? blockPropertyGroups(entry.id.slice(6) as VoxelBlockId)
    : []

  if (entry.id.startsWith("block:")) {
    const blockId = entry.id.slice(6) as VoxelBlockId
    const block = VOXEL_BLOCK_BY_ID[blockId]
    rows.push(
      { label: "Block ID", value: blockId },
      {
        label: "Dimensions",
        value: `${VOXEL_UNIT.tileSizeMeters} × ${VOXEL_UNIT.tileSizeMeters} × ${VOXEL_UNIT.tileSizeMeters} m`,
      },
      { label: "Material", value: block.visual.materialId }
    )
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h2 className="text-sm font-medium">Asset properties</h2>
      <p className="text-muted-foreground text-xs">
        Read-only values from the production registry. Preview controls do not
        change game physics.
      </p>
      <PropertyGroupView title="Identity & appearance" rows={rows} />
      <div className="grid gap-3 sm:grid-cols-2">
        {blockGroups.map((group) => (
          <PropertyGroupView key={group.title} {...group} />
        ))}
      </div>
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
