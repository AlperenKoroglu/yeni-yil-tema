// Turns the JSON disa-aktar.lua wrote for one drawing into a module in
// ../hooks that the theme imports. Which drawing it is comes from the file's
// name: node svg-yap.mjs kuzey-isiklari.json
import { readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const file = process.argv[2] ?? join(here, 'kardan-adam.json')
const art = JSON.parse(readFileSync(file, 'utf8'))
const which = basename(file, '.json')

// What each drawing becomes. `scene` drawings go into the backdrop at `place`
// (their top left corner, in the scene's 1600 x 1000 units), one drawing
// pixel being `pixel` units.
const ARTS = {
  'kardan-adam': {
    kind: 'scene',
    name: 'PIXEL_SNOWMAN',
    prefix: 'px',
    pixel: 3.4,
    // Centred on 0 with its feet on 0: register.tsx stands it on its hill.
    place: a => [-(a.w / 2) * 3.4, -a.h * 3.4],
    // Which frame each moving layer shows, from what share of its cycle. A
    // layer not listed is still and shows frame 1; the first frame listed is
    // the one that shows when motion is off.
    frames: {
      'sag-kol': { seconds: 6, steps: [[1, 0], [2, 55], [3, 61], [2, 67], [3, 73], [2, 79], [1, 85]] },
      'atki-ucu': { seconds: 3.2, steps: [[1, 0], [2, 50]] },
      goz: { seconds: 7, steps: [[1, 0], [4, 92], [1, 97]] },
    },
  },
  'kuzey-isiklari': {
    kind: 'scene',
    name: 'PIXEL_AURORA',
    prefix: 'kz',
    pixel: 6.8,
    // Still: hooks/canli-gokyuzu.ts plays the same ribbon live over it, on
    // this grid and in these colours, and finds it in the picture by its
    // colours, so nothing here may fade or move. Its 196th column from the
    // right starts at scene x 320, where the shader measures its waves from.
    place: a => [320 - (a.w - 196) * 6.8, 95],
  },
  'kar-ve-yildiz': { kind: 'symbols', name: 'PIXEL_SKY', prefix: 'kt', pixel: 3.4 },
  'balon-kari': { kind: 'fill', name: 'PIXEL_BUBBLE_SNOW', pixel: 2 },
}

const plan = ARTS[which]
if (!plan) throw new Error(`${which}: not one of ${Object.keys(ARTS).join(', ')}`)

const num = v => {
  const s = String(+v.toFixed(2))
  return s.replace(/^(-?)0\./, '$1.')
}
const pair = (a, b) => `${num(a)}${num(b).startsWith('-') ? '' : ' '}${num(b)}`

function byColour(pixels) {
  const out = new Map()
  for (const [x, y, hex] of pixels) {
    if (!out.has(hex)) out.set(hex, [])
    out.get(hex).push([x, y])
  }
  return out
}

// Runs of one colour along rows or down columns, whichever is fewer.
function runs(points) {
  const along = (major, minor, dir) => {
    const lines = new Map()
    for (const p of points) {
      if (!lines.has(p[major])) lines.set(p[major], [])
      lines.get(p[major]).push(p[minor])
    }
    const out = []
    for (const [m, list] of [...lines].sort((a, b) => a[0] - b[0])) {
      list.sort((a, b) => a - b)
      for (let i = 0; i < list.length; ) {
        let n = 1
        while (i + n < list.length && list[i + n] === list[i] + n) n++
        out.push(dir === 'h' ? [list[i], m, n, 'h'] : [m, list[i], n, 'v'])
        i += n
      }
    }
    return out
  }
  const rows = along(1, 0, 'h')
  const cols = along(0, 1, 'v')
  return cols.length < rows.length ? cols : rows
}

// One stroked path per colour, a line of width 1 through the middle of each
// run, which covers its pixels exactly and is half the size of outlines.
function strokes(pixels) {
  let out = ''
  for (const [hex, points] of byColour(pixels)) {
    let d = ''
    let pen = null
    for (const [x, y, n, dir] of runs(points)) {
      const [sx, sy] = dir === 'h' ? [x, y + 0.5] : [x + 0.5, y]
      const abs = `M${pair(sx, sy)}`
      const rel = pen ? `m${pair(sx - pen[0], sy - pen[1])}` : abs
      d += (rel.length < abs.length ? rel : abs) + `${dir}${n}`
      pen = dir === 'h' ? [sx + n, sy] : [sx, sy + n]
    }
    out += `<path stroke="#${hex}" d="${d}"></path>`
  }
  return out
}

// Filled outlines, for a drawing that may not use strokes (a part's fill).
function outlines(pixels, size) {
  return [...byColour(pixels)].map(([hex, points]) => ({
    color: `#${hex}`,
    d: runs(points)
      .map(([x, y, n, dir]) => {
        const [w, h] = dir === 'h' ? [n, 1] : [1, n]
        return `M${pair(x * size, y * size)}h${num(w * size)}v${num(h * size)}h${num(-w * size)}z`
      })
      .join(''),
  }))
}

const visible = art.layers.filter(l => l.visible)
const header = `// Made by art/svg-yap.mjs from art/${which}.aseprite: change the drawing in
// Aseprite and run the commands in art/README.md, rather than editing this file.
`
let ts = ''

if (plan.kind === 'scene') {
  const P = plan.prefix
  const key = cel => JSON.stringify(cel)
  const moving = []
  let groups = ''
  let css = ''
  for (const layer of visible) {
    const frames = plan.frames?.[layer.name]
    if (frames) {
      const shown = [...new Set(frames.steps.map(([f]) => f))]
      const rest = frames.steps[0][0]
      for (const frame of shown) {
        const name = `${P}-${layer.name}-${frame}`
        const marks = frames.steps.map(([f, at]) => `${at}% { opacity: ${f === frame ? 1 : 0}; }`).join(' ')
        groups += `<g class="${name}" opacity="${frame === rest ? 1 : 0}">${strokes(layer.cels[frame - 1])}</g>`
        css += `.${name} { animation: ${name} ${frames.seconds}s step-end infinite; }\n`
        css += `@keyframes ${name} { ${marks} 100% { opacity: ${frame === rest ? 1 : 0}; } }\n`
        moving.push(`.${name}`)
      }
      continue
    }
    if (new Set(layer.cels.map(key)).size > 1) console.warn(`${layer.name}: frames differ but it has no motion; frame 1 is used`)
    groups += `<g>${strokes(layer.cels[0])}</g>`
  }
  const [left, top] = plan.place(art).map(v => +v.toFixed(1))
  const svg = `<g transform="translate(${left} ${top}) scale(${plan.pixel})" shape-rendering="crispEdges" fill="none" stroke-width="1">${groups}</g>`
  ts = `${header}
/** The drawing, in scene units. */
export const ${plan.name} = ${JSON.stringify(svg)}
`
  if (moving.length > 0) {
    ts += `
/** What moves it, and the list of what stops under Reduce Motion. */
export const ${plan.name}_CSS = ${JSON.stringify(css)}
export const ${plan.name}_MOVING = ${JSON.stringify(moving.join(', '))}
`
  }
  console.log(`${which}.ts: ${svg.length + css.length} characters`)
}

if (plan.kind === 'symbols') {
  // Each layer becomes a shape to place with <use href="#prefix-layer">,
  // centred on the point it is placed at.
  const ids = {}
  let defs = ''
  for (const layer of visible) {
    const id = `${plan.prefix}-${layer.name}`
    ids[layer.name] = id
    defs += `<g id="${id}" transform="scale(${plan.pixel}) translate(${num(-art.w / 2)} ${num(-art.h / 2)})" fill="none" stroke-width="1">${strokes(layer.cels[0])}</g>`
  }
  ts = `${header}
/** The shapes, for the scene's <defs>. */
export const ${plan.name}_DEFS = ${JSON.stringify(defs)}

/** Each shape's id, by its layer's name. */
export const ${plan.name}_IDS = ${JSON.stringify(ids, null, 2)} as const
`
  console.log(`${which}.ts: ${defs.length} characters`)
}

if (plan.kind === 'fill') {
  const list = visible.flatMap(l => outlines(l.cels[0], plan.pixel))
  ts = `${header}
/** The drawing as paths, in points. */
export const ${plan.name} = [
${list.map(p => `  { color: '${p.color}', d: '${p.d}' },`).join('\n')}
] as const
`
  console.log(`${which}.ts: ${list.reduce((n, p) => n + p.d.length, 0)} characters of paths`)
}

writeFileSync(join(here, '..', 'hooks', `${which}.ts`), ts)
