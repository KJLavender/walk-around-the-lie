// Run with: node tools/render-views.mjs
// Draws the scene from a few standing places into preview/*.png, so the layout
// can be judged without Lens Studio. Text is not drawn; cards are blue boxes.
import "./hooks.mjs"
import {mkdirSync, writeFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {crc32, deflateSync} from "node:zlib"

const scripts = "../WalkAroundTheLie/Assets/Scripts"
const {SOLIDS, FRAMES, START_EYE, FLOOR_Y, EYE_HEIGHT, CLAIMS} = await import(`${scripts}/CaseData.ts`)
const {toRoom} = await import(`${scripts}/Sight.ts`)
const {cardRest} = await import(`${scripts}/CaseLogic.ts`)

const W = 640
const H = 740 // SPECS' view is a little taller than wide
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a) => a.map((v) => v / Math.hypot(...a))

/** Faces of a solid as [corners, shade], in its own frame. */
function faces(s) {
  const [cx, cy, cz] = s.center
  const [x, y, z] = s.size.map((v) => v / 2)
  const at = (a, b, c) => [cx + a, cy + b, cz + c]
  if (s.shape === "box") {
    return [
      [[at(-x, y, z), at(x, y, z), at(x, y, -z), at(-x, y, -z)], 1],
      [[at(-x, -y, -z), at(x, -y, -z), at(x, -y, z), at(-x, -y, z)], 0.62],
      [[at(-x, -y, z), at(x, -y, z), at(x, y, z), at(-x, y, z)], 0.8],
      [[at(x, -y, -z), at(-x, -y, -z), at(-x, y, -z), at(x, y, -z)], 0.8],
      [[at(x, -y, z), at(x, -y, -z), at(x, y, -z), at(x, y, z)], 0.62],
      [[at(-x, -y, -z), at(-x, -y, z), at(-x, y, z), at(-x, y, -z)], 0.62],
    ]
  }
  const ring = Array.from({length: 24}, (_, i) => (i / 24) * 2 * Math.PI)
  const p = (a, h) => at(x * Math.cos(a), h, x * Math.sin(a))
  const step = (2 * Math.PI) / 24
  return [
    [ring.map((a) => p(a, y)), 1],
    [ring.map((a) => p(a, -y)), 0.62],
    ...ring.map((a) => [[p(a, -y), p(a, y), p(a + step, y), p(a + step, -y)], Math.sin(a + step / 2) > 0.3 ? 0.8 : 0.62]),
  ]
}

function render(name, eye, target, fovTall) {
  const pixels = new Uint8Array(W * H * 3).fill(22)
  const depth = new Float32Array(W * H).fill(Infinity)
  const f = unit(sub(target, eye))
  const r = unit(cross(f, [0, 1, 0]))
  const u = cross(r, f)
  const zoom = H / 2 / Math.tan((fovTall * Math.PI) / 360)

  const cards = CLAIMS.map((c) => {
    const at = cardRest(c.id, eye)
    const yawDeg = (Math.atan2(eye[0] - at[0], eye[2] - at[2]) * 180) / Math.PI
    return {frameData: {origin: at, yawDeg}, shape: "box", center: [0, 0, 0], size: [22, 9, 0.8], color: [0.13, 0.22, 0.5]}
  })
  for (const s of [...SOLIDS, ...cards]) {
    const frame = s.frameData ?? FRAMES[s.frame]
    for (const [corners, shade] of faces(s)) {
      const view = corners.map((c) => {
        const d = sub(toRoom(frame, c), eye)
        return [dot(d, r), dot(d, u), dot(d, f)]
      })
      if (view.some((v) => v[2] < 1)) continue
      const screen = view.map((v) => [W / 2 + (v[0] / v[2]) * zoom, H / 2 - (v[1] / v[2]) * zoom, 1 / v[2]])
      const rgb = s.color.map((c) => Math.round(c * shade * 255))
      for (let i = 1; i < screen.length - 1; i++) fill(screen[0], screen[i], screen[i + 1], rgb)
    }
  }

  function fill(a, b, c, rgb) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(area) < 1e-6) return
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])))
    const x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])))
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])))
    const y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const w1 = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / area
        const w2 = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / area
        if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue
        const d = 1 / (a[2] + w1 * (b[2] - a[2]) + w2 * (c[2] - a[2]))
        const i = y * W + x
        if (d >= depth[i]) continue
        depth[i] = d
        pixels.set(rgb, i * 3)
      }
    }
  }
  writeFileSync(out + name, png(pixels))
}

function png(pixels) {
  const raw = Buffer.alloc((W * 3 + 1) * H)
  for (let y = 0; y < H; y++) raw.set(pixels.subarray(y * W * 3, (y + 1) * W * 3), y * (W * 3 + 1) + 1)
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const size = Buffer.alloc(4)
    size.writeUInt32BE(data.length)
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body))
    return Buffer.concat([size, body, crc])
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(W, 0)
  head.writeUInt32BE(H, 4)
  head.set([8, 2, 0, 0, 0], 8)
  const magic = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([magic, chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))])
}

const out = fileURLToPath(new URL("../preview/", import.meta.url))
mkdirSync(out, {recursive: true})
const inWindow = (p) => toRoom(FRAMES.window, p)
render("1-start.png", START_EYE, [0, 20, 0], 37)
render("2-behind-table.png", [-5, 45, -90], [0, 18, 0], 37)
render("3-window-standing.png", inWindow([0, FLOOR_Y + EYE_HEIGHT, 130]), inWindow([0, FLOOR_Y + 85, 0]), 60)
render("4-window-crouching.png", inWindow([0, FLOOR_Y + 40, 90]), inWindow([0, FLOOR_Y + 14, 10]), 37)
console.log(`wrote 4 images to ${out}`)
