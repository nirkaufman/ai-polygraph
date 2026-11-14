# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"AI Polygraph: Truth or Lie", the stage demo for the talk *"Truth or Lie? Building an AI Lie
Detector in 20 Minutes"* (AI Poland 2026). It uses a laptop's webcam and mic as a lie detector:
a face mesh, blendshapes, blinks, gaze, vocal pitch and hesitation, a spoken question, and a
spoken verdict from a real language model. Plain HTML/CSS/JS as native ES modules: no backend,
no build step.

The talk shows three technologies (face detection, voice recognition, AI as a judge) and its
message is about the third: a judge is only as good as its evidence and its law.

**Talk prep:** start with `SESSION-CONTEXT.md` (decisions, state, what's verified). The script and
runbook is `talk-walkthrough.md`, and the slide copy is `slide-deck-notes.md`. The deck is `slides/`.

## Running / testing

No package.json, build or test suite. Serve over HTTP on a **fixed port** (camera/mic need a
secure context, and Chrome stores permissions and the API key per origin), and open it in Chrome:

```bash
python3 -m http.server 8080   # http://localhost:8080
```

The judge reads its key from `localStorage.ANTHROPIC_API_KEY` for that origin (set once in the
DevTools console). Without a key, the app still runs on `rules.js` and says so.

Sanity-check a module after editing:

```bash
node --input-type=module --check < app.js
```

`estimatePitch()` in `audio.js` and `judge()` in `rules.js` are pure and can be imported in Node.
`verdict.js` imports the SDK from an https URL, so it only loads in a browser. The camera/mic/speech
flow needs a browser too. Headless Chrome works with `--use-fake-ui-for-media-stream
--use-fake-device-for-media-stream --use-file-for-fake-video-capture=<face.mjpeg>`. To test without
a key or without spending, intercept `https://api.anthropic.com/*` over the DevTools protocol
(`Fetch.enable`) and answer with a canned Messages response; stub `SpeechRecognition` and
`speechSynthesis.speak` the same way. Chrome's fake *audio* is not a voice, so inject a synthetic
`getUserMedia` audio stream to test pitch.

## Stage state (live coding)

The talk live-codes two lines:
1. `vision.js` `OPTIONS`: `outputFaceBlendshapes: true,` (turns on 52 blendshape scores; needs a page reload)
2. `verdict.js` `LAW`: the "duping delight" sentence in the prompt (picked up with the **R** key, no reload)

```bash
node stage.mjs start   # replace both with TODO comments (on-stage starting point)
node stage.mjs final   # restore them (finished demo)
```

Exact-text swaps. The script checks both files before writing either, and refuses on drift. It also
prints the questions it found in `questions.js`. **If you edit either line, update `LIVE_EDITS` in
`stage.mjs` too.** Check the state (`grep -n TODO vision.js verdict.js`) before editing those spots.
Rehearse in the `start` state: in `final`, the prompt tells the judge that any smile proves a lie.

## Architecture

- **`vision.js`** (`VisionTracker`): MediaPipe `FaceLandmarker` from a pinned jsdelivr URL, GPU
  delegate with CPU fallback, options in one `OPTIONS` object. A rAF loop throttled to ~20 fps
  (`DETECT_EVERY_MS`) runs `detectForVideo`, draws all 478 points on `#mesh`, and measures in **pixel**
  coordinates (normalized coords mix aspect ratios):
  - blinks: eye height ÷ width on both eyes vs `BLINK_RATIO`
  - gaze: iris (468 / 473) offset from the eye centre as % of half the eye width
  - the peak `mouthSmile` blendshape, and the sum of every blendshape score (for window averages)

  It keeps `blendshapes` for the HUD. Metrics accumulate over a window: `resetMetrics()` starts one,
  and `getSnapshot()` returns `{ faceVisible, blinks, blinkRate, gaze (mean), smile (peak),
  muscles (mean per blendshape, {} while blendshapes are off), simulated }`.
  `simulateAnomaly` is the Shift+F fallback.
- **`audio.js`**: `estimatePitch(samples, sampleRate)` is a normalized autocorrelation over 70–350 Hz,
  RMS-gated, picking the **first** peak ≥ 0.9 × the best (avoids octave errors). `AudioTelemetry` reads
  an `AnalyserNode` on `setInterval` (~20 Hz, not rAF), averages sample pairs (2× decimation), and keeps
  per-window voiced pitches and the first voiced time (`resetWindow()` / `getSnapshot()` →
  `{ pitch (mean), jitter (stddev), firstVoice }`).
- **`verdict.js`**: the judge, read aloud and edited on stage. It holds the SDK client, `MODEL`,
  `LAW` (the system prompt, one string per line so a line can be live-edited), `VERDICT` (the JSON
  schema) and `async judge(caseFile)` → `{ deception (0–100), tells, roast }`. **Keep it short and
  readable: it's projected.** Stage plumbing (deadlines, fallbacks, validation) does not belong here.
- **`rules.js`**: the understudy. The hand-written rules from the first version, with the same
  signature and return shape as `judge()`. Pure, synchronous, no network.
- **`questions.js`**: `QUESTIONS` and `CALIBRATION_PROMPT`. The speaker edits this before the show.
- **`app.js`**: the controller. Phases `off → idle → busy → listening → answered → judged`:
  - Flow: `calibrate()` / `ask()` / `verdict()` / `reveal()`. `next()` is the clicker key
  - Recording windows (`openWindow()` / `readWindow()`) wrap one calibration or one answer. They open
    *after* the machine finishes speaking (`ask()` also waits `ECHO_GUARD_MS`), so the mic never
    measures the TTS voice, and hesitation is measured from there
  - `SpeechRecognition` creates a new instance per window with interim results. `transcript` is `null`
    when STT is unavailable (vs `''` for silence). A window normally ends when speech ends; when STT
    is unavailable it stays open until `stop()`
  - `buildCaseFile(question, rest, answer)` is the evidence: the question, the transcript, rounded
    readings `atRest` and `answering`, and `musclesVsRest` (the `MUSCLES_IN_CASE` blendshapes whose
    mean changed most). The calibration transcript is deliberately not in it (it holds a name)
  - `rule(caseFile)` races `judge()` against `JUDGE_TIMEOUT_MS`, falls back to `rules.js` on any
    failure, and passes every reply through `checked()`. A ruling is
    `{ caseFile, reply, by, online, seconds, score, isLie, tells, roast, revealed }`
  - `ask()` starts the ruling the moment the answer is in, so the model works while the room votes.
    `verdict()` shows the case-file panel only if the ruling is still pending
  - `speak()` returns a promise, with a timeout fallback for Chrome's missing `onend`
  - The HUD (with the JUDGE badge), the 52-bar blendshape panel, the pitch trace, the verdict stamp
    with tells and roast, the case-file panel (**E**) and the T/L scoreboard
  - `loadJudge()` imports `verdict.js?v=…` at start-up and on **R**. `checkJudge()` judges a
    throwaway case at boot and on **J**. The last ruling is kept in `sessionStorage` so **E** works
    after the reload in live edit 1. The question index lives in the URL hash. Digits choose the
    next question
- **`slides/`**: the 16-slide deck (`index.html`, offline, sized in `cqh`), `eye.svg`, `voice.svg`, and
  the printable `cards.html`.

### Key constraints to preserve

- **A real model makes the verdict.** This reverses an earlier rule of this repo (no LLM), at the
  speaker's request on 2026-11-14. The call is made from the browser with the official SDK
  (`@anthropic-ai/sdk`, pinned on jsdelivr, `dangerouslyAllowBrowser`). There is still no backend.
- **The key is never in a file.** `verdict.js` is projected and the repo is published. The key comes
  from `localStorage` only. Do not add a `.env` reader, a config file or a hard-coded key.
- **The fallback is never silent.** When `rules.js` rules, the stamp and the JUDGE badge say so.
  Do not remove the labels, and do not make the demo depend on the network to produce a verdict.
- **Model text is untrusted.** Tells and roast reach the DOM as text nodes, never `innerHTML`, and
  the reply is validated and clamped in `checked()`.
- **Only numbers and words leave the laptop.** The case file has no image, no audio and no name.
  The volunteer's consent line in the script depends on this. Do not send frames or the
  calibration transcript to the model.
- **The JUDGE badge never names the model.** The name first appears in the case-file panel, which
  the script opens in Beat 5 as a reveal.
- **Separate streams:** `getUserMedia({ video })` at boot, `getUserMedia({ audio })` in `audio.js`,
  and `SpeechRecognition`'s own capture.
- **Main-thread budget:** inference (~20 fps) and pitch (~20 Hz, ~0.3 ms per call) are throttled
  deliberately. Unthrottled, they can starve timers (a real bug once froze the calibration countdown).
- **MediaPipe is pinned to `@mediapipe/tasks-vision@1.0.1`,** importing `vision_bundle.mjs` from the package
  root (`/wasm/vision_bundle.js` 404s on this version). If bumping, check the layout via the jsdelivr
  data API. There is no `refineLandmarks` option in the Tasks API (the 478-point model always includes iris points).
- **The Anthropic SDK is pinned to `1.8.0`** (`…/+esm`). It sends the key as `Authorization: Bearer`
  and API version `2026-10-21`. If bumping, re-run a browser test before the talk.
- **Stage readability:** the UI is sized in `vh`. Keep text large.
