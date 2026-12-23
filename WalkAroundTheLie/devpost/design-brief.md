---
status: draft
---

# Design brief: Walk Around the Lie

## The one spatial moment
You walk around a small table, look behind a lamp that was "on all evening", and see that its plug is not in the socket. You grab the sentence floating above the lamp, drop it on the plug, and it shatters.

## Why it belongs on glasses
- Uses: draws in the world; leaves your body free.
- Why it's better than the phone or laptop version: the clues are on the backs of things and under things. You have to walk there and crouch. On a phone or laptop you would only drag a camera around.

## Product or overlay
- Type: product. The virtual room is the experience.
- What the real version would sense: nothing.
- Stand-in for the preview: none needed.

## Where things live
- Where the user is looking during the main task: at a small table in front of them, then at a window to the right.
- Table: centre 110 cm ahead of the start position, 45 cm below eye level, 70 x 40 cm.
- Lamp: left side of the table. A fat ceramic body hides a power strip and an unplugged plug behind it.
- Cup of tea: right side of the table. A tea bag in a sealed green wrapper leans against the back of the cup.
- Window: 130 cm away, 70 degrees to the right, outside the first view. A window bench with a deep front board hides a puddle on the floor until you crouch.
- Testimony cards: 22 x 9 cm, one above each thing, turning to face the user. The window card sinks as the user crouches so it can be dragged to the floor.

| Testimony | From the front | From behind or below |
|---|---|---|
| I read by this lamp all evening. | A table lamp | The plug is not in the socket |
| I just made this tea. | A cup of tea | The tea bag is still sealed |
| That window was shut all night. | A closed window | Rain water on the floor |

## Hands and input
- Take a testimony: pinch and grab the card.
- Accuse: drag it onto the flaw and let go. It counts only if the flaw can be seen from where you stand.
- Play again: pinch the button on the end screen.
- Voice: none.

## When things show
- Lamp card and tea card: from the start, until broken.
- Window card: always by the window, so it comes into view only when the user turns.
- Arrow and chime: after both table lies are broken, until the user looks at the window. The arrow sits at the edge of view; the chime comes from the window.
- End screen: after all three are broken, in front of wherever the user is looking.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. At the start you see the lamp, the cup and two testimony cards.
2. From the front you cannot see the plug or the tea bag. Walking around the table shows them. The puddle shows only when crouching.
3. A testimony dropped on its own flaw shatters. Dropped anywhere else it floats back.
4. After the two table lies are broken, a sound and an arrow point to the window.
5. After all three are broken an end screen shows, and you can play again.

## Out of scope
- Recognizing real furniture or rooms.
- More than one case, scoring, timers, voice.

## Risks and open questions
- Only tested in the preview. Comfort, real hand tracking and how readable the text is on the glasses are unknown.
- The virtual window bench and table may overlap real furniture.
- Walking and crouching take floor space.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use InteractionKit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Keep text light and readable.
- Scripts and LEAF scenarios already exist in Assets/. Change them rather than writing new ones.
- Don't record, identify, or follow people.

## After the build: judge it
1. Ask which LEAF tests passed and which done criteria have no test.
2. Walk around it in Interactive Preview (WASD to move, Q and E down and up, right-drag to look).
3. Note what the preview proves ("logic proven") and what only real glasses could tell ("feel unproven").
