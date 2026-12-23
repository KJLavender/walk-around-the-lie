import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"

import {BEHIND_TABLE, CaseKit} from "./CaseKit"

/** Done criterion 3: the right flaw breaks a testimony; a wrong one sends it back. */
@component
export class C3DropScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new CaseKit(this)
    await kit.begin()
    await kit.stand(BEHIND_TABLE, [0, 0, 0])

    await kit.dragToFlaw("tea", "lamp")
    expect(kit.lens.state.isBroken("tea"), "wrong flaw does not break").toBe(false)
    expect(kit.isHome("tea"), "the card floats back").toBe(true)

    await kit.dragToFlaw("tea", "tea")
    expect(kit.lens.state.isBroken("tea"), "right flaw breaks").toBe(true)
    expect(kit.lens.cardObject("tea").enabled, "the broken card is gone").toBe(false)
  }
}
