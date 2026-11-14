# Session Context: "Truth or Lie?" talk prep

> Last updated 2026-11-14 so this work can be resumed in a later Claude Code session.
> To resume: open Claude Code in this folder and say *"read SESSION-CONTEXT.md and continue"*.

---

## The talk

- **Title:** "Truth or Lie? Building an AI Lie Detector in 20 Minutes". AI Poland 2026
- **Slot:** 20 minutes, no Q&A (confirmed by the speaker on 2026-11-14)
- **Promise (abstract):** a live experiment with a volunteer: can multimodal AI catch a lie in real time?
- **Goal:** a show with a wow, and exposure to three technologies: face detection, voice
  recognition, and AI as a judge
- **Take-away:** *"AI can see you. It can't see through you."* Perception is a commodity, and
  judgment is one API call. A judge is only as good as its evidence and its law, and every sensor
  here measures stress
- **Arc:** a real model rules on the speaker → face (live edit 1: 52 blendshapes) → voice →
  AI as a Judge (the pattern, the call, the prompt, the speaker's own case file) → a volunteer,
  2 rounds, face-down cards, audience vote, scoreboard → live edit 2: one sentence in the prompt
  ("duping delight") makes the volunteer a liar → the judge was real, the evidence wasn't; 54%, no
  Pinocchio's nose, iBorderCtrl, EU AI Act → take-away

## Decisions

| Question | Decision |
|---|---|
| Real LLM for the verdict? | **Yes** (2026-11-14, reversing the earlier "no"). The speaker's words: "AI MUST BE USED FOR REAL to create a verdict." Claude (`claude-opus-5-5`) is called from the browser in `verdict.js`. The old rules live on as `rules.js`, a labelled offline fallback |
| Where does the API key live? | In Chrome's `localStorage` for `localhost:8080`. Never in a file: `verdict.js` is projected and the repo gets published |
| The twist | Was "the AI is if-statements". Now: one sentence added to the prompt makes anyone a liar, and the model argues it well. Approved by the speaker |
| Live coding | **Two one-line edits:** `outputFaceBlendshapes: true` (reload) and the duping-delight sentence in `LAW` (hot-reloaded with **R**). `stage.mjs` resets them |
| What goes to the model | The question, the transcript and about twenty rounded numbers. No image, no audio, no name. This keeps the consent line simple and the call fast |
| Volunteer protocol | TRUTH/LIE cards placed face-down before each question. The audience votes, then the judge, then the card flip. **T/L** keys score the machine. Two rounds, not three |
| Questions | In `questions.js`, edited by the speaker before the show |
| Slides | `slides/index.html`, 16 slides, black, red accent, cyan for code, SVG drawings |
| Slot length | 20:00: 19:15 of content and a 0:45 buffer. Cut list in the walkthrough |

**Still to confirm with the speaker:** the question wording, the cold-open question, whether the
talk is in the evening (the script says "tonight"), and the audience size (the script says "three
hundred people").

## Where things are

| File | What it is |
|---|---|
| `talk-walkthrough.md` | **The authoritative script.** Run of show, layout and setup, tuning, keys, every beat with lines, hallway answers, rehearsal, backups, checked facts |
| `slide-deck-notes.md` | Copy, design rules and rationale for the 16 slides |
| `slides/` | `index.html` (deck), `eye.svg`, `voice.svg`, `cards.html` (printable volunteer cards) |
| `index.html` / `style.css` / `app.js` / `vision.js` / `audio.js` / `verdict.js` / `rules.js` / `questions.js` | The demo (see `CLAUDE.md`) |
| `stage.mjs` | `node stage.mjs start` / `final` |

**Git:** private repo `github.com/nirkaufman/ai-polygraph`. `main` and the tag `v1-rules` are the
rules-based 25-minute version exactly as rehearsed before this change. The real-judge work is on
the branch **`real-ai-judge`**. To go back: `git switch main`.

**Current state of the repo: `final`** (both live-edit lines present). Run `node stage.mjs start` before rehearsing.

## What changed on 2026-11-14 (the real judge)

1. **The judge:** `verdict.js` rewritten as a model call (official SDK from jsdelivr, structured
   JSON output, low effort, a server-side fallback for refusals). The prompt (`LAW`) is in the file
2. **The evidence:** `app.js` builds a case file. New in it: the question text, the window
   lengths, and the five facial muscles that changed most between rest and answer (`vision.js`
   now averages all 52 over a window)
3. **Stage safety:** the case goes to the judge when the answer ends, so it deliberates during the
   room's vote; an 8 s deadline; `rules.js` as a labelled fallback; the reply is validated and
   shown as text only
4. **On screen:** a case-file panel (**E**, and automatically while the judge deliberates), the
   roast on the verdict stamp, a JUDGE badge (ONLINE with the last ruling's time, or OFFLINE),
   **J** to re-check. Everything else looks as it did
5. **Fixed:** a speech-to-text failure used to cut the answer recording to a fraction of a second
6. **Questions** moved to `questions.js`; the order is now cold open, two rounds, the twist, a spare
7. **Deck:** 16 slides. New: "AI as a Judge", the API call, "The judge was real. The evidence
   wasn't." Gone: the if-statement brain
8. **Docs:** the walkthrough is rewritten to the 20:00 run of show; notes, README and `CLAUDE.md` follow

## What changed on 2026-11-12 (the earlier session)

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
2. **Restructured:** `interrogator.js` → `verdict.js`. TTS/STT moved to `app.js`. Windowed metrics
   (one calibration or one answer)
3. **Stage features:** a projector-sized UI, the verdict stamp with a count-up, the 52-blendshape
   panel with an "off" teaser, auto-listening after the question, clicker/keyboard control, the T/L
   scoreboard, the **R** hot-swap, the URL-hash question position, digit keys, the speech timeout fallback
4. Talk docs, deck, SVGs, cards, `stage.mjs`

## Verified

- `estimatePitch` in Node: 75–340 Hz voice-like tones, worst error 0.58%, no octave errors. Silence and noise → 0.
  0.30 ms per call
- `rules.js` in Node, on synthetic case files, 2,000 runs each: calm truth → TRUTH every time,
  nervous → LIE every time, STT offline and a missing pitch baseline add no false tells
- `stage.mjs`: start/final round-trip byte-identical, refuses on drift without writing either file
- Headless Chrome (fake camera = a still portrait, a scripted speech recognizer, and a local
  stand-in answering for the Claude API), 40 checks:
  - boot, face LOCKED, 52 bars, the sound check, the JUDGE badge
  - the request the SDK sends (model, system prompt, case file, JSON schema, headers)
  - one API call per question; the deliberating screen when the judge is slow; no flash of it
    when the ruling arrives during the vote
  - the verdict stamp with tells and roast, T/L scoring, **E** (also after a reload)
  - **R** swaps the prompt and keeps the baseline; a typo keeps the old judge
  - no key, network down, a refusal, a malformed reply and a judge that never answers all end in
    a labelled local ruling; **J** recovers the badge
  - model markup is shown as text; an out-of-range index is clamped
- The real API, without a key: it accepts the browser's request headers (CORS preflight) and
  answers a bad key with a readable error
- Slides: all 16 rendered at 1920×1080 and 1440×900 with no overflow; the widest element at 96%
- Facts on slides 13–15 checked against sources (see "Facts checked" in the walkthrough)

## Not verified yet

- **A real model call.** There was no API key on this machine, so nothing has been judged by
  Claude yet. Unknown until then: the response time, the verdict spread on calm and nervous
  answers, the tone of the roasts, and whether the duping-delight sentence convicts every time.
  All four are on the walkthrough's tuning checklist
- A real face: `BLINK_RATIO` (0.2), the gaze numbers
- Real `SpeechRecognition`, and the Daniel voice through a PA
- The volunteer's position, the stage lighting, and the mic picking up the PA
- A real presenter clicker (should send →/PageDown)
- The 20:00 timing: the beat lengths are estimates until a stopwatch run-through

## Next steps

1. Create an Anthropic API key with a small spend limit, set it in `localStorage` (the
   walkthrough's App checklist), and run the tuning checklist
2. One timed run-through with a friend as the volunteer
3. Merge `real-ai-judge` into `main` when happy; make the repo public before the talk; add
   `slides/qr.png`; print `slides/cards.html`
4. Optional: vendor the MediaPipe bundle, WASM, model and the SDK locally to remove the CDN dependency
