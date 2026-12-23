import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"

import {CaseKit} from "./CaseKit"

/** Done criterion 1: the lamp, the tea and their two testimonies are there at the start. */
@component
export class C1StartScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new CaseKit(this)
    await kit.begin()
    expect(kit.lens.cardObject("lamp").enabled, "lamp testimony shows").toBe(true)
    expect(kit.lens.cardObject("tea").enabled, "tea testimony shows").toBe(true)
    expect(kit.lens.state.brokenCount, "nothing is broken yet").toBe(0)
    expect(kit.lens.hintShowing, "no window arrow yet").toBe(false)
    expect(kit.lens.endShowing, "no end screen yet").toBe(false)
  }
}
