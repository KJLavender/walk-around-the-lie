/**
 * Walk Around the Lie: three testimonies float over three things. Each thing
 * looks right from the front. Walk behind it or crouch to find what is wrong,
 * then grab the testimony and drop it on the flaw.
 *
 * Put this script on one SceneObject at the scene root and give it an unlit
 * material. InteractionKit must be in the scene.
 */
import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractableManipulation} from "InteractionKit.lspkg/Components/Interaction/InteractableManipulation/InteractableManipulation"
import WorldCameraFinderProvider from "InteractionKit.lspkg/Providers/CameraProvider/WorldCameraFinderProvider"

import {CLAIMS, FRAMES, SOLIDS, START_EYE} from "./CaseData"
import type {Claim, ClaimId, V3} from "./CaseData"
import {cardRest, CaseState, END_DISTANCE, END_SIZE, endScreenDistance} from "./CaseLogic"
import type {DropResult} from "./CaseLogic"
import {arrow, box, cylinder, group, label, paintBox} from "./Shapes"

const CARD_SIZE = new vec3(22, 9, 0.8)
const CARD_COLOR = new vec3(0.13, 0.22, 0.5)
/** While a hand points at the card or holds it. */
const CARD_LIT_COLOR = new vec3(0.24, 0.42, 0.95)
const TEXT_COLOR = new vec3(1, 0.98, 0.9)
const HINT_COLOR = new vec3(1, 0.85, 0.2)
const BUTTON_LIT_COLOR = new vec3(1, 1, 0.65)
/** Start position to table centre, along the floor. */
const TABLE_DISTANCE = START_EYE[2]
const RETURN_SECONDS = 0.6
const SHARD_SECONDS = 0.9
const CHIME_EVERY_SECONDS = 6

interface Card {
  claim: Claim
  object: SceneObject
  back: SceneObject
  home: vec3
  interactable: Interactable
  manipulation: InteractableManipulation
  held: boolean
  aimedAt: boolean
  lit: boolean
  returnFrom: vec3 | null
  returnTime: number
}

interface Shard {
  object: SceneObject
  velocity: vec3
  age: number
}

const toVec3 = (p: V3): vec3 => new vec3(p[0], p[1], p[2])

@component
export class RoomEvidenceMain extends BaseScriptComponent {
  @input
  @hint("Any unlit material with a base color")
  material: Material

  readonly state = new CaseState()

  private cards: Card[] = []
  private shards: Shard[] = []
  private windowRoot: SceneObject
  private hintArrow: SceneObject
  private endPanel: SceneObject
  private replayButton: Interactable
  private replayBack: SceneObject
  private shatterAudio: AudioComponent
  private returnAudio: AudioComponent
  private closedAudio: AudioComponent
  private chimeAudio: AudioComponent
  private chimeTimer = 0
  private windowSeen = false

  onAwake(): void {
    this.buildProps()
    this.buildCards()
    this.buildHint()
    this.buildEndPanel()
    this.buildAudio()

    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("LateUpdateEvent").bind(() => this.tick(getDeltaTime()))
  }

  private onStart(): void {
    for (const card of this.cards) {
      card.manipulation.setCanRotate(false)
      card.manipulation.setCanScale(false)
      card.manipulation.onManipulationStart.add(() => {
        card.held = true
        card.returnFrom = null
      })
      card.manipulation.onManipulationEnd.add(() => this.release(card))
      card.interactable.onHoverEnter.add(() => {
        card.aimedAt = true
      })
      card.interactable.onHoverExit.add(() => {
        card.aimedAt = false
      })
    }
    this.replayButton.onTriggerEnd.add(() => this.restart())
    this.replayButton.onHoverEnter.add(() => paintBox(this.replayBack, BUTTON_LIT_COLOR))
    this.replayButton.onHoverExit.add(() => paintBox(this.replayBack, HINT_COLOR))

    // Head tracking needs a moment before the camera pose means anything.
    this.placeInFront()
    const later = this.createEvent("DelayedCallbackEvent")
    later.bind(() => this.placeInFront())
    later.reset(0.5)
  }

  // ---------- public, used by the tests ----------

  cardObject(id: ClaimId): SceneObject {
    return this.card(id).object
  }

  /** Where the card floats right now, given where the player's head is. */
  cardHomeWorld(id: ClaimId): vec3 {
    return this.roomToWorld(this.resting(this.card(id), this.eyeInRoom()))
  }

  roomToWorld(p: vec3): vec3 {
    return this.getTransform().getWorldTransform().multiplyPoint(p)
  }

  worldToRoom(p: vec3): vec3 {
    return this.getTransform().getInvertedWorldTransform().multiplyPoint(p)
  }

  isLit(id: ClaimId): boolean {
    return this.card(id).lit
  }

  get hintShowing(): boolean {
    return this.hintArrow.enabled
  }

  get endShowing(): boolean {
    return this.endPanel.enabled
  }

  get replayInteractable(): Interactable {
    return this.replayButton
  }

  restart(): void {
    this.state.reset()
    const eye = this.eyeInRoom()
    for (const card of this.cards) {
      card.held = false
      card.returnFrom = null
      card.object.getTransform().setLocalPosition(this.resting(card, eye))
      card.object.enabled = true
    }
    for (const shard of this.shards) shard.object.destroy()
    this.shards = []
    this.windowSeen = false
    this.hintArrow.enabled = false
    this.endPanel.enabled = false
  }

  // ---------- building ----------

  private buildProps(): void {
    this.windowRoot = group(this.sceneObject, "WindowRoot", toVec3(FRAMES.window.origin))
    this.windowRoot
      .getTransform()
      .setLocalRotation(quat.angleAxis((FRAMES.window.yawDeg * Math.PI) / 180, vec3.up()))

    for (const s of SOLIDS) {
      const parent = s.frame === "window" ? this.windowRoot : this.sceneObject
      if (s.shape === "box") {
        box(parent, s.name, toVec3(s.center), toVec3(s.size), toVec3(s.color), this.material)
      } else {
        cylinder(parent, s.name, toVec3(s.center), s.size[0], s.size[1], toVec3(s.color), this.material)
      }
    }
    // Readable only from behind the cup.
    const sealed = label(this.sceneObject, "SealedLabel", new vec3(20, 2.5, -5.1), "SEALED", 1.3, new vec3(0.05, 0.2, 0.1))
    sealed.getSceneObject().getTransform().setLocalRotation(quat.angleAxis(Math.PI, vec3.up()))
  }

  private buildCards(): void {
    for (const claim of CLAIMS) {
      const parent = claim.frame === "window" ? this.windowRoot : this.sceneObject
      const holder = group(parent, `Card_${claim.id}`, toVec3(claim.cardHome))
      // Cards all live in room space so that dragging and returning use one frame.
      holder.setParentPreserveWorldTransform(this.sceneObject)

      const back = box(holder, `CardBack_${claim.id}`, vec3.zero(), CARD_SIZE, CARD_COLOR, this.material)
      label(holder, `CardText_${claim.id}`, new vec3(0, 0, CARD_SIZE.z / 2 + 0.2), claim.line, 1.8, TEXT_COLOR)

      const collider = holder.createComponent("Physics.ColliderComponent") as ColliderComponent
      const shape = Shape.createBoxShape()
      shape.size = new vec3(CARD_SIZE.x, CARD_SIZE.y, 3)
      collider.shape = shape

      this.cards.push({
        claim,
        object: holder,
        back,
        home: holder.getTransform().getLocalPosition(),
        interactable: holder.createComponent(Interactable.getTypeName()) as Interactable,
        manipulation: holder.createComponent(InteractableManipulation.getTypeName()) as InteractableManipulation,
        held: false,
        aimedAt: false,
        lit: false,
        returnFrom: null,
        returnTime: 0,
      })
    }
  }

  private buildHint(): void {
    this.hintArrow = arrow(this.sceneObject, "WindowArrow", 6, HINT_COLOR, this.material)
    this.hintArrow.enabled = false
  }

  private buildEndPanel(): void {
    this.endPanel = group(this.sceneObject, "EndPanel", vec3.zero())
    box(this.endPanel, "EndBack", vec3.zero(), new vec3(END_SIZE[0], END_SIZE[1], 0.8), CARD_COLOR, this.material)
    label(this.endPanel, "EndTitle", new vec3(0, 6, 0.7), "CASE CLOSED", 3, HINT_COLOR)
    label(this.endPanel, "EndText", new vec3(0, 1.5, 0.7), "All three were lies.", 1.8, TEXT_COLOR)

    const button = group(this.endPanel, "ReplayButton", new vec3(0, -5.5, 1.2))
    this.replayBack = box(button, "ReplayBack", vec3.zero(), new vec3(16, 6, 1), HINT_COLOR, this.material)
    label(button, "ReplayText", new vec3(0, 0, 0.8), "Play again", 2, new vec3(0.1, 0.1, 0.25))
    const collider = button.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = new vec3(16, 6, 3)
    collider.shape = shape
    this.replayButton = button.createComponent(Interactable.getTypeName()) as Interactable
    this.endPanel.enabled = false
  }

  private buildAudio(): void {
    const make = (name: string, parent: SceneObject, track: AudioTrackAsset): AudioComponent => {
      const holder = group(parent, name, vec3.zero())
      const audio = holder.createComponent("Component.AudioComponent") as AudioComponent
      audio.audioTrack = track
      return audio
    }
    this.shatterAudio = make("ShatterSound", this.sceneObject, requireAsset("../Audio/shatter.wav") as AudioTrackAsset)
    this.returnAudio = make("ReturnSound", this.sceneObject, requireAsset("../Audio/return.wav") as AudioTrackAsset)
    this.closedAudio = make("ClosedSound", this.sceneObject, requireAsset("../Audio/closed.wav") as AudioTrackAsset)
    // On the window, so that it is heard from that side.
    this.chimeAudio = make("ChimeSound", this.windowRoot, requireAsset("../Audio/chime.wav") as AudioTrackAsset)
    this.chimeAudio.getSceneObject().getTransform().setLocalPosition(new vec3(0, 40, 0))

    this.createEvent("OnStartEvent").bind(() => {
      for (const audio of [this.shatterAudio, this.returnAudio, this.closedAudio, this.chimeAudio]) {
        audio.playbackMode = Audio.PlaybackMode.LowLatency
      }
      // Sound with a direction needs a listener on the camera.
      const camera = this.head().getSceneObject()
      if (isNull(camera.getComponent("Component.AudioListenerComponent"))) {
        camera.createComponent("Component.AudioListenerComponent")
      }
      this.chimeAudio.spatialAudio.enabled = true
      this.chimeAudio.spatialAudio.positionEffect.enabled = true
    })
  }

  // ---------- running ----------

  private eyeInRoom(): vec3 {
    return this.worldToRoom(this.head().getWorldPosition())
  }

  private resting(card: Card, eye: vec3): vec3 {
    return toVec3(cardRest(card.claim.id, [eye.x, eye.y, eye.z]))
  }

  private head(): Transform {
    return WorldCameraFinderProvider.getInstance().getTransform()
  }

  /** Puts the table centre in front of the player and below their eyes. */
  private placeInFront(): void {
    const head = this.head()
    // A camera looks along -Z, so its transform's forward points back at the viewer.
    const back = head.forward
    const flat = new vec3(back.x, 0, back.z)
    const toViewer = flat.length > 0.001 ? flat.normalize() : vec3.forward()
    const eye = head.getWorldPosition()
    const table = eye.sub(toViewer.uniformScale(TABLE_DISTANCE)).sub(new vec3(0, START_EYE[1], 0))
    this.getTransform().setWorldPosition(table)
    this.getTransform().setWorldRotation(quat.angleAxis(Math.atan2(toViewer.x, toViewer.z), vec3.up()))
  }

  private card(id: ClaimId): Card {
    for (const c of this.cards) {
      if (c.claim.id === id) return c
    }
    throw new Error(`no card ${id}`)
  }

  private release(card: Card): void {
    if (!card.held) return
    card.held = false
    const at = card.object.getTransform().getLocalPosition()
    const eye = this.eyeInRoom()
    const result: DropResult = this.state.drop(card.claim.id, [at.x, at.y, at.z], [eye.x, eye.y, eye.z])
    print(`[Case] ${card.claim.id}: ${result}`)
    if (result === "break") {
      this.shatter(card)
      return
    }
    card.returnFrom = at
    card.returnTime = 0
    this.returnAudio.play(1)
  }

  private shatter(card: Card): void {
    const at = card.object.getTransform().getLocalPosition()
    const turn = card.object.getTransform().getLocalRotation()
    card.object.enabled = false
    const size = new vec3(CARD_SIZE.x / 4, CARD_SIZE.y / 2, CARD_SIZE.z)
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 2; row++) {
        const local = new vec3((col - 1.5) * size.x, (row - 0.5) * size.y, 0)
        const offset = turn.multiplyVec3(local)
        const shard = box(this.sceneObject, "Shard", at.add(offset), size, CARD_COLOR, this.material)
        shard.getTransform().setLocalRotation(turn)
        const spread = new vec3((Math.random() - 0.5) * 20, Math.random() * 25, (Math.random() - 0.5) * 20)
        this.shards.push({object: shard, velocity: offset.uniformScale(4).add(spread), age: 0})
      }
    }
    this.shatterAudio.play(1)
    if (this.state.closed) this.showEnd()
    else if (this.state.needsWindowHint) this.chimeTimer = 0.8
  }

  private showEnd(): void {
    const head = this.head()
    const eye = this.worldToRoom(head.getWorldPosition())
    const ahead = this.worldToRoom(head.getWorldPosition().sub(head.forward)).sub(eye).normalize()
    const distance = endScreenDistance([eye.x, eye.y, eye.z], [ahead.x, ahead.y, ahead.z])
    this.endPanel.getTransform().setLocalPosition(eye.add(ahead.uniformScale(distance)))
    this.endPanel.getTransform().setLocalScale(vec3.one().uniformScale(distance / END_DISTANCE))
    this.faceEye(this.endPanel.getTransform(), eye)
    this.endPanel.enabled = true
    this.closedAudio.play(1)
  }

  private faceEye(transform: Transform, eye: vec3): void {
    const d = eye.sub(transform.getLocalPosition())
    transform.setLocalRotation(quat.angleAxis(Math.atan2(d.x, d.z), vec3.up()))
  }

  private tick(dt: number): void {
    const eye = this.eyeInRoom()
    for (const card of this.cards) {
      const lit = card.held || card.aimedAt
      if (lit !== card.lit) {
        card.lit = lit
        paintBox(card.back, lit ? CARD_LIT_COLOR : CARD_COLOR)
      }
      if (card.held || !card.object.enabled) continue
      const t = card.object.getTransform()
      if (card.returnFrom) {
        card.returnTime += dt
        const k = Math.min(1, card.returnTime / RETURN_SECONDS)
        const eased = k * k * (3 - 2 * k)
        t.setLocalPosition(vec3.lerp(card.returnFrom, this.resting(card, eye), eased))
        if (k >= 1) card.returnFrom = null
      } else {
        t.setLocalPosition(vec3.lerp(t.getLocalPosition(), this.resting(card, eye), 1 - Math.exp(-6 * dt)))
      }
      this.faceEye(t, eye)
    }
    this.tickShards(dt)
    this.tickHint(dt)
  }

  private tickShards(dt: number): void {
    const alive: Shard[] = []
    for (const shard of this.shards) {
      shard.age += dt
      if (shard.age >= SHARD_SECONDS) {
        shard.object.destroy()
        continue
      }
      shard.velocity = shard.velocity.add(new vec3(0, -90 * dt, 0))
      const t = shard.object.getTransform()
      t.setLocalPosition(t.getLocalPosition().add(shard.velocity.uniformScale(dt)))
      t.setLocalScale(vec3.one().uniformScale(1 - shard.age / SHARD_SECONDS))
      alive.push(shard)
    }
    this.shards = alive
  }

  /** An arrow at the edge of view, and a repeating chime, until the window has been looked at once. */
  private tickHint(dt: number): void {
    if (!this.state.needsWindowHint || this.windowSeen) {
      this.hintArrow.enabled = false
      return
    }
    const head = this.head()
    const target = this.roomToWorld(this.card("window").home)
    const seen = head.getInvertedWorldTransform().multiplyPoint(target)
    const angle = (Math.atan2(seen.x, -seen.z) * 180) / Math.PI
    this.windowSeen = Math.abs(angle) <= 15
    this.hintArrow.enabled = !this.windowSeen
    if (this.windowSeen) return

    this.chimeTimer -= dt
    if (this.chimeTimer <= 0) {
      this.chimeAudio.play(1)
      this.chimeTimer = CHIME_EVERY_SECONDS
    }

    const side = angle >= 0 ? 1 : -1
    const world = head
      .getWorldPosition()
      .sub(head.forward.uniformScale(80))
      .add(head.right.uniformScale(side * 17))
    const t = this.hintArrow.getTransform()
    t.setWorldPosition(world)
    const facing = head.getWorldRotation()
    t.setWorldRotation(side > 0 ? facing : facing.multiply(quat.angleAxis(Math.PI, vec3.forward())))
  }
}
