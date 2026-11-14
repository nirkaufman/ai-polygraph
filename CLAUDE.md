# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"AI Polygraph: Truth or Lie", the stage demo for the talk *"Truth or Lie? Building an AI Lie
Detector in 25 Minutes"* (AI Poland 2026). It uses a laptop's webcam and mic to fake a lie
detector: a face mesh, blendshapes, blinks, gaze, vocal pitch and hesitation, a spoken question
and a spoken verdict. Plain HTML/CSS/JS as native ES modules: no backend, no build step, no API key.

**Talk prep:** start with `SESSION-CONTEXT.md` (decisions, state, what's verified). The script and
runbook is `talk-walkthrough.md`, and the slide copy is `slide-deck-notes.md`. The deck is `slides/`.

## Running / testing

No package.json, build or test suite. Serve over HTTP on a **fixed port** (camera/mic need a
secure context, and Chrome remembers permissions per origin), and open it in Chrome:

```bash
python3 -m http.server 8080   # http://localhost:8080
```

Sanity-check a module after editing:

```bash
node --input-type=module --check < app.js
```

`estimatePitch()` in `audio.js` is pure and can be imported in Node with synthetic buffers.
`verdict.js` is pure too (`judge({ baseline, answer })`). The camera/mic/speech flow needs a
browser. Headless Chrome works with `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream
--use-file-for-fake-video-capture=<face.mjpeg>`, but its fake *audio* is silent, so inject a
synthetic `getUserMedia` audio stream to test pitch.

## Stage state (live coding)

The talk live-codes two lines:
1. `vision.js` `OPTIONS`: `outputFaceBlendshapes: true,` (turns on 52 blendshape scores; needs a page reload)
2. `verdict.js`: the `answer.smile > 0.4` "duping delight" rule (picked up with the **R** key, no reload)

```bash
node stage.mjs start   # replace both with TODO comments (on-stage starting point)
node stage.mjs final   # restore them (finished demo)
```

Exact-text swaps. The script checks both files before writing either, and refuses on drift. **If you
edit either line, update `LIVE_EDITS` in `stage.mjs` too.** Check the state (`grep -n TODO vision.js
verdict.js`) before editing those spots. Rehearse in the `start` state: in `final`, the smile rule
makes most answers "lies".

## Architecture

- **`vision.js`** (`VisionTracker`): MediaPipe `FaceLandmarker` from a pinned jsdelivr URL, GPU
  delegate with CPU fallback, options in one `OPTIONS` object. A rAF loop throttled to ~20 fps
  (`DETECT_EVERY_MS`) runs `detectForVideo`, draws all 478 points on `#mesh`, and measures in **pixel**
  coordinates (normalized coords mix aspect ratios):
  - blinks: eye height ÷ width on both eyes vs `BLINK_RATIO`
  - gaze: iris (468 / 473) offset from the eye centre as % of half the eye width
  - the peak `mouthSmile` blendshape

  It keeps `blendshapes` for the HUD. Metrics accumulate over a window: `resetMetrics()` starts one,
  and `getSnapshot()` returns `{ faceVisible, blinks, blinkRate, gaze (mean), smile (peak), simulated }`.
  `simulateAnomaly` is the Shift+F fallback.
- **`audio.js`**: `estimatePitch(samples, sampleRate)` is a normalized autocorrelation over 70–350 Hz,
  RMS-gated, picking the **first** peak ≥ 0.9 × the best (avoids octave errors). `AudioTelemetry` reads
  an `AnalyserNode` on `setInterval` (~20 Hz, not rAF), averages sample pairs (2× decimation), and keeps
  per-window voiced pitches and the first voiced time (`resetWindow()` / `getSnapshot()` →
  `{ pitch (mean), jitter (stddev), firstVoice }`).
- **`verdict.js`**: the "brain", shown on stage in the reveal. `async judge({ baseline, answer })` →
  `{ score, isLie, tells, roast }`. Hand-picked thresholds and weights, `Math.random()` jitter,
  binary verdict at 0.5. `async` is intentional (it looks like a model call, and an LLM could be swapped in).
  Keep it short and readable: it's projected.
- **`app.js`**: the controller. Phases `off → idle → busy → listening → answered → judged`:
  - Flow: `calibrate()` / `ask()` / `verdict()` / `reveal()`. `next()` is the clicker key
  - Recording windows (`openWindow()` / `readWindow()`) wrap one calibration or one answer. They open
    *after* the machine finishes speaking (+`ECHO_GUARD_MS`), so the mic never measures the TTS voice,
    and hesitation is measured from there
  - `SpeechRecognition` creates a new instance per window with interim results. `transcript` is `null`
    when STT is unavailable (vs `''` for silence), so offline never counts as "no answer"
  - `speak()` returns a promise, with a timeout fallback for Chrome's missing `onend`
  - The HUD, the 52-bar blendshape panel, the pitch trace, the verdict stamp and the T/L scoreboard
  - `reloadBrain()` re-imports `verdict.js?v=…` (**R**). The question index lives in the URL hash so
    it survives a reload. Digits 0–4 choose the next question
- **`slides/`**: the 14-slide deck (`index.html`, offline, sized in `cqh`), `eye.svg`, `voice.svg`, and
  the printable `cards.html`.

### Key constraints to preserve

- **Local after load:** the only network use is the pinned MediaPipe script, WASM and model (cached
  after the first load), plus Chrome's cloud `SpeechRecognition`. Do not add a server-side LLM call
  or a client-side API key (deliberately removed in an earlier draft). The talk's reveal depends
  on the brain being visible rules.
- **Separate streams:** `getUserMedia({ video })` at boot, `getUserMedia({ audio })` in `audio.js`,
  and `SpeechRecognition`'s own capture.
- **Main-thread budget:** inference (~20 fps) and pitch (~20 Hz, ~0.3 ms per call) are throttled
  deliberately. Unthrottled, they can starve timers (a real bug once froze the calibration countdown).
- **MediaPipe is pinned to `@mediapipe/tasks-vision@1.0.1`,** importing `vision_bundle.mjs` from the package
  root (`/wasm/vision_bundle.js` 404s on this version). If bumping, check the layout via the jsdelivr
  data API. There is no `refineLandmarks` option in the Tasks API (the 478-point model always includes iris points).
- **Stage readability:** the UI is sized in `vh`. Keep text large.
