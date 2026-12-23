import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"

import {AT_START, BEHIND_TABLE, CaseKit, CROUCH_AT_WINDOW, STAND_AT_WINDOW} from "./CaseKit"
import {flawVisibility} from "../Scripts/Sight"

/**
 * Done criterion 2: the flaws are hidden from the front and show from behind or
 * below. This checks the size model and that a drop from the front does not
 * count. It cannot judge pixels: also walk around in Interactive Preview.
 */
@component
export class C2HiddenScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new CaseKit(this)
    await kit.begin()
    expect(flawVisibility("lamp", AT_START), "plug hidden from the start").toBe(0)
    expect(flawVisibility("tea", AT_START), "tea bag hidden from the start").toBe(0)
    expect(flawVisibility("window", STAND_AT_WINDOW), "puddle hidden while standing").toBe(0)
    expect(flawVisibility("lamp", BEHIND_TABLE) > 0.3, "plug seen from behind").toBe(true)
    expect(flawVisibility("tea", BEHIND_TABLE) > 0.3, "tea bag seen from behind").toBe(true)
    expect(flawVisibility("window", CROUCH_AT_WINDOW) > 0.3, "puddle seen when crouching").toBe(true)

    await kit.dragToFlaw("lamp", "lamp")
    expect(kit.lens.state.isBroken("lamp"), "no break from the front").toBe(false)
    expect(kit.isHome("lamp"), "the card floats back").toBe(true)
  }
}
