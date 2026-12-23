// Run with: node --test tools/
// Checks the case data and rules without Lens Studio.
import {test} from "node:test"
import assert from "node:assert/strict"
import "./hooks.mjs"

const scripts = "../WalkAroundTheLie/Assets/Scripts"
const data = await import(`${scripts}/CaseData.ts`)
const sight = await import(`${scripts}/Sight.ts`)
const {CaseState, cardRest, endScreenDistance} = await import(`${scripts}/CaseLogic.ts`)

const {START_EYE, FRAMES, FLOOR_Y, EYE_HEIGHT, CLAIMS} = data
const {flawVisibility, flawInRoom, cardHomeInRoom, toRoom, angleDeg} = sight

// Places a player can stand, in room coordinates.
const BEHIND_TABLE = [-5, 45, -90]
const LEFT_OF_TABLE = [-100, 45, -40]
const CROUCH_AT_WINDOW = toRoom(FRAMES.window, [0, FLOOR_Y + 40, 90])
const STAND_AT_WINDOW = toRoom(FRAMES.window, [0, FLOOR_Y + EYE_HEIGHT, 90])

test("lamp and tea flaws are hidden from the start position, even when leaning", () => {
  for (const dx of [-15, 0, 15]) {
    for (const dy of [-10, 0, 8]) {
      const eye = [START_EYE[0] + dx, START_EYE[1] + dy, START_EYE[2]]
      assert.equal(flawVisibility("lamp", eye), 0, `lamp from ${eye}`)
      assert.equal(flawVisibility("tea", eye), 0, `tea from ${eye}`)
    }
  }
})

test("walking behind the table shows the plug and the tea bag", () => {
  assert.ok(flawVisibility("lamp", BEHIND_TABLE) > 0.3, `lamp ${flawVisibility("lamp", BEHIND_TABLE)}`)
  assert.ok(flawVisibility("tea", BEHIND_TABLE) > 0.3, `tea ${flawVisibility("tea", BEHIND_TABLE)}`)
  assert.ok(flawVisibility("lamp", LEFT_OF_TABLE) > 0.3, `lamp side ${flawVisibility("lamp", LEFT_OF_TABLE)}`)
})

test("the puddle is hidden while standing and seen when crouching", () => {
  assert.equal(flawVisibility("window", START_EYE), 0)
  assert.equal(flawVisibility("window", STAND_AT_WINDOW), 0)
  assert.ok(flawVisibility("window", CROUCH_AT_WINDOW) > 0.3, `${flawVisibility("window", CROUCH_AT_WINDOW)}`)
})

test("table content fits the 70 cm width and the window starts out of view", () => {
  const onTable = data.SOLIDS.filter((s) => s.frame === "room")
  for (const s of onTable) {
    assert.ok(Math.abs(s.center[0]) + s.size[0] / 2 <= 35.01, `${s.name} is wider than the table`)
  }
  const ahead = [0, 0, 0]
  // The display is about 32 degrees wide.
  assert.ok(angleDeg(START_EYE, ahead, cardHomeInRoom("window")) > 40)
})

test("a card on its flaw breaks the lie only when the flaw is in sight", () => {
  const state = new CaseState()
  assert.equal(state.drop("lamp", flawInRoom("lamp"), START_EYE), "return")
  assert.equal(state.drop("lamp", flawInRoom("lamp"), BEHIND_TABLE), "break")
  assert.equal(state.isBroken("lamp"), true)
})

test("a card on the wrong flaw, or nowhere, floats back", () => {
  const state = new CaseState()
  assert.equal(state.drop("tea", flawInRoom("lamp"), BEHIND_TABLE), "return")
  assert.equal(state.drop("tea", cardHomeInRoom("tea"), BEHIND_TABLE), "return")
  assert.equal(state.brokenCount, 0)
})

test("releasing a card where it started never breaks it", () => {
  const state = new CaseState()
  for (const c of CLAIMS) {
    for (const eye of [START_EYE, BEHIND_TABLE, LEFT_OF_TABLE, CROUCH_AT_WINDOW]) {
      assert.equal(state.drop(c.id, cardRest(c.id, eye), eye), "return", `${c.id} from ${eye}`)
    }
  }
})

test("window hint after two table lies, closed after three, reset starts over", () => {
  const state = new CaseState()
  state.drop("lamp", flawInRoom("lamp"), BEHIND_TABLE)
  assert.equal(state.needsWindowHint, false)
  state.drop("tea", flawInRoom("tea"), BEHIND_TABLE)
  assert.equal(state.needsWindowHint, true)
  assert.equal(state.closed, false)
  state.drop("window", flawInRoom("window"), CROUCH_AT_WINDOW)
  assert.equal(state.needsWindowHint, false)
  assert.equal(state.closed, true)
  state.reset()
  assert.equal(state.brokenCount, 0)
})

test("from a crouch the window card and the puddle are close enough to drag between", () => {
  const rest = cardRest("window", CROUCH_AT_WINDOW)
  assert.ok(angleDeg(CROUCH_AT_WINDOW, rest, flawInRoom("window")) < 20)
  // Standing, it stays up by the window.
  assert.ok(cardRest("window", STAND_AT_WINDOW)[1] > 25)
})

test("each testimony and its flaw fit in one view from a place that can see the flaw", () => {
  // The display is about 37 degrees tall.
  for (const [id, eye] of [["lamp", BEHIND_TABLE], ["tea", BEHIND_TABLE], ["window", CROUCH_AT_WINDOW]]) {
    const angle = angleDeg(eye, cardRest(id, eye), flawInRoom(id))
    assert.ok(angle < 34, `${id}: ${angle.toFixed(1)} degrees`)
  }
})

test("both table cards are fully inside the first view", () => {
  // Half of the 32 degree wide display, looking at the middle of the table.
  const edge = Math.tan((16 * Math.PI) / 180)
  for (const id of ["lamp", "tea"]) {
    const [x, , z] = cardRest(id, START_EYE)
    const ahead = START_EYE[2] - z
    assert.ok((Math.abs(x) + 11) / ahead < edge, `${id} card is cut off`)
  }
})

test("the end screen comes closer instead of sinking into the window bench", () => {
  const unit = (from, to) => {
    const d = to.map((v, i) => v - from[i])
    return d.map((v) => v / Math.hypot(...d))
  }
  const atBench = endScreenDistance(CROUCH_AT_WINDOW, unit(CROUCH_AT_WINDOW, flawInRoom("window")))
  // The front board is 60 cm away.
  assert.ok(atBench > 40 && atBench < 62, `${atBench} cm`)
  // With nothing in the way it stays at its normal distance.
  assert.equal(endScreenDistance(START_EYE, [0, 0.3 / Math.hypot(0.3, 1), 1 / Math.hypot(0.3, 1)]), 90)
})
