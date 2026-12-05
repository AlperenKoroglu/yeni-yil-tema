import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { PIXEL_BUBBLE_SNOW } from './balon-kari'
import { PIXEL_SKY_DEFS, PIXEL_SKY_IDS } from './kar-ve-yildiz'
import { PIXEL_SNOWMAN, PIXEL_SNOWMAN_CSS, PIXEL_SNOWMAN_MOVING } from './kardan-adam'
import { PIXEL_AURORA } from './kuzey-isiklari'
import { makeColors } from './make-colors.js'

const { theme, problems } = makeColors({
  label: 'Yeni yıl',
  id: 'yeni-yil',
  only: 'dark',
  roles: {
    // Buz mavisi vurgu: yazı (300) ve %12 zemin (450) aynı renk, kenarlık (700) %38'i.
    accent: { seed: '#8FD3FF', stops: { 300: '#8FD3FF', 450: '#8FD3FF', 500: '#A9DEFF', 700: '#3E5A70' } },
    danger: { seed: '#D9474F', stops: { 450: '#D9474F' } },
    warning: { seed: '#E8C36A', stops: { 200: '#E8C36A' } },
    success: '#6CCB8F',
    pro: '#B9A6FF',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#07090F',
        'surface-1': '#0C1019',
        'surface-2': '#151C2A',
        'surface-3': '#1A2232',
        'text-primary': '#E6EDF5',
        'text-secondary': '#B8C3D1',
        'text-muted': '#8B97A8',
      },
    },
  },
})

theme.inputs.dark = { ...theme.inputs.dark, 'bg-user-message': '#151c2a', 'text-user-message': '#e6edf5' }

type SkyShape = keyof typeof PIXEL_SKY_IDS

// Pixel snowflakes of one shape, scattered by a fixed seed. Each is drawn twice,
// a scene's height apart, so the layer can fall one height and start over
// without a seam.
function flakes(count: number, shape: SkyShape, seed: number): string {
  let s = seed
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const id = PIXEL_SKY_IDS[shape]
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = Math.round(rnd() * 1600)
    const y = Math.round(rnd() * 1000)
    out += `<use href="#${id}" x="${x}" y="${y}"></use><use href="#${id}" x="${x}" y="${y - 1000}"></use>`
  }
  return out
}

function star(x: number, y: number, delay: number): string {
  return `<use class="twinkle" style="animation-delay: ${delay}s" href="#${PIXEL_SKY_IDS.yildiz}" x="${x}" y="${y}"></use>`
}

// The snow strip along the foot of the scene.
const DRIFT = 'M0 988C120 982 220 991 300 987S560 990 620 986S800 982 940 987S1180 991 1300 986S1460 982 1600 987'

// The snowman stands on a pixel snow hill in the bottom right corner, high
// enough to clear the message box, which covers the foot of the window. The
// hill is in the snowman's own units: x from its middle, y down from its feet
// to the scene's foot (HILL_FOOT). The snowman's base sinks two pixels into it.
const HILL_PIXEL = 3.4
const HILL_FOOT = 170

function hillTop(x: number): number {
  const left = Math.min(1, Math.max(0, -x / 260))
  const right = Math.min(1, Math.max(0, x / 420))
  return -6.8 + (HILL_FOOT + 6.8) * left * left * (3 - 2 * left) + 60 * right * right
}

function pixelHill(): string {
  const P = HILL_PIXEL
  const n = (v: number) => String(+v.toFixed(1))
  let body = `M${n(-78 * P)} ${HILL_FOOT}`
  let light = ''
  let shade = ''
  for (let i = -78; i < 124; i++) {
    const x = i * P
    const y = Math.round(hillTop(x + P / 2) / P) * P
    body += `V${n(y)}H${n(x + P)}`
    const pixel = `M${n(x)} ${n(y)}h${P}v${P}h-${P}z`
    if (Math.abs(x + P / 2) < 40) shade += pixel
    else if (y < HILL_FOOT) light += pixel
  }
  body += `V${HILL_FOOT}Z`
  return `<g shape-rendering="crispEdges"><path d="${body}" fill="#D8E5F2"></path><path d="${light}" fill="#F4F8FC"></path><path d="${shade}" fill="#A9BBD0"></path></g>`
}

// Where the hill's middle stands across the scene, kept inside the part of the
// scene a window of that shape shows (the scene is cut from the right when the
// window is narrower than 16:10).
const HILL_PLACES: readonly (readonly [string, number])[] = [
  ['8/5', 1280],
  ['7/5', 1080],
  ['6/5', 880],
  ['1/1', 680],
  ['4/5', 480],
  ['3/5', 330],
]
const HILL_Y = 1000 - HILL_FOOT
const HILL_CSS = [
  `.kardan-yeri { transform: translate(1480px, ${HILL_Y}px); }`,
  ...HILL_PLACES.map(
    ([ratio, x]) => `@media (max-aspect-ratio: ${ratio}) { .kardan-yeri { transform: translate(${x}px, ${HILL_Y}px); } }`,
  ),
].join(' ')

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMinYMax slice">
<defs>${PIXEL_SKY_DEFS}</defs>
<style>
.fall { animation: fall linear infinite; }
.f1 { animation-duration: 95s; }
.f2 { animation-duration: 66s; }
.f3 { animation-duration: 46s; }
.sway { animation: sway 11s ease-in-out infinite; }
.sway2 { animation: sway 8s ease-in-out infinite reverse; }
.twinkle { opacity: 0.6; animation: twinkle 6s step-end infinite; }
${PIXEL_SNOWMAN_CSS}
${HILL_CSS}
@keyframes fall { from { transform: translateY(0px); } to { transform: translateY(1000px); } }
@keyframes sway { 0%, 100% { transform: translateX(-10px); } 50% { transform: translateX(10px); } }
@keyframes twinkle { 0% { opacity: 0.35; } 30% { opacity: 0.9; } 45% { opacity: 0.6; } 70% { opacity: 0.85; } 100% { opacity: 0.35; } }
@media (prefers-reduced-motion: reduce) { .fall, .sway, .sway2, .twinkle, ${PIXEL_SNOWMAN_MOVING} { animation: none; } }
</style>
<rect x="0" y="0" width="1600" height="1000" fill="#07090F"></rect>
<!-- Northern lights, still. The shader plays them live over this. -->
${PIXEL_AURORA}
<g shape-rendering="crispEdges">${star(1460, 130, 0)}${star(1330, 70, 1.7)}${star(1535, 270, 3.1)}${star(1010, 55, 2.2)}${star(640, 40, 0.9)}</g>
<g class="sway"><g class="fall f1" opacity="0.32" shape-rendering="crispEdges">${flakes(64, 'kucuk', 11)}</g></g>
<g class="sway2"><g class="fall f2" opacity="0.45" shape-rendering="crispEdges">${flakes(36, 'orta', 23)}</g></g>
<path d="${DRIFT}V1000H0Z" fill="#D8E5F2"></path>
<path d="${DRIFT}" fill="none" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1.2"></path>
<g class="kardan-yeri" transform="translate(1480 ${HILL_Y})">${PIXEL_SNOWMAN}${pixelHill()}</g>
<g class="sway"><g class="fall f3" opacity="0.6" shape-rendering="crispEdges">${flakes(16, 'buyuk', 37)}</g></g>
</svg>`

// The person's message bubble with pixel snow settled on its top edge (drawn
// in art/balon-kari.aseprite). Cut in nine: the corners, where the snow lumps
// and drips, draw once, and the edges and middle stretch.
const BODY = 'M13.5 8H82.5A13 13 0 0 1 95.5 21V82.5A13 13 0 0 1 82.5 95.5H13.5A13 13 0 0 1 0.5 82.5V21A13 13 0 0 1 13.5 8Z'

const SNOWY_BUBBLE: ThemeMessageRule = {
  backgroundColor: '#151C2A',
  color: '#E6EDF5',
  paddingTop: 16,
  paddingBottom: 12,
  paddingX: 16,
  shadow: { y: 2, blur: 8, color: '#00000066' },
  fill: {
    vector: {
      viewBox: 96,
      slice: [24, 24, 16, 24],
      paths: [{ d: BODY, color: '#151C2A' }, { d: BODY, color: '#E8C36A55', strokeWidth: 1 }, ...PIXEL_BUBBLE_SNOW],
    },
  },
}

const LOOK: ThemeSetArgs = {
  colors: theme,
  // A thin glass, so the snow shows faintly behind the app's own panels.
  backdrop: { scene: 'kar', glass: { tint: '#10161F', opacity: 0.55, blur: 0 } },
  style: {
    Heading: { color: '#E8C36A' },
    UserMessage: SNOWY_BUBBLE,
    ToolUse: { backgroundColor: '#151C2A', radius: 10, paddingX: 8 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const result = await $.theme.set(LOOK)

    if (!result.isDrawn) {
      $.ui.status(result.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)

    // The shader adds a puff of snow where the person clicks; where shaders
    // don't play, or under Reduce Motion, the scene shows alone.
    return (
      <Shader module="./canli-gokyuzu.ts">
        <Svg
          source={SCENE}
          alt="Dalgalanan piksel kuzey ışıklı gece gökyüzünden yavaşça yağan kar, sağ alttaki kar tepesinde el sallayan piksel bir kardan adam ve altta ince bir kar şeridi"
          isInteractive
        />
      </Shader>
    )
  })
}
