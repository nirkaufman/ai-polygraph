# Session Context: "Truth or Lie?" talk prep

> Saved 2026-11-12 so this work can be resumed in a later Claude Code session.
> To resume: open Claude Code in this folder and say *"read SESSION-CONTEXT.md and continue"*.

---

## The talk

- **Title:** "Truth or Lie? Building an AI Lie Detector in 25 Minutes". AI Poland 2026
- **Promise (abstract):** a live experiment with a volunteer: can multimodal AI catch a lie in real time?
- **Goal:** a show with a wow, inspiration, and exposure to the technologies, plus a strong message and a
  discussion about AI as a lie detector
- **Take-away:** *"AI can see you. It can't see through you."* Perception is a commodity. There is no
  signal for a lie. Every sensor measures stress
- **Arc:** the machine judges the speaker → how it sees (live edit 1: 52 blendshapes) and hears → a volunteer,
  3 rounds, face-down cards, audience vote, scoreboard → reveal: the brain is if-statements +
  `Math.random()` → live edit 2: one line ("duping delight") makes the volunteer a liar → 54%, no
  Pinocchio's nose, iBorderCtrl, EU AI Act, a show of hands → take-away

## Decisions

| Question | Decision |
|---|---|
| Real LLM for the verdict? | **No.** Kept the repo's documented rule (no server LLM, no client API key) and made it the twist: the "AI" brain is visible rules. An LLM is a Q&A answer ("a more eloquent coin flip") |
| Live coding | **Two one-line edits:** `outputFaceBlendshapes: true` (reload) and the smile rule (hot-reloaded with **R**). `stage.mjs` resets them |
| Volunteer protocol | TRUTH/LIE cards placed face-down before each question. The audience votes, then the machine, then the card flip. **T/L** keys score the machine |
| Slides | Built here (`slides/index.html`, 14 slides), black, red accent, cyan for code, SVG drawings |
| Slot length | Planned for 25:00 with a 1:45 buffer. Cut list for 20 min in the walkthrough |

**Assumptions to confirm** with the user: the 25-minute slot (the abstract says 20), the question wording,
the cold-open question ("Did you write this talk without any help from AI?"), `REPO-URL` and the QR code.

## Where things are

| File | What it is |
|---|---|
| `talk-walkthrough.md` | **The authoritative script.** Run of show, layout and setup, tuning, keys, every beat with lines, Q&A, rehearsal, backups, checked facts |
| `slide-deck-notes.md` | Copy, design rules and rationale for the 14 slides |
| `slides/` | `index.html` (deck), `eye.svg`, `voice.svg`, `cards.html` (printable volunteer cards) |
| `index.html` / `style.css` / `app.js` / `vision.js` / `audio.js` / `verdict.js` | The demo (see `CLAUDE.md`) |
| `stage.mjs` | `node stage.mjs start` / `final` |

**Current state of the repo: `final`** (both live-edit lines present). Run `node stage.mjs start` before rehearsing.

## What changed in this session

1. **Bugs fixed in the original demo:**
   - Hesitation included the TTS question and the operator's click, so it was always flagged
   - Pitch was sampled at verdict time (usually silence → 0), and the baseline fell back to defaults
   - The mic recorded the machine's own voice
   - Gaze wasn't normalized and could never trigger
   - Blink/gaze ratios used normalized coordinates (aspect-skewed)
   - Blink-rate maths was inconsistent (×6 vs ×12)
   - `refineLandmarks` isn't a Tasks-API option
   - The pitch detector took the biggest peak (octave errors) with no silence gate
   - STT offline was counted as "no answer" (+0.2 toward LIE)
2. **Restructured:** `interrogator.js` → `verdict.js` (pure brain, short enough to project). TTS/STT moved to
   `app.js`. Windowed metrics (one calibration or one answer). Baseline-relative rules
3. **Stage features:**
   - A projector-sized UI and a verdict stamp with a count-up
   - A 52-blendshape panel with an "off" teaser
   - Auto-listening after the question; clicker/keyboard control
   - A T/L scoreboard, the **R** brain hot-swap, the URL-hash question position, digit keys to re-ask
   - The speech timeout fallback
4. Talk docs, deck, SVGs, cards, `stage.mjs`, and an updated `README.md` / `CLAUDE.md`

## Verified

- `estimatePitch` in Node: 75–340 Hz voice-like tones, worst error 0.58%, no octave errors. Silence and noise → 0.
  0.30 ms per call
- `judge` in Node: calm truth → TRUTH, STT offline / no pitch baseline add no false tells, nervous → LIE,
  smile → LIE
- `stage.mjs`: start/final round-trip byte-identical, idempotent, refuses on drift without writing either file
- Headless Chrome (fake camera = a still portrait, injected synthetic voice):
  - boot, face LOCKED, 52 bars
  - calibration (baseline 140 Hz), then ask → listening → verdict ("44 Hz jump in voice pitch")
  - T/L scoring, **R** hot-swap, the clicker key, the hash position
  - the start-state teaser
  - no console errors
- Slides: all 14 rendered at 1920×1080 and 1440×900 with no overflow; the widest elements at 85–96%
- Facts on slides 11–13 checked against sources (see "Facts checked" in the walkthrough)

## Not verified yet (on the walkthrough's tuning checklist)

- A real face: `BLINK_RATIO` (0.2), the gaze thresholds, and the verdict spread on real truthful/lying answers
- Real `SpeechRecognition` (headless hears silence), and the Daniel voice through a PA
- The volunteer's position, the stage lighting, and the mic picking up the PA
- A real presenter clicker (should send →/PageDown)

## Possible next steps

- Rehearse at the venue with a friend as the volunteer, and tune the thresholds
- Replace `REPO-URL` on slide 14, add `slides/qr.png`, and print `slides/cards.html`
- Optional: vendor the MediaPipe bundle, WASM and model locally to remove the CDN dependency
