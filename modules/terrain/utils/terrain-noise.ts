/** Deterministic 2D value noise in [0, 1] without external dependencies. */
export function terrainHash(seed: number, x: number, z: number): number {
  let h = Math.imul(seed ^ x, 374_761_393) ^ Math.imul(z, 668_265_263)
  h = Math.imul(h ^ (h >>> 13), 1_274_126_177)
  return (h ^ (h >>> 16)) >>> 0
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

export function terrainValueNoise(seed: number, x: number, z: number): number {
  const x0 = Math.floor(x)
  const z0 = Math.floor(z)
  const fx = smooth(x - x0)
  const fz = smooth(z - z0)
  const a = terrainHash(seed, x0, z0) / 4_294_967_295
  const b = terrainHash(seed, x0 + 1, z0) / 4_294_967_295
  const c = terrainHash(seed, x0, z0 + 1) / 4_294_967_295
  const d = terrainHash(seed, x0 + 1, z0 + 1) / 4_294_967_295
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fz)
}

export function terrainFbm(
  seed: number,
  x: number,
  z: number,
  octaves: number,
  frequency: number
): number {
  let value = 0
  let amp = 1
  let totalAmp = 0
  let freq = frequency
  for (let i = 0; i < octaves; i++) {
    value += terrainValueNoise(seed + i * 97, x * freq, z * freq) * amp
    totalAmp += amp
    amp *= 0.5
    freq *= 2
  }
  return value / totalAmp
}
