import type { GameplayDialogue } from "@modules/gameplay"

export const GAME_GOD_DIALOGUES = [
  {
    minimumLevel: 1,
    flag: "story:awakening:introduction",
    lines: [
      "Your former life has ended. You have awakened in another world, in a form you do not yet understand.",
      "I have given you enough power to move, jump and survive. But our connection is weak. I cannot reveal your entire purpose yet.",
      "Explore at your own pace. Gather the scattered soul fragments to strengthen your connection to me. When you reach Level 2, seek me again.",
    ],
  },
  {
    minimumLevel: 2,
    flag: "story:awakening:revelation",
    lines: [
      "Your soul is growing stronger. Our connection has been restored, for now.",
      "This cave is only the beginning. Beyond its threshold lies a world you have never seen. I cannot tell you what waits there.",
      "I have opened the way. Follow your own path, gather strength, and uncover why you were brought here.",
    ],
  },
] as const satisfies readonly GameplayDialogue[]
