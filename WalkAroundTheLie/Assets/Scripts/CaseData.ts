/**
 * Everything about the case: sizes, positions and the three lies. Plain data, no
 * Lens Studio types, so the same file is checked by the tests in tools/.
 *
 * Units are centimetres. The origin is the centre of the table top.
 * +X is the player's right, +Y is up, +Z points at the player's start position.
 */

export type V3 = [number, number, number]

export type ClaimId = "lamp" | "tea" | "window"

export interface Frame {
  origin: V3
  /** Rotation around +Y in degrees. */
  yawDeg: number
}

export interface Solid {
  name: string
  shape: "box" | "cylinder"
  frame: "room" | "window"
  /** Centre of the solid, in its frame. */
  center: V3
  /** box: width, height, depth. cylinder: diameter, height, diameter. */
  size: V3
  color: V3
}

export interface Claim {
  id: ClaimId
  line: string
  frame: "room" | "window"
  /** The spot that proves the line wrong. */
  flaw: V3
  /** Where the testimony card floats. */
  cardHome: V3
}

/** Start position of the head: 110 cm back from the table, 45 cm above it. */
export const START_EYE: V3 = [0, 45, 110]
/** Head height above the floor when standing, in Lens Studio's preview. */
export const EYE_HEIGHT = 150
export const FLOOR_Y = START_EYE[1] - EYE_HEIGHT

export const FRAMES: Record<"room" | "window", Frame> = {
  room: {origin: [0, 0, 0], yawDeg: 0},
  // 130 cm from the start position, 70 degrees to the right, facing the player.
  window: {origin: [122, 0, 65.5], yawDeg: -70},
}

const WOOD: V3 = [0.62, 0.4, 0.22]
const CERAMIC: V3 = [0.25, 0.62, 0.75]
const SHADE: V3 = [1.0, 0.82, 0.45]
const METAL: V3 = [0.75, 0.75, 0.8]
const PLASTIC: V3 = [0.95, 0.95, 0.92]
const CORD: V3 = [0.95, 0.35, 0.25]
const CUP: V3 = [0.95, 0.93, 0.85]
const TEA: V3 = [0.75, 0.4, 0.15]
const PAPER: V3 = [0.45, 0.85, 0.5]
const GLASS: V3 = [0.5, 0.7, 0.85]
const SLOT: V3 = [0.2, 0.2, 0.3]
const WATER: V3 = [0.3, 0.75, 1.0]

const floorTo = (heightAboveFloor: number): number => FLOOR_Y + heightAboveFloor

export const SOLIDS: Solid[] = [
  // Table
  {name: "TableTop", shape: "box", frame: "room", center: [0, -2, 0], size: [70, 4, 40], color: WOOD},
  {name: "TableLegFL", shape: "box", frame: "room", center: [-32, -54, 17], size: [4, 100, 4], color: WOOD},
  {name: "TableLegFR", shape: "box", frame: "room", center: [32, -54, 17], size: [4, 100, 4], color: WOOD},
  {name: "TableLegBL", shape: "box", frame: "room", center: [-32, -54, -17], size: [4, 100, 4], color: WOOD},
  {name: "TableLegBR", shape: "box", frame: "room", center: [32, -54, -17], size: [4, 100, 4], color: WOOD},

  // Lamp: a fat ceramic body that hides the power strip behind it
  {name: "LampBody", shape: "cylinder", frame: "room", center: [-20, 8, 0], size: [18, 16, 18], color: CERAMIC},
  {name: "LampStem", shape: "cylinder", frame: "room", center: [-20, 20, 0], size: [2.4, 8, 2.4], color: METAL},
  {name: "LampShade", shape: "cylinder", frame: "room", center: [-20, 31, 0], size: [20, 14, 20], color: SHADE},
  // Flaw 1: the plug lies next to the socket, not in it
  {name: "PowerStrip", shape: "box", frame: "room", center: [-25.5, 1.5, -14], size: [6, 3, 4], color: PLASTIC},
  // The empty socket, on the side facing away from the start
  {name: "SocketSlotLeft", shape: "box", frame: "room", center: [-26.3, 1.6, -16.05], size: [0.5, 1.4, 0.2], color: SLOT},
  {name: "SocketSlotRight", shape: "box", frame: "room", center: [-24.7, 1.6, -16.05], size: [0.5, 1.4, 0.2], color: SLOT},
  {name: "PlugHead", shape: "box", frame: "room", center: [-17.5, 1.2, -14], size: [3, 2.4, 2.4], color: CORD},
  {name: "PlugPinTop", shape: "box", frame: "room", center: [-19.6, 1.7, -14], size: [1.2, 0.3, 0.6], color: METAL},
  {name: "PlugPinBottom", shape: "box", frame: "room", center: [-19.6, 0.7, -14], size: [1.2, 0.3, 0.6], color: METAL},
  {name: "PlugCord", shape: "box", frame: "room", center: [-17.5, 0.6, -11.5], size: [0.8, 0.8, 3], color: CORD},

  // Tea
  {name: "Cup", shape: "cylinder", frame: "room", center: [20, 5.5, 2], size: [10, 11, 10], color: CUP},
  {name: "TeaSurface", shape: "cylinder", frame: "room", center: [20, 11.1, 2], size: [8.6, 0.2, 8.6], color: TEA},
  {name: "CupHandle", shape: "box", frame: "room", center: [26.2, 5.5, 2], size: [2.4, 6, 1.6], color: CUP},
  // Flaw 2: the tea bag is still sealed
  {name: "SealedTeaBag", shape: "box", frame: "room", center: [20, 2.5, -4.6], size: [6, 5, 0.6], color: PAPER},

  // Window, on its own wall to the right
  {name: "WindowGlass", shape: "box", frame: "window", center: [0, 40, -1], size: [50, 56, 1], color: GLASS},
  {name: "WindowTop", shape: "box", frame: "window", center: [0, 70, 0], size: [58, 4, 3], color: PLASTIC},
  {name: "WindowBottom", shape: "box", frame: "window", center: [0, 10, 0], size: [58, 4, 3], color: PLASTIC},
  {name: "WindowLeft", shape: "box", frame: "window", center: [-27, 40, 0], size: [4, 64, 3], color: PLASTIC},
  {name: "WindowRight", shape: "box", frame: "window", center: [27, 40, 0], size: [4, 64, 3], color: PLASTIC},
  {name: "WindowBar", shape: "box", frame: "window", center: [0, 40, 0], size: [2, 58, 1], color: PLASTIC},
  // A window bench with a deep front board hides the floor from anyone standing
  {name: "BenchTop", shape: "box", frame: "window", center: [0, floorTo(46.5), 15], size: [70, 3, 30], color: WOOD},
  {name: "BenchFront", shape: "box", frame: "window", center: [0, floorTo(31.5), 29], size: [70, 27, 2], color: WOOD},
  {name: "BenchLegLeft", shape: "box", frame: "window", center: [-33, floorTo(22.5), 15], size: [4, 45, 30], color: WOOD},
  {name: "BenchLegRight", shape: "box", frame: "window", center: [33, floorTo(22.5), 15], size: [4, 45, 30], color: WOOD},
  // Flaw 3: rain water on the floor under the window
  {name: "Puddle", shape: "cylinder", frame: "window", center: [0, floorTo(0.3), 10], size: [12, 0.6, 12], color: WATER},
]

export const CLAIMS: Claim[] = [
  {
    id: "lamp",
    line: "I read by this lamp\nall evening.",
    frame: "room",
    flaw: [-19, 1.4, -14],
    cardHome: [-17.5, 44, 0],
  },
  {
    id: "tea",
    line: "I just made\nthis tea.",
    frame: "room",
    flaw: [20, 2.5, -4.9],
    cardHome: [17.5, 28, 2],
  },
  {
    id: "window",
    line: "That window was\nshut all night.",
    frame: "window",
    flaw: [0, floorTo(0.6), 10],
    cardHome: [0, 40, 40],
  },
]

/** Which solids are part of each flaw: seeing any of them counts as seeing it. */
export const FLAW_SOLIDS: Record<ClaimId, string[]> = {
  lamp: ["PowerStrip", "SocketSlotLeft", "SocketSlotRight", "PlugHead", "PlugPinTop", "PlugPinBottom", "PlugCord"],
  tea: ["SealedTeaBag"],
  window: ["Puddle"],
}
