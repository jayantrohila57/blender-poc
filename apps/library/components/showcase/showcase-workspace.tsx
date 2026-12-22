"use client"

import {
  assetCaseBuildVolume,
  assetCaseById,
  assetCaseId,
} from "@assets/registry"
import {
  SHOWCASE_LIGHTING_PRESETS,
  type ShowcaseDefinition,
  type ShowcaseModeId,
  type ShowcasePreviewConfiguration,
  type ShowcaseSelection,
  type ShowcaseVariantId,
  showcaseBuildRenderState,
  showcaseComputeStatistics,
  showcaseDefaultConfiguration,
  showcaseDefinitionByAssetId,
  showcaseResolveMaterialId,
  showcaseResolveSelection,
  showcaseSelectionToSearchParams,
} from "@assets/showcase"
import { VOXEL_BLOCK_BY_ID, VOXEL_BLOCK_IDS } from "@modules/voxel"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo, useRef, useState } from "react"
import { ShowcaseAssetProperties } from "./showcase-asset-properties"
import { ShowcaseConfiguration } from "./showcase-configuration"
import { ShowcaseModeTabs } from "./showcase-mode-tabs"
import { ShowcaseStatistics } from "./showcase-statistics"
import { ShowcaseVariantSelector } from "./showcase-variant-selector"
import { ShowcaseViewport } from "./showcase-viewport"

type ShowcaseWorkspaceProps = Readonly<{
  assetId: string
  from?: string
}>

function relatedAssetIds(assetId: string): string[] {
  if (assetId.startsWith("material:")) {
    const materialId = assetId.slice(9)
    return VOXEL_BLOCK_IDS.filter(
      (blockId) =>
        blockId !== "air" &&
        VOXEL_BLOCK_BY_ID[blockId].visual.materialId === materialId
    )
      .slice(0, 6)
      .map((blockId) => `block:${blockId}`)
  }
  if (assetId.startsWith("block:")) {
    const blockId = assetId.slice(6)
    const materialId =
      VOXEL_BLOCK_BY_ID[blockId as keyof typeof VOXEL_BLOCK_BY_ID]?.visual
        .materialId
    const related: string[] = []
    if (materialId) related.push(`material:${materialId}`)
    return related
  }
  return []
}

function useShowcaseSelection(definition: ShowcaseDefinition): {
  selection: ShowcaseSelection
  setMode: (mode: ShowcaseModeId) => void
  setVariant: (variant: ShowcaseVariantId) => void
  setConfiguration: (patch: Partial<ShowcasePreviewConfiguration>) => void
  reset: () => void
} {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const defaults = showcaseDefaultConfiguration(definition)
  const variantMemory = useRef<
    Partial<Record<ShowcaseModeId, ShowcaseVariantId>>
  >({})

  const urlState = useMemo(
    () => ({
      mode: searchParams.get("mode") ?? undefined,
      variant: searchParams.get("variant") ?? undefined,
      camera: searchParams.get("camera") ?? undefined,
      lighting: searchParams.get("lighting") ?? undefined,
      weather: searchParams.get("weather") ?? undefined,
      gridSize: searchParams.get("gridSize") ?? undefined,
      grid: searchParams.get("grid") ?? undefined,
      opacity: searchParams.get("opacity") ?? undefined,
    }),
    [searchParams]
  )

  const selection = showcaseResolveSelection(
    definition,
    urlState,
    variantMemory.current
  )

  variantMemory.current[selection.mode] = selection.variant

  const persist = useCallback(
    (next: ShowcaseSelection) => {
      const params = showcaseSelectionToSearchParams(next, defaults)
      const from = searchParams.get("from")
      if (from) params.set("from", from)
      const query = params.toString()
      router.push(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      })
    },
    [defaults, pathname, router, searchParams]
  )

  const setMode = useCallback(
    (mode: ShowcaseModeId) => {
      const variant =
        definition.modes
          .find((item) => item.id === mode)
          ?.variants.find((item) => item.id === variantMemory.current[mode])
          ?.id ??
        definition.modes.find((item) => item.id === mode)?.variants[0]?.id ??
        selection.variant
      persist({
        ...selection,
        mode,
        variant,
      })
    },
    [definition.modes, persist, selection]
  )

  const setVariant = useCallback(
    (variant: ShowcaseVariantId) => {
      variantMemory.current[selection.mode] = variant
      persist({ ...selection, variant })
    },
    [persist, selection]
  )

  const setConfiguration = useCallback(
    (patch: Partial<ShowcasePreviewConfiguration>) => {
      persist({
        ...selection,
        configuration: { ...selection.configuration, ...patch },
      })
    },
    [persist, selection]
  )

  const reset = useCallback(() => {
    variantMemory.current = {}
    const fresh = showcaseResolveSelection(definition, {}, {})
    persist(fresh)
  }, [definition, persist])

  return { selection, setMode, setVariant, setConfiguration, reset }
}

export function ShowcaseWorkspace({ assetId, from }: ShowcaseWorkspaceProps) {
  const definition = showcaseDefinitionByAssetId(assetId)
  if (!definition) return null

  return (
    <ShowcaseWorkspaceBody
      assetId={assetId}
      definition={definition}
      from={from}
    />
  )
}

function ShowcaseWorkspaceBody({
  assetId,
  definition,
  from,
}: Readonly<{
  assetId: string
  definition: ShowcaseDefinition
  from?: string
}>) {
  const { selection, setMode, setVariant, setConfiguration, reset } =
    useShowcaseSelection(definition)
  const [resetVersion, setResetVersion] = useState(0)

  const registeredCaseId = assetCaseId(
    definition.assetId,
    selection.mode,
    selection.variant
  )
  const { renderState, volume } = useMemo(() => {
    const entry = assetCaseById(registeredCaseId)
    if (!entry) throw new Error("Registered asset case not found")
    const nextVolume = assetCaseBuildVolume(entry)
    return {
      volume: nextVolume,
      renderState: showcaseBuildRenderState(nextVolume),
    }
  }, [registeredCaseId])

  const statistics = useMemo(
    () =>
      showcaseComputeStatistics(
        definition,
        selection.mode,
        volume,
        renderState.diagnostics
      ),
    [definition, renderState.diagnostics, selection.mode, volume]
  )

  const lighting = SHOWCASE_LIGHTING_PRESETS[selection.configuration.lighting]

  return (
    <div className="grid w-full min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,25rem)]">
      <section className="flex min-w-0 flex-col gap-3">
        <ShowcaseModeTabs
          definition={definition}
          mode={selection.mode}
          onModeChange={setMode}
        />
        <ShowcaseVariantSelector
          definition={definition}
          mode={selection.mode}
          variant={selection.variant}
          onVariantChange={setVariant}
        />
        <div className="flex h-[min(65vh,48rem)] min-h-80 flex-col">
          <ShowcaseViewport
            batches={renderState.batches}
            bounds={renderState.bounds}
            camera={selection.configuration.camera}
            lighting={lighting}
            showGrid={selection.configuration.showGrid}
            gridSize={selection.configuration.gridSize}
            opacityMultiplier={selection.configuration.previewOpacity}
            selectedMaterialId={showcaseResolveMaterialId(definition.target)}
            resetVersion={resetVersion}
            onResetCamera={() =>
              setConfiguration({
                camera: showcaseDefaultConfiguration(definition).camera,
              })
            }
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm">
          <div>
            <p className="font-medium">Registered case</p>
            <p className="text-muted-foreground text-xs break-all">
              {registeredCaseId}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              className="underline underline-offset-4"
              href={`http://localhost:3001/asset-case/${encodeURIComponent(registeredCaseId)}`}
              target="_blank"
              rel="noreferrer"
            >
              Test in Lab
            </a>
            <a
              className="underline underline-offset-4"
              href={`http://localhost:3000/asset-case/${encodeURIComponent(registeredCaseId)}`}
              target="_blank"
              rel="noreferrer"
            >
              Play in Game
            </a>
          </div>
        </div>
        <ShowcaseStatistics statistics={statistics} />
      </section>
      <aside className="flex min-w-0 flex-col gap-4 xl:border-l xl:pl-4">
        <ShowcaseAssetProperties
          assetId={assetId}
          from={from}
          relatedAssetIds={relatedAssetIds(assetId)}
        />
        <ShowcaseConfiguration
          definition={definition}
          configuration={selection.configuration}
          onConfigurationChange={setConfiguration}
        />
        <button
          type="button"
          onClick={() => {
            reset()
            setResetVersion((version) => version + 1)
          }}
          className="text-muted-foreground hover:text-foreground self-start text-sm underline underline-offset-4"
        >
          Reset showcase
        </button>
      </aside>
    </div>
  )
}
