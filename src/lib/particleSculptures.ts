export interface SampledLogoRelief {
  positions: Float32Array
  luminance: Float32Array
  count: number
}

/**
 * High-precision stratified pixel sampler for Mutant MMA's official Gorilla + Lightning M emblem.
 * Preserves sharp typography ("MUTANT MMA ACADEMY / DEHRADUN"), the Silverback Gorilla silhouette,
 * and the raised Lightning M slash with layered 3D Z-relief and zero random Monte Carlo clumping.
 */
export async function sampleAccurateLogoRelief(
  src: string,
  targetCount = 52000
): Promise<SampledLogoRelief | null> {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = src
  try {
    await img.decode()
  } catch {
    return null
  }

  const N = 320
  const canvas = document.createElement("canvas")
  canvas.width = N
  canvas.height = N
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null

  ctx.drawImage(img, 0, 0, N, N)
  const data = ctx.getImageData(0, 0, N, N).data

  const radiusSq = (N * 0.49) ** 2
  const half = N * 0.5

  // Collect every visible pixel inside the circular emblem (both Gorilla mid-greys & crisp white M/text)
  const pixels: { x: number; y: number; lum: number }[] = []
  for (let py = 0; py < N; py++) {
    for (let px = 0; px < N; px++) {
      const dx = px - half
      const dy = py - half
      if (dx * dx + dy * dy > radiusSq) continue

      const off = (py * N + px) * 4
      const lum = (data[off] * 0.299 + data[off + 1] * 0.587 + data[off + 2] * 0.114) / 255
      // Threshold catches both the Silverback Gorilla (~0.42..0.58) and stark white lettering/M (~0.85..1.0)
      if (lum > 0.22) {
        pixels.push({ x: px, y: py, lum })
      }
    }
  }

  if (pixels.length === 0) return null

  const count = Math.min(targetCount, Math.max(pixels.length, targetCount))
  const positions = new Float32Array(count * 3)
  const luminance = new Float32Array(count)

  // Deterministic PRNG for sub-pixel anti-aliasing jitter
  let seed = 884217
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  const SCALE = 5.45

  for (let i = 0; i < count; i++) {
    // Stratified pass over every active pixel first, then extra density on bright edges/M/letters
    let p: { x: number; y: number; lum: number }
    if (i < pixels.length) {
      p = pixels[i]
    } else {
      // Extra crispness for high-luminance foreground strokes (Lightning M & lettering)
      const pick = pixels[Math.floor(rand() * pixels.length)]
      p = pick.lum > 0.65 || rand() < 0.35 ? pick : pixels[(i * 7919) % pixels.length]
    }

    const jitterX = (rand() - 0.5) * 0.82
    const jitterY = (rand() - 0.5) * 0.82

    const wx = ((p.x + jitterX) / N - 0.5) * SCALE
    const wy = -((p.y + jitterY) / N - 0.5) * SCALE

    // Distinct 3D Relief Layers:
    // - Silverback Gorilla (mid lum 0.35..0.62) sits at z ~ +0.16..+0.28
    // - Lightning M & MUTANT MMA ACADEMY DEHRADUN text (bright lum > 0.72) pop cleanly forward at z ~ +0.58
    const isBright = p.lum > 0.72
    const wz = isBright
      ? 0.52 + (p.lum - 0.72) * 0.85 + (rand() - 0.5) * 0.04
      : 0.14 + (p.lum - 0.22) * 0.32 + (rand() - 0.5) * 0.05

    positions[i * 3] = wx
    positions[i * 3 + 1] = wy
    positions[i * 3 + 2] = wz
    luminance[i] = p.lum
  }

  return { positions, luminance, count }
}
