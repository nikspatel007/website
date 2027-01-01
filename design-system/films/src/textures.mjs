import * as T from 'three'

// One repeatable sheet of material. Grain lives in the surface coordinates
// so that the fibres stay put when the camera travels along the bamboo.
export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

const canvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
function texture(ctx) {
  const tex = new T.CanvasTexture(ctx.canvas)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

export function surface() {
  const n = 768,
    rnd = random(72),
    g = canvas(n, n),
    img = g.createImageData(n, n)
  const f = new Float32Array(n * n)
  for (let m = 6; m <= n; m *= 2) {
    const v = Float32Array.from({ length: m * m }, () => rnd() - 0.5)
    const a = 62 * Math.pow(m / 6, -0.15)
    for (let y = 0; y < n; y++) {
      const t = (y * m) / n,
        lo = Math.floor(t),
        hi = (lo + 1) % m
      const dy = t - lo,
        q = dy * dy * (3 - 2 * dy)
      for (let x = 0; x < n; x++) {
        const u = (x * m) / n,
          left = Math.floor(u),
          right = (left + 1) % m
        const dx = u - left,
          p = dx * dx * (3 - 2 * dx)
        f[y * n + x] +=
          a *
          ((v[lo * m + left] * (1 - p) + v[lo * m + right] * p) * (1 - q) +
            (v[hi * m + left] * (1 - p) + v[hi * m + right] * p) * q)
      }
    }
  }
  for (let i = 0; i < f.length; i++) {
    img.data[i * 4] = 128 + f[i]
    img.data[i * 4 + 1] = 115 + rnd() * 36
    img.data[i * 4 + 2] = rnd() * 255
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  for (let i = 0; i < 33000; i++) {
    const x = rnd() * n,
      y = rnd() * n,
      d = rnd() * 6.28,
      s = 2 + 16 * rnd() ** 3
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(
      x + Math.cos(d) * s * 0.65,
      y + Math.sin(d) * s * 0.55,
      x + Math.cos(d + 0.18) * s,
      y + Math.sin(d + 0.18) * s,
    )
    g.strokeStyle = rnd() > 0.5 ? 'rgba(128,255,128,.54)' : 'rgba(128,0,128,.54)'
    g.lineWidth = 0.28 + rnd() * 0.55
    g.stroke()
  }
  return texture(g)
}

// A paper model of Chicago from the water. Heights are relative to Willis
// Tower. Each strip has its own parallax and aerial perspective.
export function chicago() {
  const w = 2400,
    h = 600,
    g = canvas(w, h),
    rnd = random(321)
  const block = (x, y, b, shade, detail = 0) => {
    const j = h - y
    g.fillStyle = 'rgb(' + shade + ',' + shade + ',' + shade + ')'
    g.fillRect(x, j, b, y)
    g.fillStyle = 'rgba(255,255,255,.19)'
    g.fillRect(x + b * 0.74, j, b * 0.26, y)
    if (detail) {
      g.fillStyle = 'rgba(255,255,255,.15)'
      for (let yy = j + 3; yy < h; yy += 4) g.fillRect(x, yy, b, 0.75)
      g.fillStyle = 'rgba(0,0,0,.18)'
      for (let xx = x + 3; xx < x + b; xx += 6) g.fillRect(xx, j, 0.85, y)
    }
    if (detail === 2) g.fillRect(x + b * 0.45, j - 12, 1.3, 12)
  }
  for (let i = 0; i < 310; i++) {
    const x = rnd() * w
    const high =
      Math.exp(-Math.pow((x - 980) / 460, 2)) + 0.47 * Math.exp(-Math.pow((x - 1750) / 237, 2))
    block(x, 26 + (40 + 235 * high) * rnd(), 12 + rnd() * 40, 165 + rnd() * 75, 0)
  }
  for (let i = 0; i < 145; i++) {
    const x = rnd() * w
    const high =
      Math.exp(-Math.pow((x - 1040) / 510, 2)) + 0.69 * Math.exp(-Math.pow((x - 1700) / 220, 2))
    block(x, 20 + (25 + 200 * high) * rnd(), 15 + rnd() * 30, 88 + rnd() * 75, rnd() > 0.88 ? 2 : 1)
  }
  // Stepped bundled tubes, two antennas, a slender riverside tower.
  block(840, 222, 85, 33, 1)
  block(840, 318, 70, 38, 1)
  block(854, 385, 56, 25, 1)
  block(868, 450, 37, 16, 1)
  block(871, 542, 2.8, 21)
  block(898, 527, 2.8, 21)
  block(866, 454, 41, 21)
  block(872, 450, 30, 17, 1)
  block(976, 277, 47, 68, 1)
  block(1081, 248, 51, 62, 1)
  block(1093, 266, 29, 66)
  block(1244, 270, 53, 85, 1)
  block(1256, 322, 38, 93, 1)
  block(1262, 359, 26, 97, 1)
  block(1276, 421, 2, 74)
  block(1333, 225, 56, 63, 1)
  block(1343, 243, 34, 63)
  block(1432, 286, 38, 91, 1)
  block(1463, 245, 27, 96, 1)
  for (let i = 0; i < 280; i++) {
    const y = Math.ceil(i * 1.1)
    block(1696 + y * 0.031, y, 56 - y * 0.062, 50)
  }
  block(1707, 392, 2.4, 43)
  block(1737, 387, 2.4, 43)
  for (let i = 0; i < 175; i++) {
    const x = rnd() * w
    block(x, 15 + rnd() * 56, rnd() * 43 + 13, 40 + rnd() * 105, 1)
  }
  block(0, 9, w, 36)
  const atlas = texture(g)
  atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping
  return atlas
}
