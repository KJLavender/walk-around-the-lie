---
status: approved
---

# Design brief: Walk Around the Lie

<!-- Filled in by plan-lens from the learner's interview. (default) marks a value the learner didn't choose. (from current build) marks a value taken from the version already built, not from the interview. -->

## The one spatial moment
You walk around behind a lamp and find that its plug is not plugged in. You take the card that says "I read by this lamp all evening.", drop it on the plug, and watch it shatter.

It is a small deduction game: a lamp and a cup of tea on a table, a window beside it, and one sentence of testimony floating by each. From the front every sentence sounds reasonable. The flaw shows only from behind or from low down.

## Why it belongs on glasses
- Uses: draws in the world; leaves your body free.
- Why it's better than the phone or laptop version: the clues are on the backs of things and under things. You have to really walk there and crouch to see them. A phone or computer only turns the picture, and you don't get that feeling.

## Product or overlay
- Type: product. The virtual things are the experience.
- What the real version would sense: nothing.
- Stand-in for the preview: none needed.

## Where things live
- Where the user is looking during the main task: standing directly in front of the table, looking at the lamp and the cup, then at the window to the right.
- Table: centre 110 cm from the start position, top 45 cm below eye level, 70 x 40 cm.
- Lamp: left side of the table. The plug and socket are directly behind it.
- Cup of tea: right side of the table. An unopened tea bag leans against the back of the cup.
- Window: about 70 degrees to the right, 130 cm away, not visible until the user turns their head. Water lies on the floor below it, hidden by a board under the sill until the user crouches.
- Testimony cards: one floating above its own thing, always facing the user, 22 x 9 cm (from current build). The window card sinks as the user crouches, so it can be dragged to the floor (from current build).

| Testimony | From the front | The flaw |
|---|---|---|
| "I read by this lamp all evening." | A desk lamp | The plug is not in the socket |
| "I just made this tea." (from current build) | A cup of tea | The tea bag is still unopened |
| "That window was shut all night." (from current build) | A closed window | Water on the floor |

## Hands and input
- Take a testimony: pinch the card.
- Accuse: drag it onto the flaw and release.
- A hit: within 12 cm of the flaw, and only from a position where the flaw can be seen. Guessing from the front does not break the card. A release within 5 degrees of the flaw on screen also counts, because a mouse drag cannot set depth precisely (from current build).
- Hit feedback: the card breaks into pieces that fall, with a shattering sound.
- Miss feedback: the card floats back to its place with a different, softer sound. The user can try again.
- Replay: pinch one big button on the end screen.
- Targets are big and highlight when aimed at. (default)
- Voice: none.

## When things show
- Lamp card and tea card: from the start; gone once broken.
- Window card: always by the window, so it comes into view only when the user turns.
- Window hint: nothing at first, so the user can focus on the table. After both table sentences are broken, a sound comes from the window every 6 seconds and a small arrow at the edge of view points to it. Both stop once the user turns and sees the window.
- End screen: after all three are broken, in the direction the user is looking. Text: "CASE CLOSED / All three were lies." with a "Play again" button (from current build). Pressing it removes the screen and everything starts over.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. At the start you see the lamp, the cup and two testimony cards, and no flaw.
2. From the front you cannot see the plug or the tea bag; walking behind the table shows them. The water below the window shows only when crouching.
3. A testimony dropped on its own flaw shatters. Dropped in the wrong place it floats back. Dropped from the front it does not break, even if the position is right.
4. After both table sentences are broken, a sound and an arrow point to the window, and they stop once the user sees the window.
5. After all three are broken the end screen shows, and pressing replay starts over from the beginning.

## Out of scope
- Recognizing real objects or rooms. (default)
- Voice. More cases, scoring or timers. (default for the last three)

## Risks and open questions
- Only the preview is available. Comfort, real hand tracking and text readability on the glasses are unknown.
- The virtual table and window may overlap real furniture.
- Walking around the table and crouching need clear floor space.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.
- A version is already built: scripts and LEAF scenarios exist in Assets/. Compare them with this brief and change them rather than writing new ones.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 2 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
