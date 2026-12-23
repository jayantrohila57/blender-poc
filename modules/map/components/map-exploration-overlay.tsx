"use client"

import { useGameplayRuntime } from "@modules/gameplay"
import { usePlayerStore } from "@modules/player"
import { VOXEL_UNIT } from "@modules/voxel"
import {
  useWorldTrail,
  useWorldZones,
  type WorldFlatGroundProfile,
} from "@modules/world"
import { useMemo, useState } from "react"

type MapView = "local" | "region" | "world"
const nextView: Record<MapView, MapView> = {
  local: "region",
  region: "world",
  world: "local",
}

function ExplorationMap({
  ground,
  view,
}: Readonly<{ ground: WorldFlatGroundProfile; view: MapView }>) {
  const tile = usePlayerStore((s) => s.tilePosition)
  const visited = useWorldTrail((s) => s.visited)
  const jumps = useWorldTrail((s) => s.jumps)
  const flight = useWorldTrail((s) => s.flight)
  const zones = useWorldZones((s) => s.definitions)
  const discovered = useWorldZones((s) => s.discoveredIds)
  const checkpoint = useGameplayRuntime((s) => s.checkpointTile)
  const { bounds, spawn, destination } = ground
  const extent = useMemo(() => {
    const result = {
      minX: Math.min(spawn.tileX, destination.tileX),
      maxX: Math.max(spawn.tileX, destination.tileX),
      minZ: Math.min(spawn.tileZ, destination.tileZ),
      maxZ: Math.max(spawn.tileZ, destination.tileZ),
    }
    for (const p of visited) {
      result.minX = Math.min(result.minX, p.tileX)
      result.maxX = Math.max(result.maxX, p.tileX)
      result.minZ = Math.min(result.minZ, p.tileZ)
      result.maxZ = Math.max(result.maxZ, p.tileZ)
    }
    return result
  }, [spawn, destination, visited])
  const minX = Math.min(
    extent.minX,
    tile.tileX,
    checkpoint?.tileX ?? tile.tileX
  )
  const maxX = Math.max(
    extent.maxX,
    tile.tileX,
    checkpoint?.tileX ?? tile.tileX
  )
  const minZ = Math.min(
    extent.minZ,
    tile.tileZ,
    checkpoint?.tileZ ?? tile.tileZ
  )
  const maxZ = Math.max(
    extent.maxZ,
    tile.tileZ,
    checkpoint?.tileZ ?? tile.tileZ
  )
  const frames = {
    world: {
      span: Math.max(
        bounds.maxTileX - bounds.minTileX + 1,
        bounds.maxTileZ - bounds.minTileZ + 1
      ),
      cx: (bounds.minTileX + bounds.maxTileX + 1) / 2,
      cz: (bounds.minTileZ + bounds.maxTileZ + 1) / 2,
    },
    region: {
      span: Math.max(maxX - minX, maxZ - minZ, 40) + 24,
      cx: (minX + maxX) / 2,
      cz: (minZ + maxZ) / 2,
    },
    local: { span: 40, cx: tile.tileX, cz: tile.tileZ },
  }
  const { span, cx, cz } = frames[view]
  const x = cx - span / 2
  const z = cz - span / 2
  const radius = span / 70
  const path = useMemo(
    () =>
      visited
        .filter(
          (p) =>
            p.tileX >= x &&
            p.tileX < x + span &&
            p.tileZ >= z &&
            p.tileZ < z + span
        )
        .map((p) => `M${p.tileX} ${p.tileZ}h1v1h-1z`)
        .join(""),
    [visited, x, z, span]
  )
  const jumpPath = useMemo(
    () =>
      [...jumps, ...(flight ? [flight] : [])]
        .map((jump) =>
          jump
            .map(
              (p, index) =>
                `${index ? "L" : "M"}${p.tileX + 0.5} ${p.tileZ + 0.5}`
            )
            .join(" ")
        )
        .join(" "),
    [jumps, flight]
  )
  const inView = (p: typeof tile) =>
    p.tileX >= x && p.tileX < x + span && p.tileZ >= z && p.tileZ < z + span
  return (
    <svg
      viewBox={`${x} ${z} ${span} ${span}`}
      role="img"
      aria-label={`${view} exploration map with trail and destination`}
      className="aspect-square w-full rounded-md border border-white/10 bg-[#252c29]"
    >
      <title>Exploration map</title>
      <rect
        x={bounds.minTileX}
        y={bounds.minTileZ}
        width={bounds.maxTileX - bounds.minTileX + 1}
        height={bounds.maxTileZ - bounds.minTileZ + 1}
        fill={ground.authored ? "#1b211e" : "#414943"}
      />
      {zones
        .filter((zone) => discovered.includes(zone.id))
        .map((zone) =>
          ground.authored ? (
            <circle
              key={zone.id}
              data-map-zone={zone.id}
              cx={(zone.bounds.minTileX + zone.bounds.maxTileX + 1) / 2}
              cy={(zone.bounds.minTileZ + zone.bounds.maxTileZ + 1) / 2}
              r={radius * 0.65}
              fill={zone.color}
              fillOpacity={0.5}
              stroke={zone.color}
              strokeWidth={Math.max(0.25, span / 350)}
            >
              <title>{zone.name}</title>
            </circle>
          ) : (
            <rect
              key={zone.id}
              data-map-zone={zone.id}
              x={zone.bounds.minTileX}
              y={zone.bounds.minTileZ}
              width={zone.bounds.maxTileX - zone.bounds.minTileX + 1}
              height={zone.bounds.maxTileZ - zone.bounds.minTileZ + 1}
              fill={zone.color}
              fillOpacity={0.12}
              stroke={zone.color}
              strokeOpacity={0.65}
              strokeWidth={Math.max(0.25, span / 350)}
            >
              <title>{zone.name}</title>
            </rect>
          )
        )}
      <path
        d={path}
        fill="#cfc29a"
        stroke="#cfc29a"
        strokeWidth={Math.max(0.1, span / 350)}
      />
      <path
        d={jumpPath}
        data-explore-jump-path
        fill="none"
        stroke="#a9d4eb"
        strokeWidth={Math.max(0.23, span / 350)}
        strokeDasharray={`${Math.max(0.3, span / 320)} ${Math.max(0.22, span / 400)}`}
        strokeLinecap="round"
      />
      {[
        { ...spawn, id: "start", color: "#8cc9b4" },
        { ...destination, id: "destination", color: "#f0ce83" },
        ...(checkpoint
          ? [{ ...checkpoint, id: "save-point", color: "#77d6ee" }]
          : []),
        { ...tile, id: "player", color: "#fff" },
      ]
        .filter(inView)
        .map((p) => (
          <circle
            key={p.id}
            cx={p.tileX + 0.5}
            cy={p.tileZ + 0.5}
            r={radius}
            fill={p.color}
            stroke="#171c18"
            strokeWidth={radius * 0.28}
          />
        ))}
    </svg>
  )
}

/** Sparse explored tiles only: never enumerate the full four-million-cell map. */
export function MapExplorationOverlay({
  ground,
}: Readonly<{ ground: WorldFlatGroundProfile }>) {
  const [view, setView] = useState<MapView>("region")
  const [visible, setVisible] = useState(true)
  const tile = usePlayerStore((s) => s.tilePosition)
  const distance = useWorldTrail((s) => s.distanceMeters)
  const count = useWorldTrail((s) => s.visited.length)
  const jumpCount = useWorldTrail((s) => s.jumps.length)
  const complete = useGameplayRuntime((s) => s.allObjectivesComplete)
  const checkpoint = useGameplayRuntime((s) => s.checkpointTile)
  const remaining =
    Math.hypot(
      ground.destination.tileX - tile.tileX,
      ground.destination.tileZ - tile.tileZ
    ) * VOXEL_UNIT.tileSizeMeters
  return (
    <aside
      className="absolute top-18 right-4 z-20 w-[min(10rem,42vw)] rounded-lg border border-white/15 bg-[#151b17]/90 p-2 text-xs text-[#f0f2eb] shadow-lg sm:top-20 sm:right-6 sm:w-52"
      aria-label="Exploration progress"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={visible}
          onClick={() => setVisible((v) => !v)}
          className="min-h-8 font-medium focus-visible:outline-2"
        >
          Map {visible ? "−" : "+"}
        </button>
        {visible && (
          <button
            type="button"
            onClick={() => setView((v) => nextView[v])}
            aria-label={`Map view: ${view}. Switch to ${nextView[view]}`}
            className="min-h-8 rounded border border-white/20 px-2 text-[10px] hover:bg-white/10"
          >
            {view === "world"
              ? ground.authored
                ? "Cave"
                : "2 km"
              : view === "local"
                ? "40 m"
                : "Region"}
          </button>
        )}
      </div>
      {visible && (
        <>
          <ExplorationMap ground={ground} view={view} />
          <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[10px] text-[#c0cbc0]">
            <span>● You</span>
            <span className="text-[#8cc9b4]">● Start</span>
            <span className="text-[#f0ce83]">● End</span>
            <span className="text-[#a9d4eb]">┄ Jump</span>
            <span className="text-[#77d6ee]">● Save point</span>
          </div>
        </>
      )}
      <MapZoneStatus />
      <dl className="mt-2 grid gap-1 border-t border-white/10 pt-2 text-[10px] tabular-nums">
        <div className="flex justify-between gap-2">
          <dt>Position</dt>
          <dd data-explore-position>
            {tile.tileX}, {tile.tileZ}
          </dd>
        </div>
        {checkpoint && (
          <div className="flex justify-between gap-2">
            <dt>Save point</dt>
            <dd data-checkpoint-position>
              {checkpoint.tileX}, {checkpoint.tileZ}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <dt>Traveled</dt>
          <dd data-explore-distance>{Math.round(distance)} m</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Exit distance</dt>
          <dd data-explore-remaining>{Math.round(remaining)} m</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Explored tiles</dt>
          <dd data-explore-count>{count}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Jumps</dt>
          <dd data-explore-jumps>{jumpCount}</dd>
        </div>
      </dl>
      <p className="mt-2 rounded bg-white/5 p-1.5 text-[10px]" role="status">
        {complete ? "Destination reached" : "Explore freely · No time limit"}
      </p>
    </aside>
  )
}

function MapZoneStatus() {
  const definitions = useWorldZones((s) => s.definitions)
  const active = useWorldZones((s) => s.activeId)
  const discovered = useWorldZones((s) => s.discoveredIds)
  if (!definitions.length) return null
  const zone = definitions.find((item) => item.id === active)
  return (
    <div className="mt-2 border-t border-white/10 pt-2">
      <p className="text-[10px] text-[#b6c3b6]">Current zone</p>
      <p
        data-current-zone
        className="mt-0.5 truncate text-xs font-medium"
        style={{ color: zone?.color }}
      >
        {zone?.name ?? "Open ground"}
      </p>
      <p data-zone-discoveries className="mt-1 text-[10px] text-[#c0cbc0]">
        {discovered.length}/{definitions.length} discovered
      </p>
    </div>
  )
}
