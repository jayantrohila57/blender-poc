import type { GameplayDialogue } from "@modules/gameplay"

export const AWAKENING_STORY = {
  introduction: "story:awakening:introduction",
  revelation: "story:awakening:revelation",
  fragments: ["cave-echo", "cave-resolve", "cave-reservoir"],
  requiredLevel: 2,
} as const

export const AWAKENING_CHAPTER_JOURNEY = {
  introductionFlag: AWAKENING_STORY.introduction,
  revelationFlag: AWAKENING_STORY.revelation,
  fragmentRewardIds: AWAKENING_STORY.fragments.map((id) => `pickup:${id}`),
  minimumLevel: AWAKENING_STORY.requiredLevel,
  introduction: {
    title: "Meet the World God Cube",
    hint: "Speak to the glowing cube near your awakening site.",
  },
  exploration: {
    title: "Gather the soul fragments",
    hint: "Search Crystal Hollow, Ancient Fault and the Underground Lake. Touch a save spring along the way.",
  },
  revelation: {
    title: "Return to the God Cube",
    hint: "Find the Divine Shrine east of the awakening site.",
  },
  exit: {
    title: "Leave the cave",
    hint: "The gate is open. Follow the passage beyond the shrine.",
  },
} as const

export const GAME_GOD_DIALOGUES = [
  {
    minimumLevel: 1,
    flag: AWAKENING_STORY.introduction,
    lines: [
      "Your former life has ended. You have awakened in another world, in a form you do not yet understand.",
      "I have given you enough power to roll, jump and survive. Our connection is weak; I cannot reveal your entire purpose yet.",
      "Explore at your own pace. Touch the small water springs to mark a safe place to return to. Beware of deep lakes and sheer drops.",
      "Three fragments of your soul lie in Crystal Hollow, the Ancient Fault and the Underground Lake. Gather all three to strengthen our connection. At Level 2, seek me at the Divine Shrine.",
    ],
  },
  {
    minimumLevel: AWAKENING_STORY.requiredLevel,
    flag: AWAKENING_STORY.revelation,
    requiredRewardIds: [
      AWAKENING_STORY.introduction,
      ...AWAKENING_CHAPTER_JOURNEY.fragmentRewardIds,
    ],
    lines: [
      "Your soul is growing stronger. Our connection has been restored, for now.",
      "This cave is only the beginning. Beyond its threshold lies a world you have never seen. I cannot tell you what waits there.",
      "I have opened the way. Follow your own path, gather strength, and uncover why you were brought here.",
    ],
  },
] as const satisfies readonly GameplayDialogue[]
