import type { AbilityDefinition } from "@modules/abilities/abilities.types"

/** Development defaults — tune per scenario in lab without code changes later via data tables. */
export const ABILITY_DEFAULT_TUNING = {
  dash: { ep: 15, cooldownSeconds: 3, slideTiles: 3 },
  shield: { mp: 20, cooldownSeconds: 12, durationSeconds: 8 },
  heal: { mp: 25, cooldownSeconds: 10, healAmount: 28 },
  enhancedJump: { ep: 10, cooldownSeconds: 14, durationSeconds: 15 },
  strengthSurge: { ep: 12, cooldownSeconds: 16, durationSeconds: 12 },
} as const

const DEFINITIONS: readonly AbilityDefinition[] = [
  {
    id: "dash",
    label: "Dash",
    description: "Burst forward along your facing direction.",
    category: "physical",
    elementIds: [],
    targeting: "direction",
    rangeTiles: 3,
    resourceCosts: { ep: ABILITY_DEFAULT_TUNING.dash.ep },
    cooldownSeconds: ABILITY_DEFAULT_TUNING.dash.cooldownSeconds,
    durationSeconds: null,
    maxCharges: null,
    chargeRechargeSeconds: null,
    unlock: {},
    activation: { grounded: true, requiresEquipped: true },
    effects: [
      {
        kind: "dash_slide",
        slideTiles: ABILITY_DEFAULT_TUNING.dash.slideTiles,
      },
    ],
    compositionTags: ["movement", "physical", "directional"],
    interruptible: true,
    cancellable: false,
  },
  {
    id: "shield",
    label: "Arcane ward",
    description: "Temporary damage resistance.",
    category: "utility",
    elementIds: [],
    targeting: "self",
    rangeTiles: 0,
    resourceCosts: { mp: ABILITY_DEFAULT_TUNING.shield.mp },
    cooldownSeconds: ABILITY_DEFAULT_TUNING.shield.cooldownSeconds,
    durationSeconds: ABILITY_DEFAULT_TUNING.shield.durationSeconds,
    maxCharges: null,
    chargeRechargeSeconds: null,
    unlock: {},
    activation: { requiresEquipped: true },
    effects: [
      {
        kind: "apply_status",
        statusEffectId: "ability_ward",
        statusDurationSeconds: ABILITY_DEFAULT_TUNING.shield.durationSeconds,
      },
    ],
    compositionTags: ["buff", "defense"],
    interruptible: true,
    cancellable: true,
  },
  {
    id: "heal",
    label: "Restoration",
    description: "Restore a portion of health.",
    category: "utility",
    elementIds: [],
    targeting: "self",
    rangeTiles: 0,
    resourceCosts: { mp: ABILITY_DEFAULT_TUNING.heal.mp },
    cooldownSeconds: ABILITY_DEFAULT_TUNING.heal.cooldownSeconds,
    durationSeconds: null,
    maxCharges: null,
    chargeRechargeSeconds: null,
    unlock: {},
    activation: { requiresEquipped: true, minHpPercent: 0.01 },
    effects: [{ kind: "heal", amount: ABILITY_DEFAULT_TUNING.heal.healAmount }],
    compositionTags: ["healing", "instant"],
    interruptible: false,
    cancellable: false,
  },
  {
    id: "enhanced-jump",
    label: "Enhanced jump",
    description: "Boost jump height for a short time.",
    category: "physical",
    elementIds: [],
    targeting: "self",
    rangeTiles: 0,
    resourceCosts: { ep: ABILITY_DEFAULT_TUNING.enhancedJump.ep },
    cooldownSeconds: ABILITY_DEFAULT_TUNING.enhancedJump.cooldownSeconds,
    durationSeconds: ABILITY_DEFAULT_TUNING.enhancedJump.durationSeconds,
    maxCharges: null,
    chargeRechargeSeconds: null,
    unlock: {},
    activation: { requiresEquipped: true },
    effects: [
      {
        kind: "enhanced_jump_buff",
        modifierDurationSeconds:
          ABILITY_DEFAULT_TUNING.enhancedJump.durationSeconds,
        propertyDeltas: { jumpHeight: 0.35, jumpDistance: 0.15 },
      },
    ],
    compositionTags: ["movement", "buff"],
    interruptible: true,
    cancellable: true,
  },
  {
    id: "strength-surge",
    label: "Strength surge",
    description: "Temporary push and interaction strength.",
    category: "physical",
    elementIds: [],
    targeting: "self",
    rangeTiles: 0,
    resourceCosts: { ep: ABILITY_DEFAULT_TUNING.strengthSurge.ep },
    cooldownSeconds: ABILITY_DEFAULT_TUNING.strengthSurge.cooldownSeconds,
    durationSeconds: ABILITY_DEFAULT_TUNING.strengthSurge.durationSeconds,
    maxCharges: null,
    chargeRechargeSeconds: null,
    unlock: {},
    activation: { requiresEquipped: true },
    effects: [
      {
        kind: "apply_modifier",
        modifierLabel: "Strength surge",
        modifierDurationSeconds:
          ABILITY_DEFAULT_TUNING.strengthSurge.durationSeconds,
        propertyDeltas: { strength: 0.4, pushCapacity: 0.25 },
      },
    ],
    compositionTags: ["physical", "buff", "interaction"],
    interruptible: true,
    cancellable: true,
  },
]

export const ABILITY_DEFINITIONS: readonly AbilityDefinition[] = DEFINITIONS

export const ABILITY_DEFINITION_BY_ID: Readonly<
  Record<string, AbilityDefinition>
> = Object.fromEntries(DEFINITIONS.map((entry) => [entry.id, entry]))
