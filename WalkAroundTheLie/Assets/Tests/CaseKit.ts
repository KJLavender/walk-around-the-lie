/** Shared helpers for the LEAF scenarios: move the preview head and drag cards by hand. */
import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {TargetingMode} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import WorldCameraFinderProvider from "InteractionKit.lspkg/Providers/CameraProvider/WorldCameraFinderProvider"
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"

import {EYE_HEIGHT, FLOOR_Y, FRAMES, START_EYE} from "../Scripts/CaseData"
import type {ClaimId, V3} from "../Scripts/CaseData"
import {RoomEvidenceMain} from "../Scripts/RoomEvidenceMain"
import {flawInRoom, toRoom} from "../Scripts/Sight"

/** Head positions in room coordinates. */
export const AT_START: V3 = START_EYE
export const BEHIND_TABLE: V3 = [-5, 45, -90]
export const CROUCH_AT_WINDOW: V3 = toRoom(FRAMES.window, [0, FLOOR_Y + 40, 90])
export const STAND_AT_WINDOW: V3 = toRoom(FRAMES.window, [0, FLOOR_Y + EYE_HEIGHT, 90])

const CARRY_FRAMES = 30

class HandInteractor extends DefaultLeafInteractor {
  constructor() {
    super("CaseHandInteractor")
    // Fail with a named event instead of waiting forever.
    this.eventTimeoutMs = 5000
  }

  /**
   * Take the hand off `target`. When letting go switched the target off (a card
   * that broke, the replay button), its hover-exit event has already been sent,
   * so waiting for it would never end.
   */
  private async leave(target: Interactable): Promise<void> {
    this.stopSelecting()
    await nextFrame()
    await nextFrame()
    this.overrideDragVector = undefined
    this.resetStartEndPoint()
    if (target.getSceneObject().isEnabledInHierarchy) {
      await this.exitHover()
    } else {
      this.overrideInteractable = undefined
      await nextFrame()
    }
  }

  async press(target: Interactable): Promise<void> {
    await this.enterHover(target)
    await nextFrame()
    this.startSelecting()
    await nextFrame()
    await nextFrame()
    await this.leave(target)
  }

  /** Point at `target`, run `check`, point away. */
  async pointAt(target: Interactable, check: () => void): Promise<void> {
    await this.enterHover(target)
    await nextFrame()
    await nextFrame()
    try {
      check()
    } finally {
      await this.exitHover()
    }
    await nextFrame()
    await nextFrame()
  }

  /** Grab `target` directly, carry its object to `goal` (world), let go. */
  async carry(target: Interactable, goal: vec3): Promise<void> {
    const moved = target.getSceneObject().getTransform()
    const mode = this.targetingMode
    this.targetingMode = TargetingMode.Direct
    try {
      await this.enterHover(target)
      await nextFrame()
      this.startSelecting()
      await nextFrame()
      await nextFrame()
      const step = goal.sub(moved.getWorldPosition()).uniformScale(1 / CARRY_FRAMES)
      for (let i = 0; i < CARRY_FRAMES; i++) {
        this.startPoint = this.startPoint.add(step)
        this.endPoint = this.endPoint.add(step)
        this.overrideDragVector = step
        await nextFrame()
      }
      this.overrideDragVector = vec3.zero()
      // InteractionKit smooths the motion, so give the object time to arrive.
      await sleep(500)
    } finally {
      await this.leave(target)
      this.targetingMode = mode
    }
  }
}

export class CaseKit {
  readonly lens: RoomEvidenceMain
  private hand = new HandInteractor()

  constructor() {
    const root = findSceneObjectByName("RoomEvidence")
    if (!root) throw new Error('scene object "RoomEvidence" not found')
    this.lens = root.getComponent(RoomEvidenceMain.getTypeName()) as RoomEvidenceMain
    if (!this.lens) throw new Error("RoomEvidenceMain is not on the RoomEvidence object")
    // Head tracking would pull the camera back to the start before a card is let
    // go. LEAF reloads the Lens for the next scenario, which turns it on again.
    const camera = WorldCameraFinderProvider.getInstance().getTransform().getSceneObject()
    const tracking = camera.getComponent("Component.DeviceTracking") as DeviceTracking
    if (!isNull(tracking)) tracking.enabled = false
  }

  /** A fresh case with the head at the start position, looking at the table. */
  async begin(): Promise<void> {
    await sleep(1000)
    this.lens.restart()
    await this.stand(AT_START, [0, 0, 0])
  }

  async stand(eye: V3, lookAt: V3): Promise<void> {
    const camera = WorldCameraFinderProvider.getInstance().getTransform()
    const from = this.lens.roomToWorld(new vec3(eye[0], eye[1], eye[2]))
    const to = this.lens.roomToWorld(new vec3(lookAt[0], lookAt[1], lookAt[2]))
    camera.setWorldPosition(from)
    camera.setWorldRotation(quat.lookAt(from.sub(to).normalize(), vec3.up()))
    await sleep(300)
    const eyeNow = this.lens.worldToRoom(camera.getWorldPosition())
    if (eyeNow.distance(new vec3(eye[0], eye[1], eye[2])) > 1) throw new Error(`the head did not stay in place: ${eyeNow}`)
  }

  async pointAtCard(id: ClaimId, check: () => void): Promise<void> {
    await this.hand.pointAt(this.lens.cardObject(id).getComponent(Interactable.getTypeName()) as Interactable, check)
  }

  /** Drag card `id` onto the flaw of claim `onto`. */
  async dragToFlaw(id: ClaimId, onto: ClaimId): Promise<void> {
    const flaw = flawInRoom(onto)
    const object = this.lens.cardObject(id)
    const target = object.getComponent(Interactable.getTypeName()) as Interactable
    await this.hand.carry(target, this.lens.roomToWorld(new vec3(flaw[0], flaw[1], flaw[2])))
    await sleep(1200)
  }

  async press(target: Interactable): Promise<void> {
    await this.hand.press(target)
    await sleep(300)
  }

  isHome(id: ClaimId): boolean {
    const now = this.lens.cardObject(id).getTransform().getWorldPosition()
    return now.distance(this.lens.cardHomeWorld(id)) < 1
  }

  /** Break the two lies on the table, from behind it. */
  async solveTable(): Promise<void> {
    await this.stand(BEHIND_TABLE, [0, 0, 0])
    await this.dragToFlaw("lamp", "lamp")
    await this.dragToFlaw("tea", "tea")
  }

  async solveWindow(): Promise<void> {
    await this.stand(CROUCH_AT_WINDOW, flawInRoom("window"))
    await this.dragToFlaw("window", "window")
  }
}
