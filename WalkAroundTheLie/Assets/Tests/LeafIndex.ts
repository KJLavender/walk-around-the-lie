import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"

import {C1StartScenario} from "./C1StartScenario"
import {C2HiddenScenario} from "./C2HiddenScenario"
import {C3DropScenario} from "./C3DropScenario"
import {C4HintScenario} from "./C4HintScenario"
import {C5EndScenario} from "./C5EndScenario"

/** One scenario per done criterion in devpost/design-brief.md. */
@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "c1-start", typename: C1StartScenario.getTypeName()},
    {id: "c2-hidden-from-front", typename: C2HiddenScenario.getTypeName()},
    {id: "c3-right-and-wrong-drop", typename: C3DropScenario.getTypeName()},
    {id: "c4-window-hint", typename: C4HintScenario.getTypeName()},
    {id: "c5-end-and-replay", typename: C5EndScenario.getTypeName()},
  ]
}
