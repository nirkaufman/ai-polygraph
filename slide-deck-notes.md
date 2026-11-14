# Slide Deck Notes: "Truth or Lie?"
### 14 slides, built in `slides/index.html`. Companion to `talk-walkthrough.md`.

The machine and the volunteer carry the talk. The slides are the *voice-over between scenes*.
Each one says one thing, and should be readable from the back row in 3 seconds. Most of them
are a single number or a single sentence. That's deliberate: the audience isn't used to
decks this empty yet, and the emptiness is part of the show.

**Design (the same on every slide):**
- Pure black background, white text. One accent: **`#ff3366`**, the demo's "lie" red, on the
  single word to look at. **`#00ffcc`** (the demo's HUD cyan) for code and API names only,
  so cutting from the demo to a slide feels like one continuous screen
- A clean sans for statements, monospace for code and APIs
- No titles, bullets, logos, clip-art or photos. The two drawings (`eye.svg`, `voice.svg`)
  are SVG
- Instant cuts, no animations. The motion budget belongs to the face mesh
- Type is sized to the edge: every slide was rendered at 1920×1080 and 1440×900 and checked
  for overflow. The widest elements sit at 85–96% of the slide width. If you edit copy, cut
  words rather than shrinking type

**Running it:** open `slides/index.html` straight from Finder (no server, no internet).
**F** = full screen. → / Space / PageDown / click = next. ← / PageUp = back. Home / End.
The URL hash tracks the slide (`#7`), so a reload stays put.

---

## Slide 1: Title
**Appears:** right after the cold open (Beat 1)

```
Truth or Lie?
```
Small, underneath: `Building an AI Lie Detector in 25 Minutes · Nir Kaufman`. Accent: `Lie?`

**Say:** the promise: "how it sees, how it hears, how it judges, then a volunteer tries to beat it,
and then we talk about whether we should have built it at all."

**Why:** the audience has just watched the machine judge you. The title confirms the show
they're in, it doesn't introduce it.

---

## Slide 2: The machine
**Appears:** Beat 2

```
EYES    MediaPipe Face Landmarker    blinks · gaze · expressions
EARS    Web Audio                    pitch · hesitation
WORDS   SpeechRecognition            transcript
BRAIN   ???                          verdict → speechSynthesis
```
Accent: `???`

**Say:** "Three senses and a brain. I'll open the brain at the end."

**Why:** it's the map of the talk, and the `???` is a promise that sets up the reveal. Leave it
on screen a beat longer than feels natural.

---

## Slide 3: 478
**Appears:** Beat 3

```
478
points on your face · 20 times a second · in a browser tab
```

**Say:** cut back to the demo right after. The mesh on your face *is* the explanation.

**Why:** one giant number reads faster than any diagram of a face mesh.

---

## Slide 4: Face Landmarker
**Appears:** Beat 3, after the demo glance

```js
const landmarker = await FaceLandmarker.createFromOptions(wasm, {
  baseOptions: { modelAssetPath: 'face_landmarker.task' },
  runningMode: 'VIDEO',
});

const { faceLandmarks } = landmarker.detectForVideo(video, now);
// → 478 points × { x, y, z }
```
Accent: `detectForVideo`

**Say:** "Under 4 MB of neural networks, compiled to WebAssembly and running on the GPU. One call per
frame." Leave out the GPU→CPU fallback and the throttle. They're for Q&A.

**Why:** the audience should be able to photograph this and start tonight.

---

## Slide 5: A blink is a ratio
**Appears:** Beat 3

A drawing (`eye.svg`): an eye with landmarks 33 / 133 (corners), 159 / 145 (lids) and 468 (iris
centre). The red *height* line, the cyan *width* bracket, and a dashed line from the eye centre to
the iris. Under it:

```
blink = height ÷ width < 0.2
gaze  = iris offset ÷ half the width
```
Small: `No ML here. Just geometry, on top of ML.` Accent: `blink`

**Say:** blink once, deliberately, and point at the HUD's blink rate.

**Why:** it shows the real division of labour: the model finds the points, plain arithmetic turns
them into "signals". That split comes back in the reveal.

---

## Slide 6: 52
**Appears:** Beat 4, just before live edit 1

```
52
outputFaceBlendshapes: true
browInnerUp · eyeBlinkLeft · jawOpen · mouthSmileLeft · noseSneerRight …
```

**Say:** "One flag. Fifty-two facial muscles, scored zero to one." Then switch to the editor.

**Why:** it tees up the edit. The audience has already seen the red
`outputFaceBlendshapes: false` in the demo's empty panel. This slide tells them what flipping
it will do.

---

## Slide 7: Pitch
**Appears:** Beat 5

A drawing (`voice.svg`): a voice-like waveform with one period bracketed in red, labelled
`one vocal-cord cycle` / `7 ms`. Under it:

```
pitch = 1 ÷ 7 ms ≈ 140 Hz
Slide the wave over itself. The first match is one cycle.
```
Accent: `140 Hz`

**Say:** autocorrelation in one sentence, then "the *first* match, not the best one: the best one
is often two cycles, an octave too low." Speak high, then low, and point at the HUD and the
trace.

**Why:** a drawing makes autocorrelation intuitive. The formula would make it opaque.

---

## Slide 8: Web Speech
**Appears:** Beat 5

```
new SpeechRecognition()      voice → text
speechSynthesis.speak(…)     text → voice

Ears and a mouth, built in.
Chrome sends speech-to-text to the cloud. Everything else runs on this laptop.
```
Accent: `built in`

**Say:** the honest footnote out loud. It matters later, in the volunteer's consent line.

**Why:** two APIs most developers have never touched, both one line. The footnote keeps the
"runs on this laptop" claim true.

---

## Slide 9: The experiment
**Appears:** Beat 6, with the volunteer on stage

```
1 volunteer · 3 questions
Truth or lie: their choice, on a face-down card.
You vote → the machine votes → the card decides.
```
Accent: `the card decides.`

**Say:** read it as the rules of a game show, to the audience *and* the volunteer.

**Why:** it turns a demo into an experiment with a fair protocol: the volunteer commits before
the machine speaks, and the audience has skin in the game.

---

## Slide 10: The brain
**Appears:** Beat 8, the reveal (after the volunteer's three rounds)

```js
if (blinkJump  > 15)   flag(0.2,  'blinking');
if (pitchShift > 25)   flag(0.2,  'voice pitch');
if (gazeDrift  > 12)   flag(0.2,  'eyes drifting');
if (hesitation > 2.5)  flag(0.2,  'hesitation');
if (words <= 2)        flag(0.05, 'suspiciously short');
if (words > 20)        flag(0.1,  'over-explaining');

score += Math.random() * 0.1 - 0.05;
```
Accent: `Math.random()`

**Say:** "That's the AI." Pause. Then point at the two `words` lines: "short answer: evasive. Long
answer: over-explaining. There's no way to answer this machine correctly."

**Why:** simplified from `verdict.js` (the real file has the baseline arithmetic, tell wording
and roasts). The slide is the photographable version. Then the editor shows the real file, where
live edit 2 happens.

---

## Slide 11: 54%
**Appears:** Beat 10

```
54%
Humans catching liars, across 206 studies
A coin flip: 50% · Bond & DePaulo, 2006
```

**Say:** "That's us. The baseline any lie detector has to beat is a coin flip, and we barely do."

**Why:** a single, checkable, surprising number. It reframes the machine's stage score.

---

## Slide 12: No Pinocchio's nose
**Appears:** Beat 10

```
There is no Pinocchio's nose.
Every signal you saw tonight measures stress. Not lies.
```
Accent: `stress`

**Say:** go through the sensors: blinking, pitch, hesitation, a smile. All stress, nerves,
thinking, politeness. "A bigger model gets a better reading of the same stress."

**Why:** this is the core argument of the talk. "No Pinocchio's nose" is the deception researchers'
own phrase, and people repeat it afterwards.

---

## Slide 13: The real world
**Appears:** Beat 10

```
1921  The polygraph is invented
2003  US National Academy of Sciences: weak scientific basis
2018  iBorderCtrl: AI lie detection piloted at EU borders
2025  EU AI Act: emotion recognition banned at work and school
```
Accent: `banned`

**Say:** then ask the room for a show of hands (the walkthrough has the questions). That's the
discussion moment.

**Why:** it takes the gag out of the room and into policy, with dates people can look up.

---

## Slide 14: The take-away
**Appears:** Beat 11

```
AI can see you.
It can't see through you.
```
Footer: repo URL + QR + your name. Accent: `through`

**Say:** the closing line (in the walkthrough), then "Thank you."

**Why:** the first line is the inspiration (perception really is a commodity now). The second is
the warning. Seven words, one accent.

**Before the talk:** replace `REPO-URL` and drop a `qr.png` into `slides/` (it hides itself if
missing).

---

## What was deliberately left out

- **A slide per HUD value.** The HUD is on screen whenever the demo is. Point at it
- **The autocorrelation formula / NSDF.** The drawing is enough. Details in `audio.js` comments
- **MediaPipe internals** (BlazeFace detector → mesh model → blendshape model). Q&A material
- **An LLM slide.** The "would a bigger model help?" argument is spoken (Beat 9) and answered by
  slide 12. A slide would make it look like a product pitch
- **Polygraph history in depth.** One date on slide 13 and one spoken sentence
- **The volunteer cards** are a prop, not a slide: `slides/cards.html`, printed
