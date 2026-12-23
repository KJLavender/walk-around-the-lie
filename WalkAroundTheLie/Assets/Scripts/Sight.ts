/**
 * Line-of-sight checks on the case data. The Lens uses them so a card only
 * counts when the player can actually see the flaw; the tests use them to prove
 * the flaws are hidden from the front.
 */
import {CLAIMS, FLAW_SOLIDS, FRAMES, SOLIDS} from "./CaseData"
import type {Claim, ClaimId, Frame, Solid, V3} from "./CaseData"

export function add(a: V3, b: V3): V3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

export function sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

export function length(a: V3): number {
  return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
}

function rotateY(p: V3, deg: number): V3 {
  const r = (deg * Math.PI) / 180
  const c = Math.cos(r)
  const s = Math.sin(r)
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]
}

export function toRoom(frame: Frame, local: V3): V3 {
  return add(frame.origin, rotateY(local, frame.yawDeg))
}

export function toFrame(frame: Frame, room: V3): V3 {
  return rotateY(sub(room, frame.origin), -frame.yawDeg)
}

export function claimById(id: ClaimId): Claim {
  for (const c of CLAIMS) {
    if (c.id === id) return c
  }
  throw new Error(`no claim ${id}`)
}

export function flawInRoom(id: ClaimId): V3 {
  const c = claimById(id)
  return toRoom(FRAMES[c.frame], c.flaw)
}

export function cardHomeInRoom(id: ClaimId): V3 {
  const c = claimById(id)
  return toRoom(FRAMES[c.frame], c.cardHome)
}

/** Narrows [t0, t1] to the part of the line inside lo..hi on one axis. */
function slab(o: number, d: number, lo: number, hi: number, range: [number, number]): boolean {
  if (Math.abs(d) < 1e-9) return o >= lo && o <= hi
  let a = (lo - o) / d
  let b = (hi - o) / d
  if (a > b) {
    const t = a
    a = b
    b = t
  }
  range[0] = Math.max(range[0], a)
  range[1] = Math.min(range[1], b)
  return range[0] <= range[1]
}

/** True if the straight segment from..to passes through the solid. */
export function blocks(solid: Solid, from: V3, to: V3): boolean {
  const frame = FRAMES[solid.frame]
  const o = sub(toFrame(frame, from), solid.center)
  const d = sub(sub(toFrame(frame, to), solid.center), o)
  const hx = solid.size[0] / 2
  const hy = solid.size[1] / 2
  const hz = solid.size[2] / 2
  const range: [number, number] = [0, 1]
  if (!slab(o[1], d[1], -hy, hy, range)) return false
  if (solid.shape === "box") {
    return slab(o[0], d[0], -hx, hx, range) && slab(o[2], d[2], -hz, hz, range)
  }
  const a = d[0] * d[0] + d[2] * d[2]
  const b = 2 * (o[0] * d[0] + o[2] * d[2])
  const c = o[0] * o[0] + o[2] * o[2] - hx * hx
  if (a < 1e-9) return c <= 0
  const disc = b * b - 4 * a * c
  if (disc < 0) return false
  const root = Math.sqrt(disc)
  return Math.max(range[0], (-b - root) / (2 * a)) <= Math.min(range[1], (-b + root) / (2 * a))
}

/** Sample points over a solid's surface: centre, face centres and corners, pulled slightly inwards. */
export function samplePoints(solid: Solid): V3[] {
  const points: V3[] = []
  const inset = 0.92
  const shrink = solid.shape === "cylinder" ? 0.7 : 1
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        const local: V3 = [
          solid.center[0] + (x * solid.size[0] * inset * shrink) / 2,
          solid.center[1] + (y * solid.size[1] * inset) / 2,
          solid.center[2] + (z * solid.size[2] * inset * shrink) / 2,
        ]
        points.push(toRoom(FRAMES[solid.frame], local))
      }
    }
  }
  return points
}

/**
 * Share of a flaw's sample points that can be seen from `eye` (0 = hidden).
 * A point is seen when no other solid is in the way. Parts of the same flaw do
 * not block each other.
 */
export function flawVisibility(id: ClaimId, eye: V3): number {
  const parts = FLAW_SOLIDS[id]
  let seen = 0
  let total = 0
  for (const solid of SOLIDS) {
    if (parts.indexOf(solid.name) < 0) continue
    for (const p of samplePoints(solid)) {
      total++
      let blocked = false
      for (const other of SOLIDS) {
        if (parts.indexOf(other.name) >= 0) continue
        if (blocks(other, eye, p)) {
          blocked = true
          break
        }
      }
      if (!blocked) seen++
    }
  }
  return total === 0 ? 0 : seen / total
}

export function angleDeg(eye: V3, a: V3, b: V3): number {
  const u = sub(a, eye)
  const v = sub(b, eye)
  const n = length(u) * length(v)
  if (n === 0) return 0
  const cos = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / n
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
}
