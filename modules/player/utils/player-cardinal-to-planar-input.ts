import type { PlayerInputDirection } from "@modules/player/utils/player-keyboard-input"

export function playerCardinalToPlanarInput(direction: PlayerInputDirection): {
  x: number
  z: number
} {
  switch (direction) {
    case "up":
      return { x: 0, z: 1 }
    case "down":
      return { x: 0, z: -1 }
    case "right":
      return { x: 1, z: 0 }
    case "left":
      return { x: -1, z: 0 }
  }
}
