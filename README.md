# AI Polygraph: Truth or Lie

A stage demo for the talk *"Truth or Lie? Building an AI Lie Detector in 20 Minutes"*.
A laptop's webcam and mic become a "lie detector": a 478-point face mesh, 52 facial-muscle
scores, blinks, gaze, vocal pitch and hesitation, a spoken question, and a spoken verdict from
a real language model.

It runs in the browser with no backend and no build step:
- Face tracking: MediaPipe Face Landmarker (WebAssembly + GPU), fully on-device
- Pitch: Web Audio + autocorrelation, on-device
- Speech in and out: the Web Speech API (`SpeechRecognition` is a cloud service in Chrome)
- The verdict: `verdict.js` sends a case file (the question, the answer and about twenty
  measurements) to Claude and gets a structured verdict back. The prompt is in the same file
- If the model can't be reached, `rules.js` (the hand-written rules from the first version)
  rules instead, and the screen says so

## Running it

Camera and mic need a secure context, so serve the folder (always on the same port, because
Chrome stores permissions and the API key per origin):

```bash
cd AI_Poland
python3 -m http.server 8080
```

Open **http://localhost:8080** in Chrome. The judge needs an Anthropic API key, kept in the
browser and never in a file. Set it once in the DevTools console, then reload:

```js
localStorage.setItem('ANTHROPIC_API_KEY', 'sk-ant-…')
```

Click **ACTIVATE** and allow the camera and mic. The JUDGE badge in the top bar turns
`ONLINE` when a sound-check case has been judged. Without a key the demo still runs on the
local rules.

The key is sent straight from the browser, which is fine for a demo on your own laptop. For
anything public, put the call behind your own server.

## Driving it

| Key | Does |
|---|---|
| → / Space / PageDown | next step (calibrate → ask → verdict → ask…); a presenter clicker works |
| C | calibrate a new subject (control question, ~6 s; resets the scoreboard) |
| Q | ask the next question: the machine speaks, then listens |
| V | verdict (ends the answer if needed) |
| T / L | the subject's card said TRUTH / LIE → scores the machine |
| E | the case file: what the judge was sent, and what it sent back |
| R | hot-reload `verdict.js` (camera, mic and baseline untouched) |
| J | re-check that the judge is reachable |
| 0–9 | choose the next question |
| Esc | hide the verdict or the case file |
| Shift+F | simulate anomalies if tracking fails (the HUD shows SIMULATED) |

The questions are in `questions.js`.

## Talk files

- `talk-walkthrough.md`: the script and runbook
- `slide-deck-notes.md`: slide copy and design
- `slides/index.html`: the deck (open from Finder, **F** = full screen). `slides/cards.html`: printable TRUTH/LIE cards
- `stage.mjs`: `node stage.mjs start` strips the two live-coded lines, and `node stage.mjs final` restores them

## Honest limits

This is not a lie detector, and no camera-and-microphone system is. Every signal it reads
(blinks, gaze, pitch, hesitation, a smile) measures stress, not deception. A capable model
judging those signals gives a more fluent verdict, not a more accurate one. That's the point
of the talk.
