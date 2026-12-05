import {
  PI,
  abs,
  atan,
  clamp,
  floor,
  int,
  length,
  max,
  min,
  mix,
  mod,
  picture,
  pointers,
  pow,
  range,
  scene,
  shader,
  sin,
  size,
  smoothstep,
  step,
  table,
  time,
  unsigned,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'

// The live sky, at 60 frames a second, over the still scene.
//
// Northern lights: the ribbon of art/kuzey-isiklari.aseprite, in its colours
// and drawn by its rules, played live. It is one unbroken band of upright rays
// of uneven height, reaching up and, mirrored, down from a middle line that is
// not drawn. A long wave runs along that line and the whole ribbon rides it,
// with a small ripple on top; the rays drift and a soft light runs with the
// wave. It hangs from the
// window's top edge, so it stays up there however the window is sized, and its
// pixels are half the drawing's (the snowman's size), so it moves in fine
// steps. Each spot changes slowly enough never to count as flashing.
//
// Snowflakes and stars stay in front: where the picture underneath is the
// still ribbon or bare sky, the live ribbon or the sky takes its place;
// anything else there, a flake or a star, shows through.
//
// Under Reduce Motion, on a phone, or where the shader cannot play, the still
// scene shows alone, with the drawn ribbon in its own place.

// Where the live ribbon hangs, in scene units, which grow with the window as
// the scene does. Its waves are measured from scene x LEFT; it runs from FROM
// to SPAN either side of that, its left tip past the scene's left edge where it
// is never seen. Its top is HANG below the window's top edge, and it reaches
// DEPTH down at most, waves and mirrored rays included.
const LEFT = 320
const FROM = -489.6
const SPAN = 1333
const HANG = 70
const DEPTH = 490
// One row of the drawing, and the live ribbon's pixel.
const ROW = 6.8
const PIXEL = 3.4
// Where the still drawing sits in the scene, whose picture the live one covers,
// and how far past that its pixels' blurred edges may reach.
const STILL_TOP = 95
const STILL_BOTTOM = 524
const BLUR = 4

// The drawing's colours, from the middle out, its sky last.
const PALETTE = table([
  [0.302, 0.949, 0.659],
  [0.141, 0.8, 0.549],
  [0.086, 0.62, 0.502],
  [0.106, 0.494, 0.573],
  [0.173, 0.357, 0.651],
  [0.329, 0.259, 0.71],
  [0.639, 0.361, 0.878],
  [0.027, 0.035, 0.059],
])
const TIP = 6
const SKY = 7

// Ordered dithering, as in the drawing: 2 x 2 between bands of colour, 4 x 4
// where the rays thin out at the top.
const BAYER2 = table([0, 0.5, 0.75, 0.25])
const BAYER4 = table([
  0.03125, 0.53125, 0.15625, 0.65625, 0.78125, 0.28125, 0.90625, 0.40625, 0.21875, 0.71875, 0.09375, 0.59375, 0.96875,
  0.46875, 0.84375, 0.34375,
])

function hash(n: number): number {
  let h = int(int(n) * 374761393)
  h = int((h ^ (h >>> 13)) * 1274126177)
  h = int(h ^ (h >>> 16))
  return unsigned(h) / 4294967296
}

// Smooth noise along one axis: one value per whole step of u.
function noise(u: number, seed: number): number {
  const i = floor(u)
  return mix(hash(i + seed), hash(i + 1 + seed), smoothstep(0, 1, u - i))
}

// The live ribbon at one of its pixels: column cx and row cy from its top
// left, whose centre is x, y scene units from there. Answers a colour's place
// in PALETTE, or -1 where the sky shows.
function ribbon(x: number, y: number, cx: number, cy: number): number {
  // The middle line, rising gently to the right, with the long wave and the
  // small ripple running along it.
  const middle = 251.6 - (54.4 * x) / SPAN + 28 * sin(0.0121 * x - 1.26 * time) + 4 * sin(0.035 * x + 1.96 * time + 1.7)
  const ends = min(smoothstep(0, 1, (x - FROM) / 163), smoothstep(0, 1, (SPAN - x) / 109))
  const swell = noise((x - 38 * time) / 102, 3)
  const streak = noise((x + 6 * time) / 17.7, 40)
  const fine = noise((x - 2 * time) / 5, 77)
  const strength = clamp(0.55 * streak + 0.45 * fine, 0, 1)
  // In rows of the drawing: how tall the rays are here, and how far from the
  // middle line this pixel is, above or below: the lower half mirrors the upper.
  const height = ends * (7 + 11 * swell + 9 * strength)
  const d = abs(middle - y) / ROW
  let index = -1
  if (d <= height) {
    const f = d / max(height, 1)
    const u = max(0, 6 * pow(f, 1.2) + (0.5 - strength) * 2.6)
    const band = floor(u)
    const sharp = clamp((u - band - 0.3) / 0.4, 0, 1)
    index = min(5, band + step(BAYER2.at(mod(cy, 2) * 2 + mod(cx, 2)), sharp))
    if (d > height - 1 && strength > 0.7 && height > 13.5) {
      index = TIP
    }
    if (f > 0.62 && BAYER4.at(mod(cy, 4) * 4 + mod(cx, 4)) > (1 - f) / 0.38) {
      index = -1
    }
  }
  return index
}

// A small puff of pixel snow where the person clicks the bare background (never
// over the app's own buttons and text): twelve flakes fly out from the press,
// sink a little and fade out a step at a time within a second, on a grid of
// 3-point pixels. A fresh flake is a small plus that shrinks to one pixel. Each
// row is a flake's direction (x, y) and how far it flies, in points. Flake i
// flies within 7 degrees of i x 30, so a pixel need only ask the flake whose
// direction it lies in and the two beside it.
const FLAKES = table([
  [0.998, 0.07, 38],
  [0.914, 0.407, 62],
  [0.454, 0.891, 67],
  [0.052, 0.999, 58],
  [-0.602, 0.799, 61],
  [-0.819, 0.574, 50],
  [-0.999, -0.035, 70],
  [-0.921, -0.391, 55],
  [-0.423, -0.906, 56],
  [-0.035, -0.999, 41],
  [0.588, -0.809, 48],
  [0.829, -0.559, 64],
])
const LIFE = 0.9
const FLAKE_PIXEL = 3

export default shader({
  fps: 60,
  passes: [
    picture(p => {
      // The scene fills the window by `xMinYMax slice`, so a scene unit is
      // `zoom` points; a shader's y points up.
      const zoom = max(size.x / 1600, size.y / 1000)
      const x = p.point.x / zoom - LEFT
      const down = (size.y - p.point.y) / zoom - HANG
      const still = 1000 - p.point.y / zoom
      const live = x >= FROM && x < SPAN && down >= 0 && down < DEPTH
      let sky = vec4(0)
      const nearStill = x >= FROM - BLUR && x < SPAN + BLUR && still >= STILL_TOP - BLUR && still < STILL_BOTTOM + BLUR
      if (live || nearStill) {
        const under = scene.sample(p.uv)
        // The still ribbon is told by its colour: strongly tinted, with green
        // or blue above red. That holds too where its pixels' edges blend with
        // the sky or with each other, as they do when the window is large;
        // flakes (pale) and stars (gold) fail it and stay in front.
        const high = max(under.r, max(under.g, under.b))
        const low = min(under.r, min(under.g, under.b))
        const drawn =
          step(0.35, (high - low) / max(high, 0.001)) *
          step(under.r + 0.001, max(under.g, under.b)) *
          step(STILL_TOP - BLUR, still) *
          (1 - step(STILL_BOTTOM + BLUR, still)) *
          step(FROM - BLUR, x) *
          (1 - step(SPAN + BLUR, x))
        const bare = 1 - step(0.08, high)
        let index = -1
        if (live) {
          const cx = floor(x / PIXEL)
          const cy = floor(down / PIXEL)
          index = ribbon((cx + 0.5) * PIXEL, (cy + 0.5) * PIXEL, cx, cy)
        }
        const lit = step(-0.5, index)
        // A soft light running with the long wave.
        const crest = 0.8 + 0.2 * sin(0.0121 * x - 1.26 * time + 1.2)
        const colour = vec4(vec4(PALETTE.at(max(index, 0)) * crest, 1) * lit + vec4(PALETTE.at(SKY), 1) * (1 - lit) * drawn)
        sky = vec4(colour * max(drawn, bare))
      }

      const cell = vec2(floor(p.point / FLAKE_PIXEL))
      let snow = 0
      for (const q of pointers) {
        if (q.down > 0.5 && q.over < 0.5 && q.age < LIFE && length(p.point - q.at) < 100) {
          const k = clamp(q.age / LIFE, 0, 1)
          const reach = 1 - (1 - k) * (1 - k) * (1 - k)
          const fade = floor((1 - k) * 4 + 0.75) / 4
          const fresh = 1 - step(0.45, k)
          // All flakes sink alike, so seen from the sunk press each keeps its direction.
          const origin = vec2(q.at - vec2(0, 22 * k * k))
          const toward = vec2(p.point - origin)
          const nearest = floor(atan(toward.y, toward.x) / (PI / 6) + 0.5)
          for (const j of range(3)) {
            const flake = FLAKES.at(mod(nearest + j - 1, 12))
            const centre = vec2(floor((origin + flake.xy * flake.z * reach) / FLAKE_PIXEL))
            const gap = vec2(abs(cell - centre))
            const steps = gap.x + gap.y
            const core = 1 - step(0.5, steps)
            const arm = 1 - step(1.5, steps) - core
            snow = max(snow, fade * (core + arm * 0.6 * fresh))
          }
        }
      }
      const alpha = clamp(snow, 0, 1) * 0.9
      return vec4(vec4(vec3(0.93, 0.97, 1) * alpha, alpha) + sky * (1 - alpha))
    }),
  ],
})
