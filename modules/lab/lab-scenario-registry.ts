import type { LabScenario } from "@modules/lab/lab-scenario.types"

function scenario(partial: LabScenario): LabScenario {
  return partial
}

import { LAB_SCENARIOS_EXT } from "@modules/lab/lab-scenario-registry-ext"

const LAB_SCENARIOS_BASE: readonly LabScenario[] = [
  scenario({
    id: "movement-flat-rolling",
    title: "Flat rolling & endurance",
    category: "movement",
    description: "Walled 20-tile grass runway with wood strip markers.",
    instructions:
      "Roll the full length; hold one direction for the endurance check; verify every turn completes.",
    expectedBehaviour:
      "No frozen mid-roll poses; wood markers every four tiles for distance reference.",
    requiredCapabilities: ["player-roll"],
    limitations: "Merged former flat + continuous layouts.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "movement-rapid-turns",
    title: "Rapid directional changes",
    category: "movement",
    description: "12×12 stone pad with pillar zig-zag and two removed tiles.",
    instructions:
      "Alternate directions quickly through the obstacle zig-zag; cut corners where gaps allow.",
    expectedBehaviour:
      "Pending inputs drain without stale movement locks; pillars block illegal shortcuts.",
    requiredCapabilities: ["player-input", "player-roll"],
    limitations: "",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "movement-bridge",
    title: "Narrow bridge over void",
    category: "movement",
    description: "Single-tile wooden bridge 15 tiles long; void on both sides.",
    instructions: "Roll end-to-end without leaving the bridge centre line.",
    expectedBehaviour: "Falling off unsupported tiles triggers gravity/void.",
    requiredCapabilities: ["player-gravity", "player-roll"],
    limitations: "No rail colliders — precision rolling only.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "movement-gap",
    title: "Progressive gap crossing",
    category: "jumping",
    description:
      "Three gaps (1, 2, 3 tiles) with sand markers before each jump.",
    instructions:
      "Jump or roll across increasing gaps; fail case: fall into void between platforms.",
    expectedBehaviour:
      "Default jump clears early gaps; widest gap needs directional jump or fails.",
    requiredCapabilities: ["player-jump", "player-gravity"],
    limitations: "Lanes at z=-1,0,1 share the same spacing.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "jumping-steps",
    title: "Stair ascent variants",
    category: "jumping",
    description: "Twin stair lanes with rise 1–4 along +X.",
    instructions:
      "Climb grass lane (roll) and stone lane (jump); compare stepTiles behaviour.",
    expectedBehaviour:
      "Roll climbs within stepTiles; higher steps may require jumping.",
    requiredCapabilities: ["player-climb", "player-jump"],
    limitations: "",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "gravity-ledge",
    title: "Multi-height ledge drops",
    category: "gravity",
    description:
      "Continuous rail with landings at -1, -2, -3 block elevations.",
    instructions:
      "Roll off each ledge in sequence; observe landing diagnostics.",
    expectedBehaviour:
      "Falls land on lower dirt pads; gameplay fall damage after 3 m.",
    requiredCapabilities: ["player-gravity", "gameplay-hazards"],
    limitations: "",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "gravity-void-recovery",
    title: "Out-of-world recovery",
    category: "gravity",
    description: "Small 5×5 stone pad surrounded by void inside wider bounds.",
    instructions:
      "Walk off any edge; fall until recoveryY triggers respawn at grass spawn.",
    expectedBehaviour:
      "Respawn at valid centre tile without permanent locks; collision void logged.",
    requiredCapabilities: ["player-recovery"],
    limitations: "Uses default recoveryY (-24).",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "input-keyboard",
    title: "Keyboard bindings",
    category: "input",
    description: "9×9 arena with coloured corner tiles for orientation.",
    instructions:
      "Press WASD and jump; watch Player inspector input section while moving.",
    expectedBehaviour:
      "Sources, pressed actions, and pending commands update live.",
    requiredCapabilities: ["player-input"],
    limitations: "",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "input-gamepad",
    title: "Gamepad",
    category: "input",
    description: "Same arena as keyboard; tuned for stick/D-pad testing.",
    instructions:
      "Connect a standard gamepad; move and jump; verify active device switches.",
    expectedBehaviour:
      "Gamepad becomes active source when sticks/buttons used; disconnect handled gracefully.",
    requiredCapabilities: ["player-gamepad"],
    limitations: "Manual verification requires physical gamepad hardware.",
    status: "implemented",
    runnable: true,
    manualVerification: "blocked_hardware",
  }),
  scenario({
    id: "water-swim",
    title: "Swimming depths & entry",
    category: "water",
    description:
      "Beach spawn, shallow bay, 3-block deep basin, grass exit ramp.",
    instructions:
      "Enter water from wood dock; swim deep section; exit north ramp; jump to surface.",
    expectedBehaviour:
      "Buoyancy/drag in basin; distinct shallow vs deep immersion fractions.",
    requiredCapabilities: ["player-swim", "water-blocks"],
    limitations: "Immersion approximated during rolls.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "terrain-hills",
    title: "Rolling hills (custom)",
    category: "terrain",
    description:
      "17×17 sine hills up to four blocks — not a terrain profile preset.",
    instructions: "Traverse peaks and valleys; test support on slopes.",
    expectedBehaviour: "Support height follows highest solid column per tile.",
    requiredCapabilities: ["voxel-floor", "player-gravity"],
    limitations: "Procedural single chunk layout.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "performance-metrics-hud",
    title: "Runtime metrics garden",
    category: "performance",
    description: "11×11 mixed-material patch for draw calls and mesh stats.",
    instructions:
      "Open Performance inspector; roll around; note FPS, triangles, voxel counts.",
    expectedBehaviour:
      "Metrics update ~3 Hz; gpuMs shows — until GPU timers ship.",
    requiredCapabilities: ["scene-metrics"],
    limitations: "Heap metric Chromium-only.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "voxel-million-storage",
    title: "1M stored voxels (windowed)",
    category: "performance",
    description:
      "1,000,000 sparse stone cells across 128³ span; 5×5 chunks loaded.",
    instructions:
      "Reload scenario; watch load pause; verify metrics stored vs loaded counts.",
    expectedBehaviour:
      "Stored count ~1M; loaded voxels/chunks bounded near spawn; playable on grass pad.",
    requiredCapabilities: ["chunk-storage"],
    limitations:
      "Async chunked generation (~40 slices); only nearby chunks collide/render.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "objectives-reach-destination",
    title: "Reach destination",
    category: "objectives",
    description: "Grass corridor with teal destination tile seven steps east.",
    instructions:
      "Roll onto destination; check Gameplay inspector objectives/events.",
    expectedBehaviour:
      "objective.completed logged; allObjectivesComplete becomes true.",
    requiredCapabilities: ["gameplay-objectives"],
    limitations: "Single objective.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
  scenario({
    id: "hazards-floor-tile",
    title: "Hazard course",
    category: "hazards",
    description: "Hazard cells at +1,+3,+5 and a branch at +2 north.",
    instructions: "Step each hazard; monitor health and hazard events.",
    expectedBehaviour:
      "Each hazard tile deals damage once on enter; events list grows.",
    requiredCapabilities: ["gameplay-hazards"],
    limitations: "Lethal damage triggers gameplay death respawn.",
    status: "implemented",
    runnable: true,
    manualVerification: "verified",
  }),
]

/** Fifteen baseline + twenty-one expansion scenarios (36 total). */
export const LAB_SCENARIOS: readonly LabScenario[] = [
  ...LAB_SCENARIOS_BASE,
  ...LAB_SCENARIOS_EXT,
]

/** @deprecated Use movement-flat-rolling; kept for matrix compatibility. */
export const LAB_SCENARIO_COUNT = LAB_SCENARIOS.length

export function labScenarioById(id: string): LabScenario | undefined {
  if (id === "movement-continuous") {
    return LAB_SCENARIOS.find((entry) => entry.id === "movement-flat-rolling")
  }
  return LAB_SCENARIOS.find((entry) => entry.id === id)
}
