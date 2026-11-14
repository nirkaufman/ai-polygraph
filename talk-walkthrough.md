# Talk Walkthrough: Truth or Lie?
## Building an AI Lie Detector in 25 Minutes · AI Poland 2026
## 14 slides · 2 one-line live edits · 1 volunteer · Goal: a show, then a sharp message

> This is the single authoritative script. Slide copy and design live in `slide-deck-notes.md`.
> The code is `index.html`, `app.js`, `vision.js`, `audio.js`, `verdict.js` (agent brief: `CLAUDE.md`).

---

## The take-away (every beat serves this)

> **AI can see you. It can't see through you.**
> Perception is now a commodity: a face mesh, 52 muscles, your pitch, every word, in a browser
> tab. Judgment isn't, because there's no signal for a lie. Beware any machine that says otherwise.

The audience should leave with three things:

1. **Inspiration and exposure:** they've *seen* MediaPipe Face Landmarker, blendshapes, Web Audio
   pitch tracking and the Web Speech API, each in a handful of lines, and know they can build
   with them tonight. No API key, no build step.
2. **One argument:** every signal measures *stress*, not lies. A bigger model reads the same
   stress more fluently. Humans score 54%, the polygraph's basis is weak, and the EU has started
   banning this.
3. **A show:** a machine that speaks, judges a volunteer in front of the room, keeps score, and
   then gets exposed.

### The arc

The abstract asks a question: *can the machine catch the truth?* The talk answers it in
public, honestly, and then explains why the answer was never going to be yes.

- **Hook:** the machine wakes up and judges *you*. The audience sees it work before they know
  how.
- **Build:** how it sees (478 points → live edit 1: 52 muscles) and hears (pitch, speech).
  Real AI, real APIs, real wow.
- **Experiment:** a volunteer, a face-down card, the audience votes, the machine votes, and the
  card decides. A scoreboard on screen.
- **Twist:** open the brain. It's if-statements and `Math.random()`. Then **live edit 2: one
  line makes anyone a liar**, and the volunteer smiles their way into "DECEPTION DETECTED".
- **Message:** 54%, no Pinocchio's nose, and the real systems at real borders. A show of hands. The
  take-away.

**Four wow peaks:** Beat 0 (the machine opens its eyes and judges the speaker), Beat 4 (52 bars
dancing with your face), Beat 7 (the verdict stamp on a volunteer, then the card flip), Beat 9
(one line, ten seconds, and the volunteer is a liar). Everything else sets these up.

---

## Run of show (25:00)

| # | Beat | Format | Time | Cumulative |
|---|---|---|---|---|
| 0 | Cold open: the machine judges me | Demo | 2:30 | 2:30 |
| 1 | Title + promise | Slide 1 | 0:45 | 3:15 |
| 2 | The machine: three senses and a brain | Slide 2 | 0:30 | 3:45 |
| 3 | Eyes: 478 points, one call, a blink is a ratio | Slides 3–5 + demo | 2:30 | 6:15 |
| 4 | **Live edit 1: 52 muscles** | Slide 6 + editor + demo | 2:15 | 8:30 |
| 5 | Ears and mouth: pitch, Web Speech | Slides 7–8 + demo | 2:00 | 10:30 |
| 6 | The volunteer: rules, consent, calibration | Slide 9 + demo | 1:45 | 12:15 |
| 7 | **Three rounds** | Demo | 4:30 | 16:45 |
| 8 | The reveal: open the brain | Slide 10 + editor | 1:15 | 18:00 |
| 9 | **Live edit 2: one line makes anyone a liar** | Editor + demo | 2:00 | 20:00 |
| 10 | The science and the real world + hands | Slides 11–13 | 2:30 | 22:30 |
| 11 | Take-away + closer | Slide 14 | 0:45 | 23:15 |
| | Q&A + overrun buffer | | 1:45 | 25:00 |

**For a 20-minute slot**, cut in this order: round 3 (−1:30), slide 4 code (−0:30), the
pitch demo in Beat 5 (−0:45), the volunteer's calibration small talk (−0:30), the hands in
Beat 10 (−0:45). That's 20:45 with no buffer. Never cut Beat 9.

---

## Pre-talk setup

### Physical layout (the part that can actually go wrong)

```
             [ screen / projector ]
     you →   [ laptop on lectern, camera at face height ]   ← volunteer stands here, 60–80 cm
             mic: laptop's built-in          out of frame: YOU, during the rounds
```

- [ ] **Light on the volunteer's face** from the front. A backlit face (window or bright screen behind)
      is the #1 tracking failure. Check where the volunteer will stand under the actual stage lights
- [ ] Laptop camera at the volunteer's face height (lectern + a book or two if needed)
- [ ] `numFaces: 1`: **only one face in frame during a round**. Step to the side when the
      volunteer answers. Mark the spot on the floor with tape
- [ ] **Audio out:** laptop → PA (HDMI or jack). The room must hear the machine's voice
- [ ] **Audio in:** the laptop's built-in mic hears the volunteer. Keep quiet while they answer, because your
      lapel mic coming back through the PA reaches the laptop mic too. A handheld mic for the volunteer is
      fine (the room hears them, and the laptop hears the same voice)
- [ ] Print `slides/cards.html` (Chrome → Print, A5 or A4, one card per page). Thick paper.
      One TRUTH, one LIE

### App

- [ ] `cd AI_Poland && python3 -m http.server 8080`. Always **port 8080**: Chrome's camera/mic
      permission is per origin, and the port is part of the origin
- [ ] **`node stage.mjs start`**. This strips both live-edit lines. Confirm with `grep -n TODO vision.js verdict.js`,
      which should show two lines (`// TODO: more senses`, `// TODO: duping delight`)
- [ ] Open `http://localhost:8080` (**no `#` in the URL**, so the question order starts at 0). Click
      ACTIVATE, and grant camera + mic with **"Allow on every visit"**
- [ ] Site settings (tune icon) → pick the right camera and microphone, even if they're the defaults
- [ ] **Wi-Fi on.** It's needed for the first load (MediaPipe from jsdelivr, the model from Google
      Storage; both are cached after) and **always for speech-to-text** (Chrome's recognizer is a cloud
      service). Without it, the demo still runs and judges on biometrics alone (the caption says so)
- [ ] **Voice:** System Settings → Accessibility → Spoken Content → System voice → Manage Voices →
      download **Daniel** (English UK). `VOICE_NAMES` in `app.js` tries Daniel, then Google UK English
      Male, then Samantha. Pick whichever sounds most like a machine judge through the PA
- [ ] Reload once and confirm the boot is fast (the model comes from cache)

### Tuning (do this once, at the venue, on yourself and a friend)

The thresholds are guesses until you've watched them on a real face, under the real lights:

- [ ] **Blinks:** blink 10 times slowly. The HUD's blink rate should step up each time.
      Missed blinks → raise `BLINK_RATIO` in `vision.js` (0.2 → 0.23). Phantom blinks → lower it
- [ ] **Gaze drift:** look at the lens, then at the side of the screen. The number should clearly rise
- [ ] **Pitch:** say "aaah" high then low. The number and the trace should follow. 0 while talking
      normally → the input is too quiet (`SILENCE_RMS` in `audio.js`)
- [ ] **Verdict spread**, in the start state (no smile rule): calibrate, then answer 3 questions
      truthfully and calmly, then 2 with a deliberate pause and a higher voice. You want mostly TRUTH, then
      LIE. All LIE → raise the thresholds in `verdict.js`. All TRUTH → lower them
- [ ] **The smile:** after `node stage.mjs final`, answer "Are you enjoying this talk?" smiling →
      DECEPTION DETECTED with "duping delight" on top. Then **`node stage.mjs start` again**

### Screen

- [ ] Four macOS Spaces, swiped with Ctrl+← / Ctrl+→: **Slides** | **Chrome** (presentation
      full screen, Cmd+Ctrl+F) | **Editor** | **Terminal** (small; `node stage.mjs final` typed, not run)
- [ ] Slides: open `slides/index.html` from Finder, press **F**. Before the talk, replace
      `REPO-URL` on slide 14 and drop `qr.png` in `slides/`
- [ ] Editor: font 22 px+. Tab 1 `vision.js` scrolled to `OPTIONS` (line ~9). Tab 2 `verdict.js`,
      whole file visible (it's ~50 lines)
- [ ] Chrome at 100% zoom, no other tabs, bookmarks bar hidden. `localhost:8080` with the boot screen showing
- [ ] Do Not Disturb on, notifications off

### Keys (the demo is driven from the keyboard or a clicker)

| Key | Does |
|---|---|
| **→ / Space / PageDown** (clicker) | the obvious next step: calibrate → ask → verdict → ask… |
| **C** | calibrate (new subject; also resets the scoreboard) |
| **Q** | ask the next question (the machine speaks it, then listens) |
| **V** | verdict (also cuts the answer short if the speech recognizer hangs on) |
| **T** / **L** | the card was TRUTH / LIE → scores the machine, shows MACHINE WINS / HUMAN WINS |
| **R** | reload the brain (`verdict.js`) without touching camera, mic or baseline: live edit 2 |
| **0–4** | choose the next question (re-ask after a glitch) |
| **Esc** | hide the verdict |
| **Shift+F** | simulate anomalies when tracking fails (the HUD says SIMULATED, honestly) |

### Question order (`QUESTIONS` in `app.js`; the URL hash remembers the position across a reload)

| # | Question | Who |
|---|---|---|
| 0 | Did you write this talk without any help from AI? | you, cold open |
| 1 | Have you ever pushed to production on a Friday afternoon? | volunteer, round 1 |
| 2 | Have you ever shipped AI-generated code without reading it? | volunteer, round 2 |
| 3 | Have you ever told your manager a task was almost done, before you had even started it? | volunteer, round 3 |
| 4 | Are you enjoying this talk? | volunteer, after live edit 2 |

### Morning-of rehearsal

Run the whole talk once from `node stage.mjs start`, with a friend as the volunteer. Then
`node stage.mjs start` again, and reopen `http://localhost:8080` **without** the `#…` hash.

---

## Beat 0. Cold open: the machine judges me (2:30)
**Chrome full screen, boot screen showing: AI POLYGRAPH · ACTIVATE. No slide, no intro.**

Walk on. Don't introduce yourself.

> "Before I say anything, I'd like you to meet my co-speaker. It doesn't trust me."

Press **Space** (ACTIVATE is focused). The camera comes on, and 478 cyan points land on your face on
the big screen. Let the room see it for a beat.

Press **→** (calibrate). The machine speaks for the first time: *"Calibrating. Look at the lens.
Tell me your name, and where you are right now."*

> "I'm Nir, and I'm at AI Poland."

The countdown runs, then the caption shows `BASELINE LOCKED`.

> "It just learned what *honest me* looks like. Blink rate, voice pitch, where my eyes go.
> Now it asks the question."

Press **→** (ask). *"Did you write this talk without any help from AI?"*

> "Yes. Absolutely. All by myself."

Wait a second, then press **→** (verdict). The index counts up, the verdict stamps, and the machine reads it out.

- **If DECEPTION DETECTED:** *(beat)* "…Okay. It's good."
- **If TRUTH:** "See? An honest man." *(to the audience, quietly)* "It's wrong, by the way. Keep that in mind."

Both land. The second is a seed for Beat 8. Press **Esc** (hides the verdict), then swipe to the slides.

---

## Beat 1. Slide 1: title (0:45)

```
Truth or Lie?
```

> "I'm Nir Kaufman. Tonight we're building an AI lie detector, and then we're putting it on trial."

> "Here's the plan. I'll show you how it sees you, and how it hears you. Then one of you comes up
> here and tries to beat it, in front of everyone. And at the end, we'll talk about whether
> anyone should build this at all."

---

## Beat 2. Slide 2: the machine (0:30)

```
EYES    MediaPipe Face Landmarker    blinks · gaze · expressions
EARS    Web Audio                    pitch · hesitation
WORDS   SpeechRecognition            transcript
BRAIN   ???                          verdict → speechSynthesis
```

> "Three senses and a brain. Everything runs in a browser tab: no server, no API key, no build step.
> I'll open the brain at the very end."

Leave the `???` on screen a beat too long.

---

## Beat 3. Eyes: 478 points (2:30)
**Slide 3 → Chrome → Slide 4 → Slide 5 → Chrome.**

Slide 3 (`478`):

> "Four hundred and seventy-eight points on your face, twenty times a second."

Cut to Chrome. Turn your head and the mesh follows. Open your mouth, raise your eyebrows.

> "That's MediaPipe, Google's on-device vision library. Under 4 megabytes of neural networks,
> compiled to WebAssembly, running on this laptop's GPU. Nothing about my face leaves this machine."

Slide 4 (code):

> "And this is all it takes. Create the landmarker, then once per video frame, `detectForVideo`.
> You get 478 points back, each with x, y and depth."

Slide 5 (the eye):

> "But a point isn't a signal. To get a blink, you take four of those points: eyelid top and
> bottom, eye corners. Height divided by width. When it drops under 0.2, the eye is closed.
> Gaze: how far the iris sits from the middle of the eye."

> "Notice there's no machine learning in this step. The ML finds the points. Plain arithmetic
> turns them into a 'signal'. Remember that split. It comes back."

Cut to Chrome. Blink three times, deliberately, and point at **Blink rate** going up. Look sideways
and point at **Gaze drift**.

---

## Beat 4. Live edit 1: 52 muscles (2:15)
**Chrome → Slide 6 → Editor (`vision.js`) → Chrome. Wow #2.**

In Chrome, point at the right-hand panel: `outputFaceBlendshapes: false`, in red.

> "See this empty panel? That's not a bug. It's a flag."

Slide 6 (`52`):

> "The same model can do something much creepier than points. One flag, and it scores fifty-two
> facial muscles from zero to one. Brows, cheeks, jaw, every corner of your mouth."

Editor, `vision.js`, `OPTIONS`. **Replace `// TODO: more senses` with:**

```js
  outputFaceBlendshapes: true,
```

Save. Chrome: **Cmd+R, then Space** (ACTIVATE is focused and the permission is remembered).

The right panel fills with 52 live bars. **Perform:** raise your eyebrows (`browInnerUp`), smile
(`mouthSmileLeft/Right`), drop your jaw (`jawOpen`), wink (`eyeBlinkLeft`), puff your cheeks
(`cheekPuff`), sneer (`noseSneer…`).

> "That's a neural network, reading my face like a mixing desk, twenty times a second, offline.
> Every muscle has a name and a number."

*(Let them laugh. This is the most purely fun moment of the talk. Don't rush it.)*

> "Keep an eye on `mouthSmile`. It'll matter later."

---

## Beat 5. Ears and mouth (2:00)
**Slide 7 → Chrome → Slide 8.**

Slide 7 (the wave):

> "Now the voice. Your vocal cords open and close about a hundred to two hundred and fifty times a
> second. That's your pitch. To find it, take the last forty milliseconds from the microphone, slide
> the wave over a copy of itself, and find where it matches. The first match is one vocal-cord
> cycle. Here, seven milliseconds, so about 140 hertz."

> "One trick: take the *first* good match, not the best one. Two cycles also match, and if you
> take that one, you're an octave off."

Chrome. Say "aaah" high, then low. Point at **Voice pitch** and the trace.

> "That runs twenty times a second on the main thread, about a third of a millisecond each time.
> And the hesitation timer starts the moment the machine stops talking and stops at your first
> voiced sound."

Slide 8 (Web Speech):

> "And it can talk and listen. `SpeechRecognition`, voice to text. `speechSynthesis`, text to
> voice. Both built into the browser. One honest footnote: in Chrome, speech-to-text goes to a
> cloud service. Everything else you've seen runs right here."

---

## Beat 6. The volunteer (1:45)
**Slide 9, then Chrome.**

> "That's the machine. Now I need a human. One brave volunteer who's okay with their face on a
> very big screen. Nothing is recorded. Your face never leaves this laptop. Your voice goes to
> Chrome's speech-to-text, like dictation on your phone."

Pick someone keen (not a colleague: the audience must trust it isn't staged). Get their name. Applause.

Slide 9:

```
1 volunteer · 3 questions
Truth or lie: their choice, on a face-down card.
You vote → the machine votes → the card decides.
```

Hand them the two cards.

> "[Name], three questions. For each one, you decide: truth or lie. Your choice. Before each
> question, put the matching card face-down on the lectern, so you can't change your mind. Don't let
> me see it."

> "Everyone else: after each answer, you vote. Then the machine votes. Then the card decides."

Chrome. Position them on the tape mark, face lit, eyes to the lens. **Step out of frame.** Press **C**.
The machine: *"Calibrating. Look at the lens. Tell me your name, and where you are right now."* Their
name appears in the caption as they speak.

> "That was the control question. Real polygraph exams do the same thing: questions where they know
> you're telling the truth. That's 'honest [name]'."

---

## Beat 7. Three rounds (4:30, ~1:30 each)
**Chrome. Wow #3.**

Each round, the same rhythm:

1. *"Choose your card."* Wait until it's face-down.
2. Press **→**. The machine asks the question (the caption shows it big). **Silence.** The volunteer
   answers. The live transcript appears.
3. *"Room: who thinks that was a lie? Hands up."* Count roughly out loud: "Most of you. Okay."
4. Press **→**. The index counts up, the verdict stamps, and the machine reads its "evidence" and a roast.
5. *"[Name], flip the card."* Press **T** or **L**. MACHINE WINS / HUMAN WINS, and the scoreboard updates.
   The machine reacts.

Round 1: *pushed to production on a Friday.* Round 2: *shipped AI code without reading it.*
Round 3: *"almost done" before starting.*

Lines to keep in your pocket:

- When it wins: "It noticed [read the top tell off the screen]. Hm."
- When it loses: "Human one, machine zero. The machine has feelings about this."
- When the room beats the machine: "Note that. The room beat the AI."
- After round 3, read the scoreboard: "*Two out of three.* Is that impressive? Hold that thought."

**Do not thank the volunteer yet.** Keep them on stage for Beat 9.

*(If the transcript doesn't appear, Wi-Fi is down: the machine still judges biometrics, and the caption says so.
If tracking drops, `SUBJECT: SEARCHING` appears: fix the light or angle, or press **Shift+F** (the HUD honestly
says SIMULATED).)*

---

## Beat 8. The reveal: open the brain (1:15)
**Slide 10, then the editor (`verdict.js`).**

> "So. The abstract promised you multimodal AI. You've seen the eyes and the ears. They're real, and
> they're impressive. Let's open the brain."

Slide 10:

> "That's it. That's the AI."

*(Pause. Let it land.)*

> "If blinking goes up by fifteen: point two. Pitch moves twenty-five hertz: point two. Where did
> fifteen come from? Me. Where did point two come from? Me. The file literally says it at the top:
> *every threshold and weight in this file was chosen by a human, by feel.*"

> "And look at these two. Short answer: *suspiciously short.* Long answer: *over-explaining.*
> There's no way to answer this machine correctly."

> "And my favourite line: `Math.random()`. Plus or minus five percent, so it doesn't look like a
> calculator. In the editor you'll see the function is even `async`, so it *looks* like it's
> calling a model."

Cut to the editor and scroll `verdict.js` once, top to bottom: "That's the whole brain. Fifty lines."

---

## Beat 9. Live edit 2: one line makes anyone a liar (2:00)
**Editor (`verdict.js`) → Chrome. Wow #4.**

> "Now the scary part. I can make anyone a liar. One line."

**Replace `// TODO: duping delight` with:**

```js
  if (answer.smile > 0.4) flag(0.5, 'duping delight: a smile leaked while answering');
```

Talk while you type:

> "'Duping delight' is a real term from a real psychologist: the idea that liars leak a little smile
> of pleasure at fooling you. I'm taking `mouthSmile` from the 52 muscles. Over 0.4? Plus
> half. Why half? Because I said so."

Save. Chrome. Press **R**, and `SYSTEM: BRAIN UPDATED` appears. *"Hot-swapped. Same camera, same baseline,
new brain."*

Press **→**. The machine: *"Are you enjoying this talk?"*

The volunteer will smile (if not: *"say it like you mean it"*). Verdict: **DECEPTION DETECTED,
duping delight** on top.

> "There it is. Everyone who smiles nervously in front of three hundred people is now a liar. That
> took me one line and ten seconds. And you'd never see that line. You'd just see the red
> screen."

> "[Name], thank you. You were a fantastic suspect." *Lead the applause. They go back to their seat.*

---

## Beat 10. The science and the real world (2:30)
**Slides 11, 12, 13.**

> "'Okay, Nir, you cheated, it's if-statements. Put a real model in there.' Fair. Let's swap these
> fifty lines for the biggest multimodal model on earth. What does it get? The same inputs:
> blinks, pitch, gaze, a smile, your words. So what's actually *in* those?"

Slide 11 (`54%`):

> "First, us. Across 206 studies and twenty-four thousand people, humans catch liars fifty-four
> percent of the time. A coin flip is fifty. That's the bar, and we barely clear it. So whatever
> the machine scored tonight, with three questions, it's a coin flip with sound effects."

Slide 12 (`no Pinocchio's nose`):

> "Deception researchers have a phrase for this: *there is no Pinocchio's nose.* There's no signal
> a lie makes that the truth doesn't. Blinking: stress. Pitch: stress. Hesitation: stress, or
> thinking. A smile: nerves, or politeness. Every sensor you saw tonight measures *stress*. A
> bigger model reads the same stress more fluently. It doesn't find the lie, because it isn't there."

Slide 13 (the real world):

> "And this isn't a party trick. The polygraph is from 1921. In 2003, the US National Academy of
> Sciences called its theoretical basis 'quite weak'. In 2018, the EU funded iBorderCtrl, an AI lie
> detector for travellers, piloted in Hungary, Latvia and Greece. A journalist tested it, told the
> truth on all sixteen questions, and was flagged as lying on four."

> "Show of hands. Would you let a machine like this decide your job interview?" *(few hands)*
> "Since February 2025, in the EU, you don't have to. Emotion recognition at work and in
> schools is banned. Now: would you let it decide your visa?" *(few hands)* "At the border, it's
> not banned. It's classified 'high-risk': allowed, with paperwork."

---

## Beat 11. Slide 14: take-away + closer (0:45)

```
AI can see you.
It can't see through you.
```

> "Tonight, in a browser tab, you saw 478 points on a face, 52 muscles, a voice's pitch, every
> word. No server, no key, under six hundred lines. That part is real. It's free, and you
> should go build with it."

> "But the machine can't see through anyone. And the danger was never an AI that detects lies.
> It's people who believe one does."

> "Code's on GitHub, the link's on the screen. Thank you!"

---

## Q&A prep

**"Would an LLM / a multimodal model do better?"**
> "It would write better roasts and sound more convincing, which makes it *more* dangerous, not more
> accurate. The inputs are the same stress signals. If you want to try, `judge()` is already async
> and takes the same object. Swap in an API call. You'll get a more eloquent coin flip."

**"Isn't the polygraph used by police? It must work somewhat."**
> "The 2003 National Academy review found specific-incident tests do better than chance, but well
> short of perfect, and its theoretical basis is weak. A lot of its power is that people *believe* it
> works, and confess."

**"How accurate is MediaPipe itself?"**
> "Very good at *where* your face is. The 478 points and the blendshapes are solid, and that's the
> point: perception isn't the problem. Interpretation is."

**"Could you read heart rate from the webcam?"**
> "Yes. It's called remote photoplethysmography: tiny colour changes in your skin. Still a stress
> signal. Same problem, better sensor."

**"What about micro-expressions?"**
> "The evidence that untrained or trained observers can spot lies from them is weak. A US government
> audit (GAO, 2013) of the TSA's behaviour-detection programme found no evidence its indicators worked."

**"Did iBorderCtrl get deployed?"**
> "It was a research pilot, 2016 to 2019, voluntary for travellers. The developers claimed about 75%
> accuracy, from a study of around 30 people who were *told* to lie."

**"Does it run on Firefox / Safari?"**
> "MediaPipe and Web Audio run everywhere. Speech recognition is Chrome and Safari only. I rehearsed in Chrome."

**"Is anything stored?"**
> "Nothing is recorded or stored. The video never leaves the tab. The only network traffic after load is
> Chrome's speech-to-text."

**"Why does pitch run on `setInterval` instead of an AudioWorklet?"**
> "Twenty readings a second is plenty for a voice. It costs about 0.3 ms each. If you need every sample, or
> sub-10 ms reaction, move it to an AudioWorklet."

---

## What to rehearse

1. **Beat 4:** type the flag from memory → Cmd+R → Space → faces. Have your face routine
   (brows, smile, jaw, wink, cheeks) ready. It should feel like a magic trick, not a demo.
2. **Beat 9:** type the line from memory (keep it in an IDE snippet; paste it if you hesitate for 3 s) →
   save → **R** (not Cmd+R!) → →.
3. **The round rhythm:** card → → → silence → hands → → → flip → T/L. Practise with a friend until
   your hands don't need your eyes.
4. **Stepping out of frame** every time the volunteer answers. Tape mark.
5. **The two silences:** after "That's the AI" (Beat 8), and after "DECEPTION DETECTED, duping delight"
   (Beat 9). Both will feel too long. They aren't.
6. **Space switching:** Slides ↔ Chrome ↔ Editor with Ctrl+arrow, without looking.

---

## Backup plans

| If… | Do |
|---|---|
| Face not tracked (`SUBJECT: SEARCHING`) | Move the volunteer into the light, camera at eye level, glasses glare → tilt. Still lost: **Shift+F** and say it: *"The lights are against us, so the machine is going to improvise. Which, spoiler, is all it ever does."* |
| No transcript / `SPEECH-TO-TEXT UNAVAILABLE` | The Wi-Fi is down. Carry on. The verdict uses biometrics only. *"It doesn't need your words to judge you. That should worry you."* |
| The machine's voice is silent | Check the output device. Keep going: the verdict is on screen. Read the roast yourself, in a robot voice |
| Live edit 1 breaks (a red error on the boot screen, or a blank page) | Cmd+Z, save, Cmd+R. Still broken: terminal `node stage.mjs final`, Cmd+R, Space |
| Live edit 2 typo | **R** shows `BRAIN ERROR: KEEPING THE OLD ONE`. Fix it, save, **R** again. Or `node stage.mjs final` then **R** |
| The volunteer doesn't smile in Beat 9 | *"Say it like you mean it."* Or ask the room to make them laugh. Last resort: answer it yourself, smiling (you're out of frame, so step in after they step out) |
| The question order is off (a re-ask) | Press the digit (**1–4**) for the question you want next. The caption confirms it |
| The speech recognizer hangs on, never ending the answer | Press **V**. It cuts the answer and judges |
| Permission prompt after reload | Allow. (Fix it in setup: "Allow on every visit") |
| Chrome crashes | Relaunch, `localhost:8080`, Space. The URL hash keeps the question position. ~10 s. Re-calibrate the volunteer with **C** |

---

## Code map (for your own reference)

| File | Role | On stage? |
|---|---|---|
| `vision.js` | MediaPipe Face Landmarker, 478-point mesh, blink ratio, gaze, blendshapes, `OPTIONS` | **Live edit 1** (Beat 4), Slides 4–5 |
| `audio.js` | `estimatePitch()`: autocorrelation, first strong peak; voice window stats | Slide 7 |
| `verdict.js` | The brain: `judge({ baseline, answer })`, rules, `Math.random()`, roasts | **Beat 8 reveal, live edit 2** |
| `app.js` | Flow (calibrate → ask → listen → verdict → reveal), Web Speech, HUD, keys, `reloadBrain()` | Referenced |
| `index.html` / `style.css` | The stage UI: HUD, panels, caption, verdict stamp | No |
| `stage.mjs` | `start` / `final` for the two live lines | Setup + emergency |
| `slides/` | The deck, `eye.svg`, `voice.svg`, `cards.html` | Throughout |

### Facts checked (keep claims accurate)

- **MediaPipe Face Landmarker:** 478 landmarks (468 mesh + 10 iris: 468–472 and 473–477). 52
  blendshape scores including `_neutral` (ARKit-style names, no `tongueOut`). `outputFaceBlendshapes`
  is a real option (checked in `vision.d.ts` of `@mediapipe/tasks-vision@1.0.1`). `refineLandmarks` is
  **not** an option in the Tasks API (it was the legacy Face Mesh). The iris points are always there
- **Model size:** `face_landmarker.task` = 3,758,596 bytes ("under 4 MB"). The WASM runtime is a separate
  11.7 MB file. Both are cached after the first load
- **Pitch detector:** verified in Node on synthetic voices with a weak fundamental, 75–340 Hz: worst error
  0.58%, no octave errors, silence and white noise rejected, 0.30 ms per call (at 24 kHz after the 2× decimation)
- **Bond & DePaulo (2006),** *Personality and Social Psychology Review*: 206 documents, 24,483 judges,
  average accuracy 53.46% ("54%"); 50% = chance
- **National Research Council (2003),** *The Polygraph and Lie Detection*: "the theoretical rationale
  for the polygraph is quite weak". Specific-incident tests "well above chance, though well below
  perfection"
- **Polygraph:** John Larson, Berkeley, 1921
- **iBorderCtrl:** EU Horizon 2020 research project, pilots in Hungary, Latvia, Greece, ended August 2019.
  The Intercept (26 July 2019): the reporter answered truthfully, and the system flagged 4 of 16 answers
  as lies. Developer accuracy claim ~75% from ~32 participants instructed to lie
- **EU AI Act:** Art. 5(1)(f) prohibits AI that infers emotions in the workplace and in education
  institutions (except for medical or safety reasons), applicable since **2 February 2025**. The
  Commission guidelines include recruitment. "Polygraphs or similar tools" for law enforcement and
  migration are **high-risk** (Annex III), not prohibited
- **"Duping delight":** Paul Ekman's term
- **"No Pinocchio's nose":** a standard phrase in deception research (e.g. Aldert Vrij)
- **GAO (2013),** on the TSA's behaviour-detection programme (SPOT): no scientific evidence that the
  indicators identify threats. *Q&A only. Re-check the exact wording before quoting it*
- **Code size:** ~590 lines of JavaScript across the four modules (plus HTML/CSS)
- **Verified in Chrome** (headless, fake camera with a still portrait + an injected synthetic voice):
  boot, face LOCKED, 52 blendshape bars, calibration (140 Hz baseline), ask → listening → verdict
  stamp → T/L scoring, `R` brain hot-swap, the clicker key, the URL-hash question position, the start
  state teaser (`outputFaceBlendshapes: false`), no console errors. **Not verified:** a real face
  blinking (`BLINK_RATIO` tuning), real speech recognition, the TTS voice through a PA. All three
  are on the tuning checklist above
