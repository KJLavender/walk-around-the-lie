/** The rules of the case, with no Lens Studio types. */
import {CLAIMS, FLOOR_Y} from "./CaseData"
import type {ClaimId, V3} from "./CaseData"
import {angleDeg, cardHomeInRoom, flawInRoom, flawVisibility, length, sub} from "./Sight"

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
