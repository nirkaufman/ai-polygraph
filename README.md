# AI Polygraph: Truth or Lie

A stage demo for the talk *"Truth or Lie? Building an AI Lie Detector in 25 Minutes"*.
A laptop's webcam and mic become a "lie detector": a 478-point face mesh, 52 facial-muscle
scores, blinks, gaze, vocal pitch and hesitation, a spoken question, and a spoken verdict.

It runs in the browser with no backend, no build step and no API key:
- Face tracking: MediaPipe Face Landmarker (WebAssembly + GPU), fully on-device
- Pitch: Web Audio + autocorrelation, on-device
- Speech in and out: the Web Speech API (`SpeechRecognition` is a cloud service in Chrome; the rest is local)
- The verdict: `verdict.js`, a deliberately transparent set of hand-picked rules. That's the
  talk's twist

## Running it

Camera and mic need a secure context, so serve the folder (always on the same port, because
Chrome remembers permissions per origin):

```bash
cd AI_Poland
python3 -m http.server 8080
```

Open **http://localhost:8080** in Chrome, click **ACTIVATE**, and allow the camera and mic.

## Driving it

| Key | Does |
|---|---|
| → / Space / PageDown | next step (calibrate → ask → verdict → ask…); a presenter clicker works |
| C | calibrate a new subject (control question, ~6 s; resets the scoreboard) |
| Q | ask the next question: the machine speaks, then listens |
| V | verdict (cuts the answer short if needed) |
| T / L | the subject's card said TRUTH / LIE → scores the machine |
| R | hot-reload `verdict.js` (camera, mic and baseline untouched) |
| 0–4 | choose the next question |
| Esc | hide the verdict |
| Shift+F | simulate anomalies if tracking fails (the HUD shows SIMULATED) |

## Talk files

- `talk-walkthrough.md`: the script and runbook
- `slide-deck-notes.md`: slide copy and design
- `slides/index.html`: the deck (open from Finder, **F** = full screen). `slides/cards.html`: printable TRUTH/LIE cards
- `stage.mjs`: `node stage.mjs start` strips the two live-coded lines, and `node stage.mjs final` restores them

## Honest limits

This is not a lie detector, and no camera-and-microphone system is. Every signal it reads
(blinks, gaze, pitch, hesitation, a smile) measures stress, not deception. That's the point of the talk.
