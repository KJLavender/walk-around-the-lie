/** The rules of the case, with no Lens Studio types. */
import {CLAIMS, FLOOR_Y, SOLIDS} from "./CaseData"
import type {ClaimId, V3} from "./CaseData"
import {angleDeg, blocks, cardHomeInRoom, flawInRoom, flawVisibility, length, sub} from "./Sight"

/** A card released this close to a flaw is on it. */
export const DROP_RADIUS_CM = 12
/** Or this close on screen: a mouse drag cannot set depth precisely. */
export const DROP_ANGLE_DEG = 5
/** The flaw has to be at least this visible from where the player stands. */
export const MIN_VISIBLE = 0.1

export type DropResult = "break" | "return"

/**
 * Where card `id` floats while the head is at `eye` (room coordinates). The
 * window card sinks as the player crouches, so that the card and the floor under
 * the window fit in one view and can be joined with a single mouse drag.
 */
export function cardRest(id: ClaimId, eye: V3): V3 {
  const home = cardHomeInRoom(id)
  if (id !== "window") return home
  const y = Math.max(FLOOR_Y + 25, Math.min(home[1], eye[1] - 12))
  return [home[0], y, home[2]]
}

/** The end screen at its full distance. Closer up it shrinks, so it always looks this big. */
export const END_DISTANCE = 90
export const END_SIZE: [number, number] = [34, 22]

/**
 * How far along `ahead` (unit length) the end screen can float without a prop
 * covering it. The last lie is often dropped right in front of the window bench.
 */
export function endScreenDistance(eye: V3, ahead: V3): number {
  const flat = Math.hypot(ahead[0], ahead[2]) || 1
  const right = [-ahead[2] / flat, ahead[0] / flat]
  for (let d = END_DISTANCE; d > 40; d -= 5) {
    const w = ((END_SIZE[0] / 2) * d) / END_DISTANCE + 1
    const h = ((END_SIZE[1] / 2) * d) / END_DISTANCE + 1
    const clear = [-w, 0, w].every((x) =>
      [-h, 0, h].every((y) => {
        // A little past the screen, so it does not touch what is behind it.
        const p: V3 = [ahead[0] * d + right[0] * x, ahead[1] * d + y, ahead[2] * d + right[1] * x]
        const to: V3 = [eye[0] + p[0] * 1.06, eye[1] + p[1] * 1.06, eye[2] + p[2] * 1.06]
        return !SOLIDS.some((s) => blocks(s, eye, to))
      })
    )
    if (clear) return d
  }
  return 40
}

export class CaseState {
  private broken: Partial<Record<ClaimId, boolean>> = {}

  isBroken(id: ClaimId): boolean {
    return this.broken[id] === true
  }

  get brokenCount(): number {
    return CLAIMS.filter((c) => this.isBroken(c.id)).length
  }

  get closed(): boolean {
    return this.brokenCount === CLAIMS.length
  }

  /** True once both table lies are broken and only the window, out of view, is left. */
  get needsWindowHint(): boolean {
    return this.isBroken("lamp") && this.isBroken("tea") && !this.isBroken("window")
  }

  /**
   * The player let go of card `id` at `card` while their head was at `eye`
   * (both in room coordinates). Breaks the lie only if the card is on its own
   * flaw and the flaw is in sight.
   */
  drop(id: ClaimId, card: V3, eye: V3): DropResult {
    if (this.isBroken(id)) return "return"
    const flaw = flawInRoom(id)
    const near = length(sub(card, flaw)) <= DROP_RADIUS_CM
    const onScreen = angleDeg(eye, card, flaw) <= DROP_ANGLE_DEG
    if (!near && !onScreen) return "return"
    if (flawVisibility(id, eye) < MIN_VISIBLE) return "return"
    this.broken[id] = true
    return "break"
  }

  reset(): void {
    this.broken = {}
  }
}
