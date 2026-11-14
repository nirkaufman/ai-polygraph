# Slide Deck Notes: "Truth or Lie?"
### 16 slides, built in `slides/index.html`. Companion to `talk-walkthrough.md`.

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
Small, underneath: `Building an AI Lie Detector in 20 Minutes · Nir Kaufman`. Accent: `Lie?`

**Say:** "Tonight we're building an AI lie detector, and then we're putting it on trial."

**Why:** the audience has just watched the machine judge you. The title confirms the show
they're in, it doesn't introduce it.

---

## Slide 2: The machine
**Appears:** Beat 1

```
EYES    MediaPipe Face Landmarker    blinks · gaze · expressions
EARS    Web Audio                    pitch · hesitation
WORDS   SpeechRecognition            transcript
JUDGE   ???                          verdict → speechSynthesis
```
Accent: `???`

**Say:** "Three senses and a judge. Then we open the judge. Then one of you tries to beat it."

**Why:** it's the map of the talk, and the `???` is a promise that slide 9 pays off. Leave it
on screen a beat longer than feels natural. The demo's HUD keeps the promise too: its JUDGE
badge says only `ONLINE`, never the model's name.

---

## Slide 3: 478
**Appears:** Beat 2

```
478
points on your face · 20 times a second · in a browser tab
```

**Say:** cut back to the demo right after. The mesh on your face *is* the explanation.

**Why:** one giant number reads faster than any diagram of a face mesh.

---

## Slide 4: Face Landmarker
**Appears:** Beat 2, after the demo glance

```js
const landmarker = await FaceLandmarker.createFromOptions(wasm, {
  baseOptions: { modelAssetPath: 'face_landmarker.task' },
  runningMode: 'VIDEO',
});

const { faceLandmarks } = landmarker.detectForVideo(video, now);
// → 478 points × { x, y, z }
```
Accent: `detectForVideo`

**Say:** "This is all it takes. One call per frame." Leave out the GPU→CPU fallback and the
throttle.

**Why:** the audience should be able to photograph this and start tonight. First on the cut
list if you're behind.

---

## Slide 5: A blink is a ratio
**Appears:** Beat 2

A drawing (`eye.svg`): an eye with landmarks 33 / 133 (corners), 159 / 145 (lids) and 468 (iris
centre). The red *height* line, the cyan *width* bracket, and a dashed line from the eye centre to
the iris. Under it:

```
blink = height ÷ width < 0.2
gaze  = iris offset ÷ half the width
```
Small: `No ML here. Just geometry, on top of ML.` Accent: `blink`

**Say:** blink deliberately, and point at the HUD's blink rate. "Remember that number. It's
about to become evidence."

**Why:** it shows the real division of labour: the model finds the points, plain arithmetic turns
them into numbers. Those numbers are the case file in Beat 5.

---

## Slide 6: 52
**Appears:** Beat 3, just before live edit 1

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
**Appears:** Beat 4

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
**Appears:** Beat 4

```
new SpeechRecognition()      voice → text
speechSynthesis.speak(…)     text → voice

Ears and a mouth, built in.
Speech-to-text runs in Chrome's cloud. The face mesh and the pitch maths run on this laptop.
```
Accent: `built in`

**Say:** the honest footnote out loud. It matters later, in the volunteer's consent line.

**Why:** two APIs most developers have never touched, both one line. The footnote is worded so
it stays true once the judge, a cloud model, enters in Beat 5: it claims where the perception
runs, not that nothing leaves.

---

## Slide 9: AI as a Judge
**Appears:** Beat 5

```
AI as a Judge

EVIDENCE   a case file        question · answer · readings
LAW        a prompt           plain English
JUDGE      claude-opus-5-5    one API call
VERDICT    JSON               deception · tells · roast
```
Accent: `Judge`

**Say:** "Who decides what the numbers mean? The first version had six if-statements. So I hired
a judge." Then walk the four rows: evidence, law, judge, verdict. Name the pattern:
LLM-as-a-judge.

**Why:** this is the talk's central idea and the pay-off of slide 2's `???`. Courtroom words
make a prompt-plus-JSON pattern stick, and they set up Beat 7, where the *law* gets rewritten.

---

## Slide 10: The call
**Appears:** Beat 5, right after slide 9

```js
const reply = await client.messages.create({
  model: 'claude-opus-5-5',
  system: LAW,
  messages: [{ role: 'user', content: JSON.stringify(caseFile) }],
  output_config: {
    format: { type: 'json_schema', schema: VERDICT },
  },
});
// → { deception: 78, tells: [ … ], roast: '…' }
```
Accent: `caseFile`

**Say:** "One call. The law is the system prompt, the case file is the message, and the answer
comes back in a fixed shape: JSON, guaranteed."

**Why:** the photographable version. It is simplified from `verdict.js`: the real call also sets
`max_tokens`, a low effort level and a fallback for refusals. Then the editor shows the real
file, where the audience reads the law and where live edit 2 happens.

---

## Slide 11: The experiment
**Appears:** Beat 6, with the volunteer on stage

```
1 volunteer · 2 questions
Truth or lie: their choice, on a face-down card.
You vote → the judge rules → the card decides.
```
Accent: `the card decides.`

**Say:** read it as the rules of a game show, to the audience *and* the volunteer.

**Why:** it turns a demo into an experiment with a fair protocol: the volunteer commits before
the judge speaks, and the audience has skin in the game. The room's vote also hides the model's
thinking time.

---

## Slide 12: The judge was real
**Appears:** Beat 8, straight after the volunteer leaves

```
The judge was real.
The evidence wasn't.
```
Accent: `evidence`

**Say:** "It read the case, it weighed it, it explained itself better than I could. But look at
what I handed it. Blinks. Pitch. A smile."

**Why:** the hinge of the talk. The audience has just watched a real model convict someone for
smiling. This slide moves the blame from the judge to the case file, which is what slides 13
and 14 then prove.

---

## Slide 13: 54%
**Appears:** Beat 8

```
54%
Humans catching liars, across 206 studies
A coin flip: 50% · Bond & DePaulo, 2006
```

**Say:** "That's us. So whatever the judge scored tonight, it's a coin flip with a law degree."

**Why:** a single, checkable, surprising number. It reframes the scoreboard.

---

## Slide 14: No Pinocchio's nose
**Appears:** Beat 8

```
There is no Pinocchio's nose.
Every signal you saw tonight measures stress. Not lies.
```
Accent: `stress`

**Say:** go through the sensors: blinking, pitch, hesitation, a smile. All stress, nerves,
thinking, politeness. "A better judge reads the same stress more fluently."

**Why:** this is the core argument of the talk. "No Pinocchio's nose" is the deception researchers'
own phrase, and people repeat it afterwards.

---

## Slide 15: The real world
**Appears:** Beat 8

```
1921  The polygraph is invented
2003  US National Academy of Sciences: weak scientific basis
2018  iBorderCtrl: AI lie detection piloted at EU borders
2025  EU AI Act: emotion recognition banned at work and school
```
Accent: `banned`

**Say:** two dates out loud (2018 and 2025). The show of hands is optional and only if you're
ahead of the clock.

**Why:** it takes the gag out of the room and into policy, with dates people can look up.

---

## Slide 16: The take-away
**Appears:** Beat 9

```
AI can see you.
It can't see through you.
```
Footer: `github.com/nirkaufman/ai-polygraph` + QR + your name. Accent: `through`

**Say:** the closing line (in the walkthrough), then "Thank you."

**Why:** the first line is the inspiration (perception is a commodity, and judgment is one API
call). The second is the warning. Seven words, one accent.

**Before the talk:** make the GitHub repo public and drop a `qr.png` into `slides/` (the image
hides itself if missing).

---

## What was deliberately left out

- **A slide per HUD value.** The HUD is on screen whenever the demo is. Point at it
- **The autocorrelation formula / NSDF.** The drawing is enough. Details in `audio.js` comments
- **MediaPipe internals** (BlazeFace detector → mesh model → blendshape model). Hallway material
- **The prompt on a slide.** It's read from the real file in the editor, because that is where
  it gets edited live in Beat 7
- **The case file on a slide.** The demo shows the real one (**E**), with the speaker's own data
- **The old if-statement rules.** One spoken sentence in Beat 5; they live on as `rules.js`
- **Polygraph history in depth.** One date on slide 15 and one spoken sentence
- **The volunteer cards** are a prop, not a slide: `slides/cards.html`, printed
