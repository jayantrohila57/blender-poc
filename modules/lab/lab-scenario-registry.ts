import type { LabScenario } from "@modules/lab/lab-scenario.types"

function scenario(partial: LabScenario): LabScenario {
  return partial
}

const movement: LabScenario[] = [
  scenario({
    id: "movement-flat-rolling",
    title: "Flat surface rolling",
    category: "movement",
    description: "Roll on the default seeded 20×20 playfield.",
    instructions: "Use WASD or touch pad to roll across flat grass.",
    expectedBehaviour: "Each turn completes; cube never freezes mid-roll.",
    requiredCapabilities: ["player-roll", "voxel-floor"],
    limitations: "Default bounds only.",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "movement-continuous",
    title: "Continuous rolling",
    category: "movement",
    description: "Hold a direction through many tiles.",
    instructions: "Hold one direction from corner to corner.",
    expectedBehaviour: "Movement chains without deadlock.",
    requiredCapabilities: ["player-roll"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "movement-rapid-turns",
    title: "Rapid directional changes",
    category: "movement",
    description: "Alternate directions quickly.",
    instructions: "Tap alternating keys rapidly.",
    expectedBehaviour: "Pending inputs resolve; no stale locks.",
    requiredCapabilities: ["player-input", "player-roll"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "movement-gap",
    title: "Gap crossing",
    category: "jumping",
    description: "Terrain preset with a missing column.",
    instructions: "Jump or roll across the gap.",
    expectedBehaviour:
      "Fall when unsupported; jump clears gap at tuning defaults.",
    requiredCapabilities: ["terrain-preset", "player-jump"],
    limitations: "Fixed corridor layout.",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "movement-bridge",
    title: "Sparse bridge",
    category: "movement",
    description: "Narrow bridge without side floor.",
    instructions: "Roll along the bridge without drifting off.",
    expectedBehaviour: "Falls when leaving support.",
    requiredCapabilities: ["terrain-preset"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
]

const gravity: LabScenario[] = [
  scenario({
    id: "gravity-ledge",
    title: "Ledge fall",
    category: "gravity",
    description: "Step off a height drop preset.",
    instructions: "Roll off the ledge.",
    expectedBehaviour: "Fall, land upright on lower surface.",
    requiredCapabilities: ["player-gravity", "terrain-preset"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "gravity-void-recovery",
    title: "Out-of-world recovery",
    category: "gravity",
    description: "Recovery below recoveryY.",
    instructions: "Fall past recovery height (inspector tuning).",
    expectedBehaviour: "Respawn at valid spawn.",
    requiredCapabilities: ["player-recovery"],
    limitations: "Manual verification.",
    status: "implemented",
    runnable: false,
  }),
]

const jumping: LabScenario[] = [
  scenario({
    id: "jumping-steps",
    title: "Stair ascent",
    category: "jumping",
    description: "Stepped columns preset.",
    instructions: "Climb steps via roll or jump.",
    expectedBehaviour: "stepTiles respected.",
    requiredCapabilities: ["player-climb", "terrain-preset"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
]

const inputLab: LabScenario[] = [
  scenario({
    id: "input-keyboard",
    title: "Keyboard bindings",
    category: "input",
    description: "Default playfield with inspector input section.",
    instructions: "Press movement and jump keys; watch inspector.",
    expectedBehaviour: "Sources and pending commands update live.",
    requiredCapabilities: ["player-input"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "input-gamepad",
    title: "Gamepad",
    category: "input",
    description: "Gamepad polling on default field.",
    instructions: "Connect a standard gamepad.",
    expectedBehaviour: "Device switches to gamepad when used.",
    requiredCapabilities: ["player-gamepad"],
    limitations: "Requires hardware.",
    status: "pending",
    runnable: false,
  }),
]

const terrainLab: LabScenario[] = [
  scenario({
    id: "terrain-hills",
    title: "Hills",
    category: "terrain",
    description: "Seeded heightmap hills.",
    instructions: "Traverse uneven elevation.",
    expectedBehaviour: "Support and rolls follow voxel columns.",
    requiredCapabilities: ["terrain-generation", "chunk-streaming"],
    limitations: "48×48 bounded window loaded.",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "terrain-island",
    title: "Island",
    category: "terrain",
    description: "Island surrounded by water.",
    instructions: "Stay on land; fall in water at edges.",
    expectedBehaviour: "Water cells are non-solid.",
    requiredCapabilities: ["terrain-generation", "water-blocks"],
    limitations: "Swim mechanics pending.",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "terrain-lake",
    title: "Lake",
    category: "terrain",
    description: "Depression filled with water.",
    instructions: "Walk around or into the lake.",
    expectedBehaviour: "Visible water meshes; no solid water collision.",
    requiredCapabilities: ["terrain-generation"],
    limitations: "",
    status: "implemented",
    runnable: true,
  }),
]

const performanceLab: LabScenario[] = [
  scenario({
    id: "performance-metrics-hud",
    title: "Runtime metrics",
    category: "performance",
    description: "Live FPS, physics, mesh, and voxel counts.",
    instructions: "Open performance inspector while moving.",
    expectedBehaviour: "Numbers update ~3 Hz; GPU null if unsupported.",
    requiredCapabilities: ["scene-metrics"],
    limitations: "Heap only on Chromium.",
    status: "implemented",
    runnable: true,
  }),
]

const objectivesLab: LabScenario[] = [
  scenario({
    id: "objectives-reach-destination",
    title: "Reach destination",
    category: "objectives",
    description: "Corridor ending in a destination tile.",
    instructions: "Roll east five tiles onto the teal destination.",
    expectedBehaviour:
      "Objective completes; event logged in gameplay inspector.",
    requiredCapabilities: ["gameplay-objectives", "destination-blocks"],
    limitations: "Single objective only.",
    status: "implemented",
    runnable: true,
  }),
]

const hazardsLab: LabScenario[] = [
  scenario({
    id: "hazards-floor-tile",
    title: "Hazard tile damage",
    category: "hazards",
    description: "One hazard cell east of spawn.",
    instructions: "Roll onto the hazard tile.",
    expectedBehaviour: "Health decreases; hazard event logged.",
    requiredCapabilities: ["gameplay-hazards", "hazard-blocks"],
    limitations: "No death respawn flow yet.",
    status: "implemented",
    runnable: true,
  }),
]

const pendingMatrix: LabScenario[] = [
  scenario({
    id: "water-swim",
    title: "Swimming",
    category: "water",
    description: "Lake terrain with water cells (non-solid).",
    instructions:
      "Roll into the lake; hold directions and jump to surface swim.",
    expectedBehaviour:
      "Buoyancy and drag while submerged; cardinal swim; jump upstroke at surface.",
    requiredCapabilities: ["terrain-generation", "water-blocks", "player-swim"],
    limitations:
      "Immersion approximated during rolls; water has no separate collision mesh.",
    status: "implemented",
    runnable: true,
  }),
  scenario({
    id: "voxel-million-storage",
    title: "1M stored voxels",
    category: "performance",
    description: "Sparse million-cell storage, bounded load.",
    instructions: "Load performance preset.",
    expectedBehaviour: "Stable FPS with chunk window.",
    requiredCapabilities: ["chunk-storage"],
    limitations: "Preset not wired.",
    status: "deferred",
    runnable: false,
  }),
]

export const LAB_SCENARIOS: readonly LabScenario[] = [
  ...movement,
  ...gravity,
  ...jumping,
  ...inputLab,
  ...terrainLab,
  ...performanceLab,
  ...objectivesLab,
  ...hazardsLab,
  ...pendingMatrix,
]

export function labScenarioById(id: string): LabScenario | undefined {
  return LAB_SCENARIOS.find((entry) => entry.id === id)
}
