import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"

import {CaseKit} from "./CaseKit"
import {cardHomeInRoom} from "../Scripts/Sight"

/**
 * Done criterion 4: after the two table lies, an arrow points to the window and
 * goes away for good once the player looks there. The chime has to be checked by ear.
 */
@component
export class C4HintScenario extends Scenario {
  async run(): Promise<void> {
    const kit = new CaseKit()
    await kit.begin()
    await kit.solveTable()
    await kit.stand([0, 45, 110], [0, 0, 0])
    expect(kit.lens.hintShowing, "arrow shows while the window is out of view").toBe(true)
    await kit.stand([0, 45, 110], cardHomeInRoom("window"))
    expect(kit.lens.hintShowing, "arrow goes away when looking at the window").toBe(false)
    await kit.stand([0, 45, 110], [0, 0, 0])
    expect(kit.lens.hintShowing, "arrow stays away after looking back").toBe(false)
  }
}
