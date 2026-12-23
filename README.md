# Walk Around the Lie

**English** | [繁體中文](README.zh-TW.md)

A short detective puzzle for Snap SPECS, a pair of AR glasses (glasses that draw things into the room around you). Three statements float over a lamp, a cup of tea and a window. From the front they look true. Walk behind the table or crouch to find what is wrong, grab the statement and drop it on the evidence.

A Lens is the name for an app on these glasses. Lens Studio is the editor used to make one, and its preview shows a simulated room on your computer, so no glasses are needed.

## Status

The whole case can be played through in the Lens Studio 5.26 preview.

What has been checked:

- The project compiles, and the five automated tests pass in the preview. They use LEAF, Snap's tool for running tests inside a Lens. They cover the start, the hidden flaws, right and wrong drops, the arrow to the window, and the end screen with replay.
- Screenshots from four places (the start, behind the table, standing and crouching at the window) show the flaws only where they should show.
- The sizes, positions and rules also have checks that run without Lens Studio.

What has not been checked: how dragging feels with a real mouse or hand, how the sounds come across, and anything on real glasses.

## Set it up

1. Install Lens Studio 5.25 or newer and [Git LFS](https://git-lfs.com) (Git's add-on for large files; the packages in this repo use it).
2. Clone the repo and open `WalkAroundTheLie/WalkAroundTheLie.esproj`.
3. In the Preview panel, set the device to **SPECS 27** and pick a room under **Interactive Previews**. Move with WASD, go down and up with Q and E, look around by dragging with the right mouse button. A click is a pinch.

To run the tests, open the LEAF panel in Lens Studio and run the five scenarios.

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
devpost/                              design brief made with the plan-lens skill, video script, submission text
WalkAroundTheLie/                     the Lens Studio project
  Assets/Scripts/CaseData.ts          sizes, positions, the three statements
  Assets/Scripts/Sight.ts             can a spot be seen from where you stand?
  Assets/Scripts/CaseLogic.ts         the rules
  Assets/Scripts/Shapes.ts            builds the props from code
  Assets/Scripts/RoomEvidenceMain.ts  cards, dragging, sounds, arrow, end screen
  Assets/Tests/                       one LEAF test per goal in the design brief
  Assets/Audio/                       sounds made by tools/make-sfx.mjs
  Packages/                           Snap's packages (MIT, see Packages-LICENSE.md)
tools/                                checks, scene pictures, the sound generator
```
