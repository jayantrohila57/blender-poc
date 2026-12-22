/** Decorative, render-free isometric scene for the landing and title screens. */
const SIZE = 12
const TILE_X = 22
const TILE_Y = 12
const point = (x: number, z: number, rise = 0) =>
  [340 + (x - z) * TILE_X, 102 + (x + z) * TILE_Y - rise] as const
const polygon = (...points: readonly (readonly [number, number])[]) =>
  points.map(([x, y]) => `${x},${y}`).join(" ")

function tile(x: number, z: number) {
  const water = x === 5 || (x === 6 && z > 4)
  const bridge = water && z === 8
  const colors = ["#586351", "#64705b", "#525e4e", "#6b745f"]
  return (
    <polygon
      key={`${x}:${z}`}
      points={polygon(
        point(x, z),
        point(x + 1, z),
        point(x + 1, z + 1),
        point(x, z + 1)
      )}
      fill={
        bridge
          ? "#9b896e"
          : water
            ? "#4e6870"
            : colors[(x * 7 + z * 3) % colors.length]
      }
      stroke="#26382d"
      strokeOpacity=".35"
      strokeWidth=".7"
    />
  )
}

function block(
  x: number,
  z: number,
  height: number,
  colors: readonly [string, string, string],
  width = 0.72
) {
  const a = point(x, z, height),
    b = point(x + width, z, height),
    c = point(x + width, z + width, height),
    d = point(x, z + width, height)
  return (
    <g key={`block:${x}:${z}:${height}`}>
      <polygon
        points={polygon(d, c, point(x + width, z + width), point(x, z + width))}
        fill={colors[1]}
      />
      <polygon
        points={polygon(b, c, point(x + width, z + width), point(x + width, z))}
        fill={colors[2]}
      />
      <polygon points={polygon(a, b, c, d)} fill={colors[0]} />
    </g>
  )
}

const trees = [
  [1, 1],
  [2, 2],
  [0.7, 5],
  [3, 4],
  [2, 7],
  [10, 8],
  [9, 5],
  [10.4, 3],
  [8, 0.7],
  [0.8, 10.1],
  [10, 10],
] as const

export function CubeWorldArt({ className }: Readonly<{ className?: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 680 520"
      className={className}
      fill="none"
    >
      <ellipse
        cx="340"
        cy="406"
        rx="255"
        ry="50"
        fill="#070b09"
        opacity=".34"
      />
      <polygon
        points={polygon(
          point(0, SIZE),
          point(SIZE, SIZE),
          point(SIZE, SIZE, -31),
          point(0, SIZE, -31)
        )}
        fill="#343e33"
      />
      <polygon
        points={polygon(
          point(SIZE, 0),
          point(SIZE, SIZE),
          point(SIZE, SIZE, -31),
          point(SIZE, 0, -31)
        )}
        fill="#293329"
      />
      {Array.from({ length: SIZE }, (_, x) =>
        Array.from({ length: SIZE }, (_, z) => tile(x, z))
      )}
      {[...trees]
        .sort(([x, z], [a, b]) => x + z - a - b)
        .map(([x, z]) => {
          const [cx, cy] = point(x + 0.5, z + 0.5)
          const scale = 0.82 + ((x + z) % 3) * 0.11
          return (
            <g
              key={`${x}:${z}`}
              transform={`translate(${cx} ${cy}) scale(${scale})`}
            >
              <ellipse cy="5" rx="18" ry="8" fill="#23352a" opacity=".42" />
              <path d="M-3 0 -3 -28 3 -28 3 0 0 3Z" fill="#675c4b" />
              <path d="M0 -59 -22 -21 0 -10 22 -21Z" fill="#374d3c" />
              <path d="M0 -59 0 -10 22 -21Z" fill="#283f33" />
              <path d="M0 -72 -17 -38 0 -29 17 -38Z" fill="#62795d" />
              <path d="M0 -72 0 -29 17 -38Z" fill="#405b47" />
            </g>
          )
        })}
      {block(8.35, 2.0, 7, ["#a9a892", "#747c6c", "#646f60"], 1.6)}
      {block(8.8, 2.45, 39, ["#b5b8a2", "#858c7a", "#697566"], 0.75)}
      {block(3.05, 9.05, 18, ["#ffffff", "#d8ddce", "#aebbac"], 0.7)}
    </svg>
  )
}
