import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"

import {CaseKit} from "./CaseKit"

/** Done criterion 5: three broken lies show the end screen, and Play again starts over. */
@component
export class C5EndScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new CaseKit(this)
    await kit.begin()
    await kit.solveTable()
    await kit.solveWindow()
    expect(kit.lens.state.closed, "all three are broken").toBe(true)
    expect(kit.lens.endShowing, "end screen shows").toBe(true)

    await kit.press(kit.lens.replayInteractable)
    expect(kit.lens.endShowing, "end screen is gone").toBe(false)
    expect(kit.lens.state.brokenCount, "nothing is broken").toBe(0)
    expect(kit.isHome("lamp") && kit.isHome("tea") && kit.isHome("window"), "cards are back").toBe(true)
  }
}
