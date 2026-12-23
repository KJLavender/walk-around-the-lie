## Inspiration

Snap's design guide for SPECS asks a simple question: would this be just as good on a phone? I wanted an idea where the answer is clearly no. So the clues in this game are on the backs of things and under things. You have to walk there and crouch to find them.

## What it does

A lamp and a cup of tea stand on a table, with a window to the right. A sentence floats by each of them:

- "I read by this lamp all evening."
- "I just made this tea."
- "That window was shut all night."

From the front they all sound true. Walk behind the table or crouch under the window and you see what is wrong. Grab the sentence, drop it on the evidence, and the lie shatters. Drop it in the wrong place and it floats back.

A sentence only breaks if you can see the evidence from where you stand, so guessing from the front does not work. The window starts out of view on purpose. Once both lies on the table are broken, a chime from that side and a small arrow lead you there.

It is for anyone who likes short detective puzzles and has a bit of floor to walk on.

## How I built it

I planned the Lens with the Devpost Learn skill pack (`plan-lens`), which turned my answers into `devpost/design-brief.md`. I then built it in Lens Studio with a coding agent, the CLAD plugin and the Lens Studio MCP.

- The props are drawn from code at real size, so there are no 3D model files.
- InteractionKit handles grabbing, dragging and pressing.
- A small geometry check decides whether the evidence can be seen from the player's head position.
- Five LEAF tests play the game inside the preview, one for each goal in the brief.

The project started from Lens Studio's Base Template and uses Snap's InteractionKit, UIKit, Motion, Icons and LEAF packages. The puzzle, scripts, shapes and sounds were made for this project during the submission period.

## Challenges

- **The view is narrow.** SPECS shows an area about 32 degrees wide. In an early version the two cards on the table were cut off at the start, so I moved everything closer together.
- **The window card was too far from the evidence.** Once you crouched, the card and the water on the floor did not fit in one view. Now the card sinks as you crouch.
- **The tests failed when the game was right.** Head tracking kept pulling the test camera back to the start, so correct drops were judged from the front and did not count. Turning tracking off during the tests fixed it.

## What I learned

TODO: write this after playing the game.

## What's not proven yet

I only ran this in Lens Studio's preview, not on real glasses. Comfort, hand tracking and how easy the text is to read on the display are still open questions.
