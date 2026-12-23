# Walk Around the Lie

**English** | [繁體中文](README.zh-TW.md)

A short detective puzzle for Snap SPECS, a pair of AR glasses (glasses that draw things into the room around you). Three statements float over a lamp, a cup of tea and a window. From the front they look true. Walk behind the table or crouch to find what is wrong, grab the statement and drop it on the evidence.

A Lens is the name for an app on these glasses. Lens Studio is the editor used to make one, and its preview shows a simulated room on your computer, so no glasses are needed.

## Status

The scripts, sounds and tests are written. They have **not been run in Lens Studio yet**.

What has been checked, on a plain computer:

- The sizes and positions put the flaws out of sight from the front and in sight from behind or from a crouch.
- The rules: which drop counts, when the arrow appears, when the case closes, replay.
- The code type-checks against Snap's published source of InteractionKit and LEAF (LEAF is Snap's tool for automated tests inside the preview). Lens Studio's own built-in types are not public, so that part is still unchecked.

What has not been checked: whether the project compiles in Lens Studio, how it looks, how dragging feels, the sounds in place, and the LEAF tests.

## Set it up

1. Install the latest Lens Studio (5.25 or newer, because the package names in the code changed in that version) and sign in.
2. On the Home screen set **I'm Building For** to **SPECS** and pick **Base Template**. Save it somewhere else, close Lens Studio, copy the contents into `WalkAroundTheLie/`, and open the project from there. Do not delete the existing `Assets` and `devpost` folders.
3. In the Asset Library, make sure `InteractionKit` and `Leaf` are installed.
4. Add an empty object at the scene root named `RoomEvidence`. Add the script `Assets/Scripts/RoomEvidenceMain.ts` to it and give its `material` field any unlit material.
5. For the tests, add another object named `LeafIndex` with `Assets/Tests/LeafIndex.ts`.
6. In the Preview panel, set the device to **SPECS 27** and pick a room under **Interactive Previews**. Move with WASD, go down and up with Q and E, look around by dragging with the right mouse button. A click is a pinch.

Steps 4 and 5 can also be done by an AI coding agent through CLAD, Snap's plugin for connecting such agents to Lens Studio. See [Snap's setup guide](https://developers.specs.com/docs/clad).

If the floor in the preview is not about 150 cm below your starting eye height, change `EYE_HEIGHT` in `CaseData.ts`.

## Run the checks without Lens Studio

Needs Node 24 or newer. Nothing to install.

```
node --test tools/*.test.mjs
node tools/make-sfx.mjs       # rebuilds the four sound files
node tools/render-views.mjs   # draws the scene from four places into preview/
```

## Files

```
WalkAroundTheLie/
  Assets/Scripts/CaseData.ts          sizes, positions, the three statements
  Assets/Scripts/Sight.ts             can a spot be seen from where you stand?
  Assets/Scripts/CaseLogic.ts         the rules
  Assets/Scripts/Shapes.ts            builds the props from code
  Assets/Scripts/RoomEvidenceMain.ts  cards, dragging, sounds, arrow, end screen
  Assets/Tests/                       one LEAF test per goal in the design brief
  Assets/Audio/                       sounds made by tools/make-sfx.mjs
  devpost/                            design brief, video script, submission text
tools/                                checks, scene pictures, the sound generator
```
